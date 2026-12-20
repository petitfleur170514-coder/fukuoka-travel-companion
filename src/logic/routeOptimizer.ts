import type {
  AppDataset,
  Coordinates,
  Hotel,
  ItineraryDay,
  ItineraryItem,
  LocalizedText,
  RouteOptimizationDiff,
  Station,
  TransitLine,
} from '../types';

export interface TransitRouteLeg {
  line: TransitLine;
  fromStation: Station;
  toStation: Station;
  directionTerminus: LocalizedText;
  stopCount: number;
  estimatedMinutes: number;
}

export interface PointToPointRoute {
  fromStation: Station;
  toStation: Station;
  legs: TransitRouteLeg[];
  transferStation?: Station;
  recommendedExit?: string;
  walkMinutes?: number;
  totalMinutes: number;
  isSameStation: boolean;
  estimatedFareNote: LocalizedText;
}

export function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function resolveItemCoords(
  item: ItineraryItem,
  dataset: AppDataset,
  activeHotel?: Hotel
): Coordinates | null {
  if (item.kind === 'place' && item.placeId) {
    const place = dataset.places.find((p) => p.id === item.placeId);
    if (place) return place.coords;
  }
  if (item.kind === 'hotel') {
    const hotel = dataset.hotelsData.hotels.find((h) => h.id === item.hotelId) ?? activeHotel;
    if (hotel) return hotel.coords;
  }
  if (item.kind === 'flight') {
    const fuk = dataset.stations.find((s) => s.id === 'st-fukuoka-airport');
    return fuk?.coords ?? { lat: 33.5973, lng: 130.4488 };
  }
  if (item.kind === 'external' && item.externalItemId) {
    const ext = dataset.externalItems.find((e) => e.id === item.externalItemId);
    if (ext?.linkedPlaceId) {
      const p = dataset.places.find((pl) => pl.id === ext.linkedPlaceId);
      if (p) return p.coords;
    }
  }
  if (item.customCoords) return item.customCoords;
  if (item.customStationId) {
    const st = dataset.stations.find((s) => s.id === item.customStationId);
    if (st) return st.coords;
  }
  return activeHotel?.coords ?? null;
}

export function resolveItemStationId(
  item: ItineraryItem,
  dataset: AppDataset,
  activeHotel?: Hotel
): string | null {
  if (item.kind === 'place' && item.placeId) {
    const place = dataset.places.find((p) => p.id === item.placeId);
    if (place) return place.nearestStationId;
  }
  if (item.kind === 'hotel') {
    const hotel = dataset.hotelsData.hotels.find((h) => h.id === item.hotelId) ?? activeHotel;
    if (hotel) return hotel.nearestStationId;
  }
  if (item.kind === 'flight') return 'st-fukuoka-airport';
  if (item.kind === 'external' && item.externalItemId) {
    const ext = dataset.externalItems.find((e) => e.id === item.externalItemId);
    if (ext?.linkedPlaceId) {
      const p = dataset.places.find((pl) => pl.id === ext.linkedPlaceId);
      if (p) return p.nearestStationId;
    }
  }
  if (item.customStationId) return item.customStationId;
  return activeHotel?.nearestStationId ?? null;
}

export function buildSingleLeg(
  line: TransitLine,
  from: Station,
  to: Station,
  stations: Station[]
): TransitRouteLeg | null {
  const fromIdx = line.stationIds.indexOf(from.id);
  const toIdx = line.stationIds.indexOf(to.id);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return null;

  const stopCount = Math.abs(toIdx - fromIdx);
  const terminusId = toIdx > fromIdx ? line.stationIds[line.stationIds.length - 1] : line.stationIds[0];
  const terminusStation = stations.find((s) => s.id === terminusId);
  const directionTerminus: LocalizedText = terminusStation
    ? {
        en: `Bound for ${terminusStation.name.en}`,
        zh: `往 ${terminusStation.name.zh} 方向`,
        ja: `${terminusStation.name.ja ?? terminusStation.name.en}方面`,
      }
    : { en: line.name.en, zh: line.name.zh };

  const minutesPerStop = line.operator === 'subway' ? 2.5 : line.operator === 'nishitetsu' ? 14 : 25;
  const estimatedMinutes = Math.max(2, Math.round(stopCount * minutesPerStop));

  return {
    line,
    fromStation: from,
    toStation: to,
    directionTerminus,
    stopCount,
    estimatedMinutes,
  };
}

