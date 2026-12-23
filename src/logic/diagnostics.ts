import type {
  AppDataset,
  DiagnosticWarning,
  ExternalItem,
  Hotel,
  ItineraryDay,
  NeighborhoodId,
  Place,
} from '../types';
import { DAY_NAMES } from './i18n';
import { haversineKm, resolveItemCoords } from './routeOptimizer';

function parseTimeToMin(time?: string): number | null {
  if (!time || !/^\d{1,2}:\d{2}$/.test(time)) return null;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Smart Itinerary Diagnostics:
 * Detects closed-day conflicts, opening-hour mismatches, tight transfer gaps,
 * cross-town geographic zigzags, and arrival/departure luggage timing conflicts.
 */
export function analyzeDayDiagnostics(
  day: ItineraryDay,
  dataset: AppDataset,
  activeHotel?: Hotel
): DiagnosticWarning[] {
  const warnings: DiagnosticWarning[] = [];

  // 1. Closed day & Opening hours check
  for (const item of day.items) {
    if (item.kind === 'place' && item.placeId) {
      const place = dataset.places.find((p) => p.id === item.placeId);
      if (!place) continue;

      if (place.closedDays.includes(day.dayOfWeek)) {
        const dayLabel = DAY_NAMES[day.dayOfWeek];
        warnings.push({
          id: `warn-closed-${day.id}-${item.id}`,
          severity: 'high',
          type: 'closed-day',
          dayId: day.id,
          itemIds: [item.id],
          message: {
            en: `${place.name.en} is typically closed on ${dayLabel.en} (${day.date}).`,
            zh: `${place.name.zh} 通常於 ${dayLabel.zh}（${day.date}）公休。`,
          },
          suggestion: {
            en: 'Move this stop to another day or verify special holiday opening hours on the official site.',
            zh: '建議移至其他天，或上官網核對當日是否特別營業。',
          },
        });
      }

      const startMin = parseTimeToMin(item.startTime);
      const openMin = parseTimeToMin(place.openingHours.open);
      const closeMin = parseTimeToMin(place.openingHours.close);
      if (startMin !== null && openMin !== null && closeMin !== null) {
        if (startMin < openMin) {
          warnings.push({
            id: `warn-early-${day.id}-${item.id}`,
            severity: 'medium',
            type: 'opening-hours',
            dayId: day.id,
            itemIds: [item.id],
            message: {
              en: `${place.name.en} scheduled at ${item.startTime}, before opening (${place.openingHours.open}).`,
              zh: `${place.name.zh} 排定於 ${item.startTime}，早於營業時間（${place.openingHours.open}）。`,
            },
            suggestion: {
              en: `Shift to ${place.openingHours.open} or later, or grab coffee nearby first.`,
              zh: `建議調整至 ${place.openingHours.open} 之後，或先安排附近咖啡早餐。`,
            },
          });
        } else if (startMin + 30 > closeMin) {
          warnings.push({
            id: `warn-late-${day.id}-${item.id}`,
            severity: 'high',
            type: 'opening-hours',
            dayId: day.id,
            itemIds: [item.id],
            message: {
              en: `${place.name.en} scheduled at ${item.startTime}, near/past closing (${place.openingHours.close}).`,
              zh: `${place.name.zh} 排定於 ${item.startTime}，接近或超過打烊時間（${place.openingHours.close}）。`,
            },
            suggestion: {
              en: 'Move earlier in the day so you do not miss last entry.',
              zh: '建議往前調整時段，避免錯過最後入場時間。',
            },
          });
        }
      }
    }
  }

  // 2. Tight transfer gaps between consecutive stops
  for (let i = 0; i < day.items.length - 1; i++) {
    const a = day.items[i];
    const b = day.items[i + 1];
    // Parallel companion flights (e.g. KHH + TPE flights on Day 1 / Day 7) are not sequential transfers
    if (a.kind === 'flight' && b.kind === 'flight') continue;
    const aStart = parseTimeToMin(a.startTime);
    const bStart = parseTimeToMin(b.startTime);
    if (aStart !== null && bStart !== null) {
      const gapMin = bStart - (aStart + a.durationMin);
      const ca = resolveItemCoords(a, dataset, activeHotel);
      const cb = resolveItemCoords(b, dataset, activeHotel);
      const distKm = ca && cb ? haversineKm(ca, cb) : 0;
      const neededMin = distKm > 10 ? 45 : distKm > 3 ? 20 : distKm > 1 ? 12 : 5;

      if (gapMin < neededMin) {
        warnings.push({
          id: `warn-gap-${day.id}-${a.id}-${b.id}`,
          severity: gapMin < 0 ? 'high' : 'medium',
          type: 'tight-transfer',
          dayId: day.id,
          itemIds: [a.id, b.id],
          message: {
            en: `Tight schedule between stops #${i + 1} & #${i + 2} (${gapMin} min gap for ~${distKm.toFixed(1)} km transfer).`,
            zh: `第 ${i + 1} 與第 ${i + 2} 站之間銜接過緊（僅留 ${gapMin} 分鐘，距離約 ${distKm.toFixed(1)} 公里）。`,
          },
          suggestion: {
            en: `Add ~${neededMin} min transit buffer or shorten duration at stop #${i + 1}.`,
            zh: `建議預留至少 ${neededMin} 分鐘移動緩衝，或微調前一站停留時間。`,
          },
        });
      }
    }
  }

  // 3. Cross-town zigzag detection (reversing east <-> west across compact Fukuoka wards)
  const coordsSeq = day.items
    .map((it) => ({ item: it, c: resolveItemCoords(it, dataset, activeHotel) }))
    .filter((x): x is { item: typeof x.item; c: NonNullable<typeof x.c> } => x.c !== null);

  for (let i = 0; i < coordsSeq.length - 2; i++) {
    const p1 = coordsSeq[i];
    const p2 = coordsSeq[i + 1];
    const p3 = coordsSeq[i + 2];
    const d12 = haversineKm(p1.c, p2.c);
    const d23 = haversineKm(p2.c, p3.c);
    const d13 = haversineKm(p1.c, p3.c);
    // Triangle detour check tuned for compact Fukuoka city distances
    if (d12 > 1.2 && d23 > 1.0 && d12 + d23 > d13 * 1.65 && d12 + d23 - d13 >= 1.5) {
      warnings.push({
        id: `warn-zigzag-${day.id}-${p2.item.id}`,
        severity: 'medium',
        type: 'zigzag',
        dayId: day.id,
        itemIds: [p1.item.id, p2.item.id, p3.item.id],
        message: {
          en: `Cross-town zigzag detected across stops #${i + 1} → #${i + 2} → #${i + 3} (~${(d12 + d23).toFixed(1)} km backtracking).`,
          zh: `偵測到跨區折返路線（第 ${i + 1} → ${i + 2} → ${i + 3} 站來回約 ${(d12 + d23).toFixed(1)} 公里）。`,
        },
        suggestion: {
          en: 'Click "Optimize Day Route" above to cluster stops in a smooth east-west flow.',
          zh: '點擊上方「一鍵優化當日路線」即可自動整理為順路動線並預覽差異。',
        },
      });
      break;
    }
  }

  // 4. Luggage timing & Late Evening Arrival conflict
  const outboundItems = day.items.filter((it) => {
    if (it.kind !== 'flight' || !it.flightId) return false;
    return dataset.flights.find((f) => f.id === it.flightId)?.direction === 'outbound';
  });
  const outboundItem = outboundItems[0];
  const latestOutboundMin = outboundItems.reduce<number | null>((acc, it) => {
    const m = parseTimeToMin(it.startTime);
    if (m === null) return acc;
    return acc === null ? m : Math.max(acc, m);
  }, null);

  // If outbound flights land in the evening (>= 18:00), flag any daytime or early-closing places on Day 1!
  if (latestOutboundMin !== null && latestOutboundMin >= 18 * 60) {
    for (const item of day.items) {
      if (item.kind !== 'place' || !item.placeId) continue;
      const place = dataset.places.find((p) => p.id === item.placeId);
      if (!place) continue;
      const closeMin = parseTimeToMin(place.openingHours.close);
      const isDaytimeSlot = item.slot === 'morning' || item.slot === 'afternoon';
      const closesTooEarly = closeMin !== null && closeMin < 22 * 60;
      if (isDaytimeSlot || closesTooEarly) {
        warnings.push({
          id: `warn-late-arrival-${day.id}-${item.id}`,
          severity: 'high',
          type: 'opening-hours',
          dayId: day.id,
          itemIds: [item.id],
          message: {
            en: `${place.name.en} does not fit Day 1 evening arrival (flights land 18:55 / 19:55; hotel check-in ~21:10; closes ${place.openingHours.close}).`,
            zh: `${place.name.zh} 不適合排在第一天！班機 18:55／19:55 才抵福岡、入住約 21:10（此店打烊 ${place.openingHours.close}）。`,
          },
          suggestion: {
            en: 'Use the Day selector on this card to move it to Day 3–6, and keep Day 1 strictly for check-in & late-night supper.',
            zh: '請用卡片右側「改天選單」移至 Day 3～6，第一天僅留入住與宵夜／24H 補貨！',
          },
        });
      }
    }
  }
  const returnItem = day.items.find((it) => {
    if (it.kind !== 'flight' || !it.flightId) return false;
    return dataset.flights.find((f) => f.id === it.flightId)?.direction === 'return';
  });

  if (outboundItem && activeHotel) {
    const arrivalMin = parseTimeToMin(outboundItem.startTime);
    const checkInMin = parseTimeToMin(activeHotel.checkInTime);
    if (arrivalMin !== null && checkInMin !== null && arrivalMin + 45 < checkInMin) {
      warnings.push({
        id: `warn-luggage-arr-${day.id}`,
        severity: 'info',
        type: 'luggage-timing',
        dayId: day.id,
        itemIds: [outboundItem.id],
        message: {
          en: `Landing before ${activeHotel.name.en} check-in (${activeHotel.checkInTime}).`,
          zh: `抵達時間早於 ${activeHotel.name.zh} 入住時間（${activeHotel.checkInTime}）。`,
        },
        suggestion: {
          en: 'Drop suitcases at hotel reception first (use the EN+JP template in Hotels) or Hakata Station lockers.',
          zh: '可先至飯店櫃檯寄放行李（住宿頁內附英日文通知信範本）或使用博多站大型置物櫃。',
        },
      });
    }
  }

  if (returnItem && activeHotel) {
    const depMin = parseTimeToMin(returnItem.startTime);
    const checkOutMin = parseTimeToMin(activeHotel.checkOutTime);
    const morningPlaces = day.items.filter((it) => it.kind === 'place');
    if (depMin !== null && checkOutMin !== null && morningPlaces.length > 0) {
      warnings.push({
        id: `warn-luggage-dep-${day.id}`,
        severity: 'info',
        type: 'luggage-timing',
        dayId: day.id,
        itemIds: morningPlaces.map((m) => m.id),
        message: {
          en: `Departure day sightseeing after ${activeHotel.checkOutTime} checkout — plan luggage storage & Post-Nov 2026 Tax-Free buffer (arrive FUK 3h early).`,
          zh: `返程日 ${activeHotel.checkOutTime} 退房後仍有行程 — 記得規劃行李寄放，並預留起飛前 3 小時至機場辦 2026/11 新制退稅查驗。`,
        },
        suggestion: {
          en: 'Store luggage at your hotel reception or Hakata Station Chikushi Exit lockers near the FUK bus berth.',
          zh: '建議將行李寄放於飯店櫃檯，或博多站筑紫口往機場巴士旁的大型置物櫃。',
        },
      });
    }
  }

  return warnings;
}

export interface ContextualSuggestions {
  dominantNeighborhood: NeighborhoodId;
  nearbyFoodAndCoffee: Place[];
  nearbySpotsAndShopping: Place[];
  rainyDaySwaps: Place[];
  externalIdeas: ExternalItem[];
}

export function getContextualSuggestions(
  day: ItineraryDay,
  dataset: AppDataset,
  activeHotel?: Hotel
): ContextualSuggestions {
  const scheduledPlaceIds = new Set(
    dataset.itinerary.days.flatMap((d) =>
      d.items.filter((it) => it.placeId).map((it) => it.placeId as string)
    )
  );

  // Determine the day's primary neighborhood
  const neighborhoodCounts: Record<string, number> = {};
  for (const it of day.items) {
    if (it.placeId) {
      const p = dataset.places.find((pl) => pl.id === it.placeId);
      if (p) {
        neighborhoodCounts[p.neighborhood] = (neighborhoodCounts[p.neighborhood] ?? 0) + 1;
      }
    }
  }
  const sortedNb = Object.entries(neighborhoodCounts).sort((a, b) => b[1] - a[1]);
  const dominantNeighborhood: NeighborhoodId =
    (sortedNb[0]?.[0] as NeighborhoodId | undefined) ?? activeHotel?.neighborhood ?? 'hakata';

  // Check if this is an evening-only arrival day (latest outbound flight >= 18:00)
  const isLateArrivalDay = day.items.some((it) => {
    if (it.kind !== 'flight' || !it.flightId) return false;
    const f = dataset.flights.find((fl) => fl.id === it.flightId);
    if (f?.direction !== 'outbound') return false;
    const m = parseTimeToMin(it.startTime);
    return m !== null && m >= 18 * 60;
  });

  const unscheduled = dataset.places.filter((p) => {
    if (scheduledPlaceIds.has(p.id) || p.closedDays.includes(day.dayOfWeek)) return false;
    if (isLateArrivalDay) {
      // On evening arrival day, ONLY suggest late-night supper / 24H spots open >= 22:00!
      const closeMin = parseTimeToMin(p.openingHours.close);
      return (closeMin !== null && closeMin >= 22 * 60) || p.tags.includes('night-view');
    }
    return true;
  });

  const rankByNeighborhood = (list: Place[]) =>
    [...list].sort((a, b) => {
      const aMatch = a.neighborhood === dominantNeighborhood ? 0 : 1;
      const bMatch = b.neighborhood === dominantNeighborhood ? 0 : 1;
      return aMatch - bMatch;
    });

  const nearbyFoodAndCoffee = rankByNeighborhood(
    unscheduled.filter((p) => p.category === 'food' || p.tags.includes('coffee-dessert'))
  ).slice(0, 4);

  const nearbySpotsAndShopping = rankByNeighborhood(
    unscheduled.filter((p) => p.category === 'landmark' || p.category === 'shopping' || p.category === 'daytrip')
  ).slice(0, 4);

  const rainyDaySwaps = rankByNeighborhood(
    unscheduled.filter((p) => p.tags.includes('rainy-day'))
  ).slice(0, 4);

  const externalIdeas = dataset.externalItems
    .filter(
      (ext) =>
        ext.linkedDayId === day.id ||
        ext.neighborhood === dominantNeighborhood ||
        ext.status === 'wishlist'
    )
    .slice(0, 4);

  return {
    dominantNeighborhood,
    nearbyFoodAndCoffee,
    nearbySpotsAndShopping,
    rainyDaySwaps,
    externalIdeas,
  };
}