/**
 * Finds a direct or 1-transfer point-to-point route across Fukuoka Subway, JR Kyushu, and Nishitetsu.
 */
export function findPointToPointRoute(
  fromStationId: string,
  toStationId: string,
  lines: TransitLine[],
  stations: Station[],
  destinationExit?: string,
  walkMinutes = 5
): PointToPointRoute | null {
  const from = stations.find((s) => s.id === fromStationId);
  const to = stations.find((s) => s.id === toStationId);
  if (!from || !to) return null;

  if (from.id === to.id) {
    return {
      fromStation: from,
      toStation: to,
      legs: [],
      recommendedExit: destinationExit ?? to.exits[0]?.exitNumber,
      walkMinutes,
      totalMinutes: walkMinutes,
      isSameStation: true,
      estimatedFareNote: {
        en: 'Walkable within the same station area (¥0 transit)',
        zh: '同站周邊步行可達（無需搭車 ¥0）',
      },
    };
  }

  // 1. Try direct line
  for (const line of lines) {
    const direct = buildSingleLeg(line, from, to, stations);
    if (direct) {
      const subwayOnly = line.operator === 'subway';
      return {
        fromStation: from,
        toStation: to,
        legs: [direct],
        recommendedExit: destinationExit ?? to.exits[0]?.exitNumber,
        walkMinutes,
        totalMinutes: direct.estimatedMinutes + walkMinutes,
        isSameStation: false,
        estimatedFareNote: subwayOnly
          ? {
              en: 'Subway ~¥210–¥300 (Contactless ¥640/day cap applies)',
              zh: '地下鐵約 ¥210–¥300（適用信用卡每日 ¥640 封頂）',
            }
          : {
              en: 'Rail fare varies (~¥380–¥5,190; separate from subway cap)',
              zh: '私鐵／JR 車資另計（不計入地下鐵 ¥640 上限）',
            },
      };
    }
  }

  // 2. Try 1-transfer route (including virtual underground Tenjin <-> Nishitetsu Tenjin / Tenjin-Minami transfer)
  const transferPairs: { mid1: string; mid2: string; transferWalkMin: number }[] = [];
  stations.forEach((st) => transferPairs.push({ mid1: st.id, mid2: st.id, transferWalkMin: 4 }));
  transferPairs.push(
    { mid1: 'st-tenjin', mid2: 'st-nishitetsu-tenjin', transferWalkMin: 5 },
    { mid1: 'st-nishitetsu-tenjin', mid2: 'st-tenjin', transferWalkMin: 5 },
    { mid1: 'st-tenjin', mid2: 'st-tenjin-minami', transferWalkMin: 7 },
    { mid1: 'st-tenjin-minami', mid2: 'st-tenjin', transferWalkMin: 7 },
    { mid1: 'st-tenjin-minami', mid2: 'st-nishitetsu-tenjin', transferWalkMin: 4 },
    { mid1: 'st-nishitetsu-tenjin', mid2: 'st-tenjin-minami', transferWalkMin: 4 }
  );

  let best: PointToPointRoute | null = null;

  for (const pair of transferPairs) {
    const mid1 = stations.find((s) => s.id === pair.mid1);
    const mid2 = stations.find((s) => s.id === pair.mid2);
    if (!mid1 || !mid2) continue;

    for (const line1 of lines) {
      const leg1 = buildSingleLeg(line1, from, mid1, stations);
      if (!leg1) continue;
      for (const line2 of lines) {
        if (line2.id === line1.id) continue;
        const leg2 = buildSingleLeg(line2, mid2, to, stations);
        if (!leg2) continue;

        const totalMinutes = leg1.estimatedMinutes + pair.transferWalkMin + leg2.estimatedMinutes + walkMinutes;
        if (!best || totalMinutes < best.totalMinutes) {
          const allSubway = line1.operator === 'subway' && line2.operator === 'subway';
          best = {
            fromStation: from,
            toStation: to,
            legs: [leg1, leg2],
            transferStation: mid1,
            recommendedExit: destinationExit ?? to.exits[0]?.exitNumber,
            walkMinutes,
            totalMinutes,
            isSameStation: false,
            estimatedFareNote: allSubway
              ? {
                  en: 'Subway transfer ~¥210–¥300 (Contactless ¥640/day cap applies)',
                  zh: '地下鐵轉乘約 ¥210–¥300（適用信用卡每日 ¥640 封頂）',
                }
              : {
                  en: 'Subway + JR/Nishitetsu combined fare (Verify live fare)',
                  zh: '地鐵轉乘 JR／西鐵分段計費（請核對最新車資）',
                },
          };
        }
      }
    }
  }

  return best;
}

export function computeRouteDistanceKm(
  items: ItineraryItem[],
  dataset: AppDataset,
  activeHotel?: Hotel
): number {
  const coordsList: Coordinates[] = [];
  if (activeHotel) coordsList.push(activeHotel.coords);
  for (const item of items) {
    const c = resolveItemCoords(item, dataset, activeHotel);
    if (c) coordsList.push(c);
  }
  if (activeHotel && items.length > 0 && items[items.length - 1].kind !== 'flight') {
    coordsList.push(activeHotel.coords);
  }
  let total = 0;
  for (let i = 1; i < coordsList.length; i++) {
    total += haversineKm(coordsList[i - 1], coordsList[i]);
  }
  return Number(total.toFixed(2));
}

function slotOrder(slot: ItineraryItem['slot']): number {
  if (slot === 'morning') return 0;
  if (slot === 'afternoon') return 1;
  return 2;
}

/**
 * Transparent Client-Side Day Route Optimizer.
 * Reorders UNLOCKED stops inside segments between LOCKED anchors (flights, hotel check-in,
 * timed dinner reservations) using nearest-neighbor + exact short-segment search to minimize
 * geographic backtracking from the previous anchor (starting at the Trip Hotel).
 */
export function optimizeDayRoute(
  day: ItineraryDay,
  dataset: AppDataset,
  activeHotel?: Hotel
): RouteOptimizationDiff {
  const beforeOrder = [...day.items];
  const distanceBeforeKm = computeRouteDistanceKm(beforeOrder, dataset, activeHotel);

  if (beforeOrder.length <= 1) {
    return {
      dayId: day.id,
      beforeOrder,
      afterOrder: beforeOrder,
      distanceBeforeKm,
      distanceAfterKm: distanceBeforeKm,
      savedKm: 0,
      estimatedHopsSaved: 0,
      changed: false,
    };
  }

  // Partition into locked anchors and unlocked segments between them
  const afterOrder: ItineraryItem[] = [];
  let cursor = 0;
  let currentAnchorCoord: Coordinates = activeHotel?.coords ?? { lat: 33.5902, lng: 130.4207 };

  const optimizeSegment = (
    segment: ItineraryItem[],
    startCoord: Coordinates,
    endCoord: Coordinates | null
  ): ItineraryItem[] => {
    if (segment.length <= 1) return segment;

    // For segments up to 7 stops, exact permutation search gives optimal minimal-backtracking order!
    if (segment.length <= 7) {
      let bestPerm = segment;
      let bestCost = Infinity;

      const permute = (arr: ItineraryItem[], idx: number) => {
        if (idx === arr.length) {
          let cost = 0;
          let prev = startCoord;
          for (const it of arr) {
            const c = resolveItemCoords(it, dataset, activeHotel) ?? prev;
            cost += haversineKm(prev, c);
            prev = c;
          }
          if (endCoord) {
            cost += haversineKm(prev, endCoord);
          }
          // Small gentle tie-breaker for evening-only places (like yatai / night views) to stay later
          arr.forEach((it, pos) => {
            if (it.kind === 'place' && it.placeId) {
              const p = dataset.places.find((pl) => pl.id === it.placeId);
              if (p && p.openingHours.open >= '17:00' && pos < arr.length - 1) {
                cost += 2.5;
              }
            }
          });
          if (cost < bestCost) {
            bestCost = cost;
            bestPerm = [...arr];
          }
          return;
        }
        for (let i = idx; i < arr.length; i++) {
          [arr[idx], arr[i]] = [arr[i], arr[idx]];
          permute(arr, idx + 1);
          [arr[idx], arr[i]] = [arr[i], arr[idx]];
        }
      };

      permute([...segment], 0);
      return bestPerm;
    }

    // Nearest-neighbor fallback for large segments (8+ stops)
    const remaining = [...segment];
    const ordered: ItineraryItem[] = [];
    let prev = startCoord;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      remaining.forEach((it, i) => {
        const c = resolveItemCoords(it, dataset, activeHotel) ?? prev;
        const d = haversineKm(prev, c);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      });
      const chosen = remaining.splice(bestIdx, 1)[0];
      ordered.push(chosen);
      prev = resolveItemCoords(chosen, dataset, activeHotel) ?? prev;
    }
    return ordered;
  };

  while (cursor < beforeOrder.length) {
    if (beforeOrder[cursor].locked) {
      const anchor = beforeOrder[cursor];
      afterOrder.push(anchor);
      currentAnchorCoord = resolveItemCoords(anchor, dataset, activeHotel) ?? currentAnchorCoord;
      cursor++;
    } else {
      const segStart = cursor;
      while (cursor < beforeOrder.length && !beforeOrder[cursor].locked) {
        cursor++;
      }
      const segment = beforeOrder.slice(segStart, cursor);
      const nextAnchor = cursor < beforeOrder.length ? beforeOrder[cursor] : null;
      const endCoord = nextAnchor
        ? resolveItemCoords(nextAnchor, dataset, activeHotel)
        : activeHotel?.coords ?? null;

      // Preserve the original slot distribution across the segment so Morning/Afternoon/Evening flow nicely
      const originalSlots = segment.map((s) => s.slot).sort((a, b) => slotOrder(a) - slotOrder(b));
      const originalTimes = segment.map((s) => s.startTime);

      const optimizedSeg = optimizeSegment(segment, currentAnchorCoord, endCoord).map((item, idx) => ({
        ...item,
        slot: originalSlots[idx] ?? item.slot,
        startTime: originalTimes[idx] ?? item.startTime,
      }));

      afterOrder.push(...optimizedSeg);
      const lastInSeg = optimizedSeg[optimizedSeg.length - 1];
      currentAnchorCoord = resolveItemCoords(lastInSeg, dataset, activeHotel) ?? currentAnchorCoord;
    }
  }

  const distanceAfterKm = computeRouteDistanceKm(afterOrder, dataset, activeHotel);
  const savedKm = Number(Math.max(0, distanceBeforeKm - distanceAfterKm).toFixed(2));
  const changed = beforeOrder.some((item, idx) => item.id !== afterOrder[idx]?.id);
  const estimatedHopsSaved = savedKm >= 1.5 ? Math.max(1, Math.round(savedKm / 2.2)) : 0;

  return {
    dayId: day.id,
    beforeOrder,
    afterOrder,
    distanceBeforeKm,
    distanceAfterKm,
    savedKm,
    estimatedHopsSaved,
    changed,
  };
}
