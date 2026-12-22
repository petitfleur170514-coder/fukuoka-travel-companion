import type { AppDataset, Coordinates, LocalizedText, Place, Station } from '../types';
import { findPointToPointRoute, haversineKm } from './routeOptimizer';

export type EndpointKind = 'airport-intl' | 'hotel' | 'place' | 'station';

export interface RouteEndpoint {
  id: string;
  kind: EndpointKind;
  name: LocalizedText;
  address?: LocalizedText;
  stationId: string;
  exitHint?: string;
  walkToStationMin: number;
  coords: Coordinates;
  neighborhood: string;
  placeRef?: Place;
  stationRef?: Station;
  isActiveHotel?: boolean;
}

export interface SmartRouteStep {
  mode: 'walk' | 'subway' | 'jr' | 'nishitetsu' | 'bus' | 'taxi' | 'car';
  badgeText: string;
  badgeColor: string;
  instruction: LocalizedText;
  durationMin: number;
}

export interface SmartRouteOption {
  id: string;
  recommended?: boolean;
  tag: LocalizedText; // e.g. 'Best for 3 Travelers', 'Fastest', 'Cheapest'
  modeLabel: LocalizedText;
  totalMinutes: number;
  fareSummary: LocalizedText;
  perPersonNote?: LocalizedText;
  boardingSpot: LocalizedText;
  alightingSpot: LocalizedText;
  paymentAndPassTip: LocalizedText;
  steps: SmartRouteStep[];
  cautions: LocalizedText[];
}

export interface SmartRouteResult {
  from: RouteEndpoint;
  to: RouteEndpoint;
  straightDistanceKm: number;
  travelers: number;
  options: SmartRouteOption[];
  destinationPaymentAlert?: LocalizedText;
  googleMapsUrl: string;
}

/**
 * Collects all selectable endpoints across Airport, Hotels, Places (35+), and Stations (18+).
 */
export function getAllRouteEndpoints(dataset: AppDataset): RouteEndpoint[] {
  const endpoints: RouteEndpoint[] = [];

  // 1. Fukuoka Airport International Terminal (distinct from Domestic Subway station!)
  endpoints.push({
    id: 'ep-airport-intl',
    kind: 'airport-intl',
    name: {
      en: 'Fukuoka Airport (International Terminal)',
      zh: '福岡機場（國際線航廈）',
      ja: '福岡空港 国際線ターミナル',
    },
    address: {
      en: '739 Aoki, Hakata-ku, Fukuoka',
      zh: '福岡市博多區青木 739',
      ja: '〒812-0851 福岡県福岡市博多区青木739',
    },
    stationId: 'st-fukuoka-airport',
    exitHint: '1F Access Hall / 3F Departure Lobby',
    walkToStationMin: 15, // Requires shuttle to Domestic B2F subway
    coords: { lat: 33.5973, lng: 130.4488 },
    neighborhood: 'airport',
  });

  // 2. Active Trip Hotel first, then other curated hotels
  const sortedHotels = [...dataset.hotelsData.hotels].sort((a, b) =>
    a.id === dataset.hotelsData.activeHotelId
      ? -1
      : b.id === dataset.hotelsData.activeHotelId
        ? 1
        : 0
  );
  for (const h of sortedHotels) {
    const isActive = h.id === dataset.hotelsData.activeHotelId;
    endpoints.push({
      id: `ep-hotel-${h.id}`,
      kind: 'hotel',
      name: {
        en: isActive ? `★ My Hotel: ${h.name.en}` : h.name.en,
        zh: isActive ? `★ 本趟主飯店：${h.name.zh}` : h.name.zh,
        ja: h.name.ja,
      },
      address: h.address,
      stationId: h.nearestStationId,
      exitHint: h.recommendedExit,
      walkToStationMin: h.walkMinutes,
      coords: h.coords,
      neighborhood: h.neighborhood,
      isActiveHotel: isActive,
    });
  }

  // 3. All Places (Landmarks, Food, Shopping, Hita AoT, Day Trips)
  for (const p of dataset.places) {
    endpoints.push({
      id: `ep-place-${p.id}`,
      kind: 'place',
      name: p.name,
      address: p.address,
      stationId: p.nearestStationId,
      exitHint: p.recommendedExit,
      walkToStationMin: p.walkMinutes,
      coords: p.coords,
      neighborhood: p.neighborhood,
      placeRef: p,
    });
  }

  // 4. All Stations
  for (const st of dataset.stations) {
    endpoints.push({
      id: `ep-station-${st.id}`,
      kind: 'station',
      name: {
        en: `${st.name.en} [${st.codes[0]}]`,
        zh: `${st.name.zh} [${st.codes[0]}]`,
        ja: st.name.ja,
      },
      stationId: st.id,
      exitHint: st.exits[0]?.exitNumber,
      walkToStationMin: 0,
      coords: st.coords,
      neighborhood: st.neighborhood,
      stationRef: st,
    });
  }

  return endpoints;
}

function estimateTaxiYen(distanceKm: number): { min: number; max: number } {
  // Fukuoka taxi base ~¥600–¥680 for first ~1.2km + ~¥320/km road factor (1.3× straight line)
  const roadKm = Math.max(0.8, distanceKm * 1.3);
  const raw = 680 + Math.max(0, roadKm - 1.2) * 340;
  const min = Math.max(700, Math.round((raw * 0.9) / 100) * 100);
  const max = Math.max(min + 300, Math.round((raw * 1.2) / 100) * 100);
  return { min, max };
}

function isHitaEndpoint(ep: RouteEndpoint): boolean {
  return (
    ep.stationId === 'st-hita' ||
    ep.id.includes('hita') ||
    ep.name.zh.includes('日田') ||
    ep.name.zh.includes('大山') ||
    ep.name.zh.includes('豆田') ||
    ep.name.zh.includes('想夫戀') ||
    ep.name.zh.includes('田來原') ||
    ep.name.zh.includes('奧日田')
  );
}

/**
 * Multi-modal Smart Route Planner supporting any pair of Airport, Hotels, Places, or Stations.
 * Evaluates Walk, Subway, JR Kyushu, Nishitetsu, Direct Bus, Highway Bus, Taxi (split by travelers),
 * and Rental Car with exact boarding/alighting spots, pass advice, and cautions.
 */
export function planSmartRoute(
  from: RouteEndpoint,
  to: RouteEndpoint,
  dataset: AppDataset,
  travelers = 3
): SmartRouteResult {
  const safeTravelers = Math.max(1, Math.min(8, Math.floor(travelers || 3)));
  const distKm = Number(haversineKm(from.coords, to.coords).toFixed(2));
  const options: SmartRouteOption[] = [];

  const fromNameZh = from.name.zh.replace(/^★ 本趟主飯店：/, '');
  const toNameZh = to.name.zh.replace(/^★ 本趟主飯店：/, '');
  const fromNameEn = from.name.en.replace(/^★ My Hotel: /, '');
  const toNameEn = to.name.en.replace(/^★ My Hotel: /, '');

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    from.name.ja || fromNameEn
  )}&destination=${encodeURIComponent(to.name.ja || toNameEn)}&travelmode=transit`;

  // Destination payment / winter / reservation alerts
  const destCautions: LocalizedText[] = [];
  let destinationPaymentAlert: LocalizedText | undefined;
  if (to.placeRef) {
    if (to.placeRef.paymentMethod === 'cash-only') {
      destinationPaymentAlert = {
        en: `CASH ONLY destination (${toNameEn}): ${to.placeRef.paymentNote?.en ?? 'Bring JPY cash!'}`,
        zh: `目的地「僅收現金」（${toNameZh}）：${to.placeRef.paymentNote?.zh ?? '請備妥日圓現鈔！'}`,
      };
      destCautions.push(destinationPaymentAlert);
    } else if (to.placeRef.paymentMethod === 'cashless-only') {
      destinationPaymentAlert = {
        en: `CASHLESS ONLY destination (${toNameEn}): ${to.placeRef.paymentNote?.en ?? 'No cash accepted — bring Card/IC!'}`,
        zh: `目的地「無現金(不收現)」（${toNameZh}）：${to.placeRef.paymentNote?.zh ?? '僅收刷卡／IC 卡！'}`,
      };
      destCautions.push(destinationPaymentAlert);
    }
    if (to.placeRef.reservationRequired) {
      destCautions.push({
        en: `Advance reservation recommended/required for ${toNameEn}.`,
        zh: `${toNameZh} 建議或必須提前預約，避免現場久候或撲空。`,
      });
    }
    if (to.placeRef.id === 'place-hita-forest-adventure') {
      destCautions.push({
        en: 'WINTER ALERT: Forest Adventure Okuhita is typically CLOSED Dec–Feb! Verify official site before departing.',
        zh: '⚠️ 冬季警示：奧日田森林滑索例年 12–2 月冬季休業！出發前務必核對官網，建議改排大山大壩銅像＋豆田町。',
      });
    }
  }

  const fromIsHita = isHitaEndpoint(from);
  const toIsHita = isHitaEndpoint(to);
  const involvesAirportIntl = from.kind === 'airport-intl' || to.kind === 'airport-intl';

  // =========================================================================
  // CASE 1: Same spot or very short walk (≤ 1.1 km and neither is Airport Int'l)
  // =========================================================================
  if (distKm <= 1.1 && !involvesAirportIntl) {
    const walkMin = Math.max(2, Math.round((distKm * 1.25 * 60) / 4.5));
    options.push({
      id: 'opt-walk',
      recommended: true,
      tag: { en: 'Best — Easy Walk', zh: '🏆 最佳推薦・輕鬆步行' },
      modeLabel: { en: 'Walk Direct', zh: '步行直達' },
      totalMinutes: walkMin,
      fareSummary: { en: '¥0 (Free)', zh: '¥0（免費）' },
      boardingSpot: {
        en: `Depart on foot from ${fromNameEn}`,
        zh: `自「${fromNameZh}」直接步行出發`,
      },
      alightingSpot: {
        en: `Arrive directly at ${toNameEn} (~${Math.round(distKm * 1000)}m)`,
        zh: `直達「${toNameZh}」（直線距離約 ${Math.round(distKm * 1000)} 公尺）`,
      },
      paymentAndPassTip: {
        en: 'Zero transit cost — save your subway rides!',
        zh: '完全免車資！若遇下雨可走天神地下街或博多地下連通道。',
      },
      steps: [
        {
          mode: 'walk',
          badgeText: 'WALK',
          badgeColor: '#16A34A',
          instruction: {
            en: `Walk ~${walkMin} min from ${fromNameEn} to ${toNameEn}.`,
            zh: `從 ${fromNameZh} 步行約 ${walkMin} 分鐘抵達 ${toNameZh}。`,
          },
          durationMin: walkMin,
        },
      ],
      cautions: [
        ...destCautions,
        {
          en: 'If carrying large suitcases or raining, a short taxi ride costs ~¥700–¥900 total.',
          zh: '若拖著大件行李或下雨，搭計程車起跳價約 ¥700–¥900（3 人平分更輕鬆）。',
        },
      ],
    });
  }

  // =========================================================================
  // CASE 2: Fukuoka Airport International Terminal ↔ City
  // =========================================================================
  else if (involvesAirportIntl && !fromIsHita && !toIsHita) {
    const goingToAirport = to.kind === 'airport-intl';
    const taxi = estimateTaxiYen(distKm);
    const perHeadMin = Math.round(taxi.min / safeTravelers);
    const perHeadMax = Math.round(taxi.max / safeTravelers);

    // Option A: 3-Person Taxi (Top pick when travelers >= 3)
    options.push({
      id: 'opt-airport-taxi',
      recommended: safeTravelers >= 3,
      tag:
        safeTravelers >= 3
          ? { en: `Best for ${safeTravelers} Travelers`, zh: `🏆 ${safeTravelers} 人同行最推薦` }
          : { en: 'Fastest & Zero Transfer', zh: '最省力免轉乘' },
      modeLabel: { en: 'Taxi / Uber (Door-to-Door)', zh: '計程車 / Uber 直達門口' },
      totalMinutes: Math.max(14, Math.round(distKm * 3.2)),
      fareSummary: {
        en: `~¥${taxi.min.toLocaleString()}–¥${taxi.max.toLocaleString()} total`,
        zh: `整台車約 ¥${taxi.min.toLocaleString()}–¥${taxi.max.toLocaleString()}`,
      },
      perPersonNote: {
        en: `~¥${perHeadMin.toLocaleString()}–¥${perHeadMax.toLocaleString()} / person (${safeTravelers} pax)`,
        zh: `${safeTravelers} 人平分僅約 ¥${perHeadMin.toLocaleString()}–¥${perHeadMax.toLocaleString()}／人`,
      },
      boardingSpot: goingToAirport
        ? {
            en: `Hotel front entrance / ${fromNameEn} taxi rank (or call Uber / GO)`,
            zh: `${fromNameZh} 門口叫車（Uber / GO）或博多站計程車招呼站`,
          }
        : {
            en: 'FUK International Terminal 1F Taxi Stand (outside Access Hall)',
            zh: '福岡機場國際線 1F 交通大廳外「計程車招呼站」',
          },
      alightingSpot: goingToAirport
        ? {
            en: 'FUK International Terminal 3F Departure Lobby (Direct drop-off!)',
            zh: '福岡機場「國際線 3F 出境大廳」門口直達！',
          }
        : {
            en: `Front entrance of ${toNameEn}`,
            zh: `直達「${toNameZh}」門口`,
          },
      paymentAndPassTip: {
        en: 'Credit Card, IC Card, Uber in-app & Cash accepted in Fukuoka taxis.',
        zh: '福岡計程車皆支援信用卡、IC 卡、Uber 線上扣款與現金。',
      },
      steps: [
        {
          mode: 'taxi',
          badgeText: 'TAXI',
          badgeColor: '#0F172A',
          instruction: goingToAirport
            ? {
                en: `Tell driver "Fukuoka Kuko Kokusaisen 3F" (福岡空港 国際線 3階 出発ロビー) — ~15–20 min.`,
                zh: '出示日文卡「福岡空港 国際線 3階 出発ロビー」（務必強調國際線！），車程約 15–20 分。',
              }
            : {
                en: `Show JP Taxi Card for ${toNameEn} — ~15–20 min straight to the door.`,
                zh: `出示「${toNameZh}」日文地址卡，免搬行李約 15–20 分鐘直達。`,
              },
          durationMin: Math.max(15, Math.round(distKm * 3.2)),
        },
      ],
      cautions: [
        ...destCautions,
        {
          en: 'With 3 large 28–29" suitcases, pick a boxy JPN Taxi at the rank or book Uber XL.',
          zh: '若有 3 件 28–29 吋大行李箱，記得選黑色箱型 JPN Taxi 或叫 Uber XL！',
        },
        ...(goingToAirport
          ? [
              {
                en: 'Arrive 3 hours early at FUK Int’l 3F to clear Post-Nov 2026 Tax-Free verification BEFORE bag check-in.',
                zh: '起飛前 3 小時抵國際線 3F，務必於「託運行李前」完成 2026/11 新制退稅查驗！',
              },
            ]
          : []),
      ],
    });

    // Option B: Nishitetsu Direct Bus (Hakata Chikushi Exit <-> Int'l 1F Berths #6-7)
    options.push({
      id: 'opt-airport-bus',
      recommended: safeTravelers < 3,
      tag: { en: 'No-Transfer Bus', zh: '免轉乘直達巴士' },
      modeLabel: { en: 'Nishitetsu Direct Airport Bus', zh: '西鐵國際線直達巴士' },
      totalMinutes: 22 + (goingToAirport ? from.walkToStationMin : to.walkToStationMin),
      fareSummary: {
        en: 'Cashless in Principle: ¥380 (IC / Card) · ¥400 Pre-Bought Ticket',
        zh: '原則無現金：刷 IC 卡／感應信用卡 ¥380 · 事前購票 ¥400',
      },
      boardingSpot: goingToAirport
        ? {
            en: 'Hakata Station Chikushi Exit (筑紫口) Airport Bus Stop (⚠️ NOT old Bus Terminal!)',
            zh: '博多站「筑紫口」機場直達巴士站牌（⚠️ 已改點，非舊博多巴士總站！）',
          }
        : {
            en: 'FUK International 1F Berths #6–7 (Hakata) or Berth #8 (Tenjin)',
            zh: '福岡機場國際線 1F「6–7 號月台（往博多）」或「8 號月台（往天神）」',
          },
      alightingSpot: goingToAirport
        ? {
            en: 'FUK International Terminal → Elevator to 3F Departure Lobby',
            zh: '福岡機場國際線航廈下車 → 搭電梯上 3F 出境大廳',
          }
        : {
            en: `Hakata Chikushi Exit / Tenjin → Walk ~${to.walkToStationMin} min to ${toNameEn}`,
            zh: `博多站筑紫口／天神下車 → 步行約 ${to.walkToStationMin} 分鐘至 ${toNameZh}`,
          },
      paymentAndPassTip: {
        en: 'Nishitetsu Cashless Bus Trial (through Mar 2027): NO cash coin drop in principle—tap Suica/ICOCA or contactless credit card (tap on & off) for ¥380, or pre-buy a ¥400 ticket.',
        zh: '⚠️ 西鐵「完全無現金巴士」實證路線（至 2027/3）：車上原則不收現金投幣！上下車刷交通 IC 卡或感應信用卡享 ¥380（或先於售票機／my route 買 ¥400 票）。',
      },
      steps: [
        {
          mode: 'bus',
          badgeText: 'BUS',
          badgeColor: '#2563EB',
          instruction: goingToAirport
            ? {
                en: 'Board direct airport bus at Hakata Chikushi Exit (~15–20 min ride to International Terminal).',
                zh: '於博多站筑紫口搭機場直達巴士（約 15–20 分直達國際線航廈）。',
              }
            : {
                en: 'Board at FUK Int’l 1F Berth #6–7 (Hakata) or #8 (Tenjin), ~15–25 min direct.',
                zh: '於國際線 1F 6–7 號月台（往博多）或 8 號月台（往天神）上車，約 15–25 分直達。',
              },
          durationMin: 18,
        },
      ],
      cautions: [
        ...destCautions,
        {
          en: 'Cashless in principle (Hakata↔FUK Int’l, BRT & Dazaifu Tabito): tap IC/credit card on & off (¥380) or pre-buy ticket (¥400); only tell driver if you strictly have cash only.',
          zh: '⚠️ 直達博多巴士原則不收現金（同步適用 BRT 與太宰府「旅人」巴士）：請刷 IC 卡／信用卡（¥380）或事前購票（¥400），萬一僅有現金須主動告知司機。',
        },
        {
          en: 'Direct bus from FUK ends around ~21:00! If arriving later (e.g. BR102 19:55), use Berth #5 Free Shuttle + Subway or Taxi.',
          zh: '⚠️ 國際線發直達巴士末班約 21:00！若晚班機（如 BR102）出關逾時請改搭 5 號免費接駁車或計程車。',
        },
      ],
    });

    // Option C: Free Shuttle (Berth #5) + Kuko Subway
    const subwayRoute = findPointToPointRoute(
      from.stationId,
      to.stationId,
      dataset.transitLines,
      dataset.stations,
      to.exitHint,
      to.walkToStationMin
    );
    options.push({
      id: 'opt-airport-subway',
      tag: { en: 'Traffic-Proof & Cheapest', zh: '最省錢・不怕塞車' },
      modeLabel: { en: 'Free Shuttle (Berth #5) + Subway Kuko Line', zh: '免費航廈接駁車 ＋ 地下鐵機場線' },
      totalMinutes: 25 + (subwayRoute?.totalMinutes ?? 10),
      fareSummary: {
        en: 'Shuttle ¥0 + Subway ¥260 (Counts toward ¥640 daily credit card cap!)',
        zh: '接駁車 ¥0 ＋ 地鐵 ¥260（刷感應信用卡計入當日 ¥640 上限！）',
      },
      boardingSpot: goingToAirport
        ? {
            en: `${subwayRoute?.fromStation.name.en ?? 'Nearest Subway'} (Orange Kuko Line bound for Fukuoka Airport)`,
            zh: `${subwayRoute?.fromStation.name.zh ?? '最近地鐵站'}（搭橘色機場線往「福岡空港」方向）`,
          }
        : {
            en: 'FUK International 1F Berth #5 (Free Inter-Terminal Shuttle → Domestic B2F Subway)',
            zh: '福岡機場國際線 1F「5 號月台」搭免費接駁車 → 國內線 B2F 轉地鐵',
          },
      alightingSpot: goingToAirport
        ? {
            en: 'Domestic Terminal 1F → Free Shuttle Bus → International Terminal',
            zh: '國內線「福岡空港站 (K13)」上 1F 搭免費接駁車 → 國際線航廈',
          }
        : {
            en: `${subwayRoute?.toStation.name.en ?? ''} (${to.exitHint ?? 'Main Exit'}) → Walk ~${to.walkToStationMin}m`,
            zh: `${subwayRoute?.toStation.name.zh ?? ''}（${to.exitHint ?? '主要出口'}）→ 步行約 ${to.walkToStationMin} 分`,
          },
      paymentAndPassTip: {
        en: 'Tap Credit Card on Fukuoka Subway to count toward the ¥640/day automatic cap!',
        zh: '搭地鐵刷同一張感應信用卡可累積當日 ¥640 封頂上限！',
      },
      steps: goingToAirport
        ? [
            {
              mode: 'subway',
              badgeText: 'K 機場線',
              badgeColor: '#EA580C',
              instruction: {
                en: `Ride Orange Kuko Line to Fukuoka Airport (K13, Domestic Terminal).`,
                zh: '搭橘色機場線至終點「福岡空港站 (K13 國內線)」。',
              },
              durationMin: subwayRoute?.legs[0]?.estimatedMinutes ?? 6,
            },
            {
              mode: 'bus',
              badgeText: 'FREE SHUTTLE',
              badgeColor: '#0284C7',
              instruction: {
                en: 'Take elevator to 1F and ride Free Inter-Terminal Shuttle (10–15m, allow +15m peak queue buffer).',
                zh: '搭電梯上國內線 1F 轉「往國際線免費接駁巴士」（車程 10–15 分，尖峰多留 15 分排隊）。',
              },
              durationMin: 22,
            },
          ]
        : [
            {
              mode: 'bus',
              badgeText: '5號免費接駁',
              badgeColor: '#0284C7',
              instruction: {
                en: 'Board Free Shuttle at Int’l 1F Berth #5 (every 5–7 min; last bus ~23:21) to Domestic Terminal.',
                zh: '國際線 1F「5 號月台」搭免費接駁車至國內線（每 5–7 分一班，末班約 23:21）。',
              },
              durationMin: 15,
            },
            {
              mode: 'subway',
              badgeText: 'K 機場線',
              badgeColor: '#EA580C',
              instruction: {
                en: `Down to B2F Fukuoka Airport (K13), ride Orange Kuko Line to ${subwayRoute?.toStation.name.en ?? 'Hakata'}.`,
                zh: `下 B2F 福岡空港站 (K13) 搭橘色機場線至「${subwayRoute?.toStation.name.zh ?? '博多站'}」。`,
              },
              durationMin: subwayRoute?.legs[0]?.estimatedMinutes ?? 6,
            },
          ],
      cautions: [
        ...destCautions,
        {
          en: 'International Terminal has NO direct subway; daytime shuttle queues can take 10–15 min.',
          zh: '國際線沒有地鐵直達，白天尖峰接駁車人潮多，拖大行李請預留排隊時間。',
        },
      ],
    });
  }

  // =========================================================================
  // CASE 3: Within Hita (between two Hita Attack on Titan / Mameda spots)
  // =========================================================================
  else if (fromIsHita && toIsHita) {
    const driveMin = Math.max(6, Math.round((distKm * 1.35 * 60) / 38));
    const taxi = estimateTaxiYen(distKm);
    options.push({
      id: 'opt-hita-local-car',
      recommended: true,
      tag: { en: 'Essential in Hita Mountains', zh: '🏆 日田山區唯一順暢方案' },
      modeLabel: { en: 'Rental Car / Hita Sightseeing Taxi', zh: '自駕租車 ／ 日田觀光包車計程車' },
      totalMinutes: driveMin,
      fareSummary: {
        en: `Rental Car (Free parking at all AoT spots) or Taxi ~¥${taxi.min.toLocaleString()}–¥${taxi.max.toLocaleString()}`,
        zh: `租車自駕（各巨人景點皆免費停車）或計程車約 ¥${taxi.min.toLocaleString()}–¥${taxi.max.toLocaleString()}`,
      },
      perPersonNote: {
        en: `Taxi split by ${safeTravelers}: ~¥${Math.round(taxi.min / safeTravelers).toLocaleString()}–¥${Math.round(taxi.max / safeTravelers).toLocaleString()} / person`,
        zh: `計程車 ${safeTravelers} 人均攤約 ¥${Math.round(taxi.min / safeTravelers).toLocaleString()}–¥${Math.round(taxi.max / safeTravelers).toLocaleString()}／人`,
      },
      boardingSpot: {
        en: `Parking lot / entrance of ${fromNameEn}`,
        zh: `${fromNameZh} 停車場／入口處`,
      },
      alightingSpot: {
        en: `Direct to ${toNameEn} (~${distKm} km, free parking)`,
        zh: `直達「${toNameZh}」（約 ${distKm} 公里，免費停車）`,
      },
      paymentAndPassTip: {
        en: 'For 3 travelers without a car, negotiate a 3–4 hr sightseeing taxi package at JR Hita Station South Plaza.',
        zh: '若不開車，建議直接在 JR 日田站南口包 3–4 小時觀光計程車串聯 ANNEX、大山大壩、本館與山丘上的樹！',
      },
      steps: [
        {
          mode: 'car',
          badgeText: 'CAR / TAXI',
          badgeColor: '#0F172A',
          instruction: {
            en: `Drive ~${driveMin} min from ${fromNameEn} to ${toNameEn} (use JP address in car GPS / show Taxi Card).`,
            zh: `從 ${fromNameZh} 開車約 ${driveMin} 分鐘直達 ${toNameZh}（車機輸入日文地址或出示日文卡）。`,
          },
          durationMin: driveMin,
        },
      ],
      cautions: [
        ...destCautions,
        {
          en: 'Local buses between central Hita, Oyama Dam & Okuhita run very rarely—do NOT rely on local buses for multi-stop AoT itineraries!',
          zh: '⚠️ 日田往大山／奧日田當地公車班次極少，切勿單靠公車串聯多個巨人景點以免受困山區！',
        },
        {
          en: 'Late January mountain roads can frost/ice over — reserve Studless winter tires if driving.',
          zh: '❄️ 1 月底奧日田山區氣溫低易結冰，自駕務必加選雪胎（Studless）！',
        },
      ],
    });
  }

  // =========================================================================
  // CASE 4: Fukuoka City ↔ Hita (Attack on Titan Day Trip!)
  // =========================================================================
  else if (fromIsHita || toIsHita) {
    const goingToHita = toIsHita;
    const targetHitaSpot = goingToHita ? toNameZh : fromNameZh;
    const isRemoteHitaSpot =
      (goingToHita ? to.id : from.id).includes('museum') ||
      (goingToHita ? to.id : from.id).includes('dam') ||
      (goingToHita ? to.id : from.id).includes('tree') ||
      (goingToHita ? to.id : from.id).includes('forest');

    // Option 1: Rental Car from Hakata/Fukuoka (Best for 3 travelers visiting multiple Hita AoT spots)
    options.push({
      id: 'opt-fuk-hita-car',
      recommended: safeTravelers >= 3 || isRemoteHitaSpot,
      tag: { en: `Best for ${safeTravelers} Pax & Mountain AoT Spots`, zh: `🏆 ${safeTravelers} 人跑遍巨人景點最推薦` },
      modeLabel: { en: 'Rental Car via Oita Expressway (With Winter Tires)', zh: '博多租車自駕（經大分自動車道・選配雪胎）' },
      totalMinutes: isRemoteHitaSpot ? 95 : 75,
      fareSummary: {
        en: '~¥10,000–¥15,000 / day (car + ETC tolls + fuel) total',
        zh: '租車＋過路費＋油錢整日約 ¥10,000–¥15,000',
      },
      perPersonNote: {
        en: `~¥${Math.round(12500 / safeTravelers).toLocaleString()} / person split ${safeTravelers} ways (cheaper than round-trip JR + taxis!)`,
        zh: `${safeTravelers} 人均攤每人約 ¥${Math.round(12500 / safeTravelers).toLocaleString()}（比搭 JR 來回＋當地包計程車更省！）`,
      },
      boardingSpot: {
        en: 'Hakata Station Chikushi Exit rental car counters (Toyota / Times / Nippon / Budget)',
        zh: '博多站筑紫口周邊租車門市（Toyota / Times / Nippon / Budget）',
      },
      alightingSpot: {
        en: `Direct free parking at ${goingToHita ? toNameEn : fromNameEn}`,
        zh: `直達「${goingToHita ? toNameZh : fromNameZh}」免費停車場`,
      },
      paymentAndPassTip: {
        en: 'Bring Taiwan driver’s license + official Japanese translation (日文譯本) + passport; request ETC card & Studless snow tires!',
        zh: '台灣自駕必備：台灣駕照正本＋監理站「日文譯本」＋護照；1 月底務必預約雪胎（Studless）與 ETC 卡！',
      },
      steps: [
        {
          mode: 'car',
          badgeText: 'DRIVE',
          badgeColor: '#0F172A',
          instruction: {
            en: `Drive ~75 min on Oita Expressway to Hita IC → continue to ${targetHitaSpot}.`,
            zh: `經大分自動車道約 75 分下日田 IC，直達「${targetHitaSpot}」（順路串聯 ANNEX、大山大壩、本館、山丘上的樹）。`,
          },
          durationMin: isRemoteHitaSpot ? 95 : 75,
        },
      ],
      cautions: [
        ...destCautions,
        {
          en: 'Late January in Hita/Okuhita averages 4–7°C with possible mountain frost—book winter tires early.',
          zh: '❄️ 1 月底日田均溫 4–7°C、奧日田山區可能結冰，務必提前指定雪胎！',
        },
      ],
    });

    // Option 2: JR Limited Express (Yufuin no Mori / Yufu) + Hita Sightseeing Taxi
    options.push({
      id: 'opt-fuk-hita-jr',
      recommended: safeTravelers < 3 && !isRemoteHitaSpot,
      tag: { en: 'Scenic Train (No Driving)', zh: '不開車首選・觀光列車' },
      modeLabel: { en: 'JR Limited Express (Yufuin no Mori / Yufu) + Taxi', zh: 'JR 特急「由布院之森／由布號」＋ 日田計程車' },
      totalMinutes: isRemoteHitaSpot ? 115 : 90,
      fareSummary: {
        en: 'JR ~¥3,150 one-way (Covered by JR Northern Kyushu Pass ¥14,000/3d) + local taxi',
        zh: 'JR 單程約 ¥3,150（北九州 JR Pass 適用）＋ 日田當地計程車',
      },
      boardingSpot: {
        en: 'JR Hakata Station (Platforms 3–6 — check Yufuin no Mori / Yufu board)',
        zh: 'JR 博多站（在來線月台，搭特急「由布院之森」或「由布號」）',
      },
      alightingSpot: {
        en: 'JR Hita Station South Plaza (📸 Captain Levi Statue!) → Sightseeing Taxi to spots',
        zh: 'JR 日田站南口下車（📸 必拍里維兵長銅像！）→ 站前搭計程車／包車',
      },
      paymentAndPassTip: {
        en: '⚠️ JR Fukuoka Wide Pass (¥3,500) does NOT reach Hita! Buy single tickets unless adding Yufuin/Kumamoto with JR Northern Kyushu Pass (¥14,000 online).',
        zh: '⚠️ 福岡廣域券 ¥3,500「不包含日田」！若只去日田單買車票即可；有加玩由布院／熊本才買北九州 JR 3 日券 (¥14,000)。',
      },
      steps: [
        {
          mode: 'jr',
          badgeText: 'JR 特急',
          badgeColor: '#DC2626',
          instruction: {
            en: 'Ride JR Yufuin no Mori (all-reserved—book 1 month ahead!) or Yufu from Hakata → Hita (~75–85 min).',
            zh: '從博多搭 JR 由布院之森（全車指定席務必提早搶！）或由布號至日田站（約 75–85 分）。',
          },
          durationMin: 80,
        },
        {
          mode: 'taxi',
          badgeText: '日田計程車',
          badgeColor: '#475569',
          instruction: {
            en: `From Hita Station South Plaza, take a taxi (~10m ANNEX / ~25m Oyama Dam & Museum / ~35m Tree on the Hill).`,
            zh: '於日田站南口包觀光計程車跑 ANNEX（10 分）、大山大壩／博物館（25 分）與山丘上的樹（35 分）。',
          },
          durationMin: isRemoteHitaSpot ? 30 : 10,
        },
      ],
      cautions: [...destCautions],
    });

    // Option 3: Nishitetsu Highway Bus Hita-go (SUNQ Pass!)
    options.push({
      id: 'opt-fuk-hita-bus',
      tag: { en: 'Budget Highway Bus (SUNQ Pass)', zh: '高 CP 高速巴士（SUNQ 適用）' },
      modeLabel: { en: 'Nishitetsu Highway Bus "Hita-go" (日田號)', zh: '西鐵高速巴士「日田號」＋ 當地計程車' },
      totalMinutes: isRemoteHitaSpot ? 130 : 105,
      fareSummary: {
        en: '~¥2,000 one-way (Covered by SUNQ Pass Digital 2-Day ¥8,000 / 3-Day ¥10,000!)',
        zh: '單程約 ¥2,000（數位 SUNQ Pass 2 日 ¥8,000／3 日 ¥10,000 全涵蓋！）',
      },
      boardingSpot: {
        en: 'Hakata Bus Terminal 3F (or Nishitetsu Tenjin Highway Bus Terminal 3F)',
        zh: '博多巴士總站 3F 或 西鐵天神高速巴士總站 3F（搭「日田號」）',
      },
      alightingSpot: {
        en: 'Hita Bus Center (right across from JR Hita Station & Levi Statue)',
        zh: '日田巴士中心下車（正對面即 JR 日田站與里維兵長銅像）',
      },
      paymentAndPassTip: {
        en: 'Hita-go requires/allows advance seat reservation on highwaybus.com or bus counter even with SUNQ Pass!',
        zh: '用 SUNQ Pass 免費搭乘日田號也務必先於 highwaybus.com 或總站櫃檯劃位！',
      },
      steps: [
        {
          mode: 'bus',
          badgeText: '高速巴士日田號',
          badgeColor: '#0284C7',
          instruction: {
            en: 'Ride Hita-go highway bus from Hakata/Tenjin to Hita Bus Center (~90–100 min).',
            zh: '從博多／天神搭高速巴士「日田號」至日田巴士中心（約 90–100 分）。',
          },
          durationMin: 95,
        },
      ],
      cautions: [...destCautions],
    });
  }

  // =========================================================================
  // CASE 5: General Fukuoka City & Near Day Trips (Subway / Nishitetsu / JR / Bus + Taxi Comparison)
  // =========================================================================
  else {
    const railRoute = findPointToPointRoute(
      from.stationId,
      to.stationId,
      dataset.transitLines,
      dataset.stations,
      to.exitHint,
      to.walkToStationMin
    );

    // Special direct bus recommendation for Fukuoka Tower & LaLaport Fukuoka
    const isFukuokaTower = to.id.includes('fukuoka-tower') || from.id.includes('fukuoka-tower');
    const isLaLaport = to.id.includes('lalaport') || from.id.includes('lalaport');
    const isDazaifuOrYanagawa =
      to.stationId === 'st-dazaifu' ||
      to.stationId === 'st-yanagawa' ||
      from.stationId === 'st-dazaifu' ||
      from.stationId === 'st-yanagawa';

    if (isFukuokaTower) {
      options.push({
        id: 'opt-tower-bus',
        recommended: true,
        tag: { en: 'Best — Avoids 20m Walk!', zh: '🏆 最省腳力（免走 20 分！）' },
        modeLabel: { en: 'Nishitetsu Direct Bus (Route 306 / W1)', zh: '西鐵直達公車（306 號／W1 號）' },
        totalMinutes: 25,
        fareSummary: {
          en: '~¥260 one-way (IC Card / SUNQ Pass)',
          zh: '單程約 ¥260（刷 Apple Pay Suica / ICOCA 或 SUNQ Pass）',
        },
        boardingSpot: {
          en: 'Hakata Bus Terminal 1F Berth #6 (Bus 306) or Tenjin Bus Stop 1A (Bus W1/302)',
          zh: '博多巴士總站 1F 6 號月台（搭 306 號）或 天神北 1A 站牌（搭 W1／302 號）',
        },
        alightingSpot: {
          en: 'Fukuoka Tower Minami-guchi (福岡タワー南口) — 2 min walk straight to Tower!',
          zh: '「福岡タワー南口（福岡塔南口）」下車步行 2 分鐘直達塔下！',
        },
        paymentAndPassTip: {
          en: 'Tap IC Card when boarding rear door & alighting front door (Subway ¥640 cap does NOT apply to buses).',
          zh: '後門上車刷 IC 卡、前門下車再刷一次（公車不計入地鐵 ¥640 上限）。',
        },
        steps: [
          {
            mode: 'bus',
            badgeText: 'BUS 306 / W1',
            badgeColor: '#0284C7',
            instruction: {
              en: 'Board Nishitetsu Bus 306 (Hakata) or W1 (Tenjin) straight to Fukuoka Tower Minami-guchi (~20–25 min).',
              zh: '搭西鐵 306 號（博多）或 W1（天神）直達「福岡タワー南口」，免從唐人町地鐵站吹海風走 20 分！',
            },
            durationMin: 23,
          },
        ],
        cautions: [...destCautions],
      });
    }

    if (isLaLaport) {
      options.push({
        id: 'opt-lalaport-direct',
        recommended: true,
        tag: { en: 'Best — Direct to Gundam', zh: '🏆 最推薦・直達等身大鋼彈' },
        modeLabel: { en: 'Hakata Bus #44/Direct OR JR 1 Stop to Takeshita', zh: '博多直達公車 或 JR 1 站至竹下站' },
        totalMinutes: 22,
        fareSummary: {
          en: 'Bus ~¥260 or JR ~¥170 (IC Card)',
          zh: '公車約 ¥260 或 JR 至竹下站約 ¥170（刷 IC 卡）',
        },
        boardingSpot: {
          en: 'Hakata Bus Terminal 1F Berth #13 (Direct Bus) OR JR Hakata (Kagoshima Line → Takeshita)',
          zh: '博多巴士總站 1F 13 號月台（直達拉拉寶都）或 JR 博多站搭普通車 1 站至「竹下站」',
        },
        alightingSpot: {
          en: 'LaLaport Fukuoka Bus Terminal (0 min walk) or JR Takeshita East Exit (9 min walk)',
          zh: 'LaLaport 福岡巴士總站下車直達（若搭 JR 竹下站需步行約 9 分）',
        },
        paymentAndPassTip: {
          en: 'Tap Apple Pay Suica / ICOCA (both JR and Nishitetsu Bus accept IC cards).',
          zh: 'JR 與西鐵公車皆刷 Apple Pay Suica / ICOCA 即可。',
        },
        steps: [
          {
            mode: 'bus',
            badgeText: 'BUS 13號月台',
            badgeColor: '#0284C7',
            instruction: {
              en: 'Take direct bus from Hakata Bus Terminal 1F Berth #13 (~20 min right to LaLaport entrance).',
              zh: '博多巴士總站 1F 13 號月台搭直達公車約 20 分直達 LaLaport 門口看 1:1 鋼彈！',
            },
            durationMin: 20,
          },
        ],
        cautions: [...destCautions],
      });
    }

    // Rail / Subway Option (always computed cleanly via findPointToPointRoute)
    if (railRoute && !railRoute.isSameStation) {
      const allSubway = railRoute.legs.every((l) => l.line.operator === 'subway');
      const totalWithBothWalks =
        from.walkToStationMin +
        railRoute.legs.reduce((acc, l) => acc + l.estimatedMinutes, 0) +
        (railRoute.legs.length > 1 ? 6 : 0) +
        to.walkToStationMin;

      const steps: SmartRouteStep[] = [];
      if (from.walkToStationMin > 0) {
        steps.push({
          mode: 'walk',
          badgeText: 'WALK',
          badgeColor: '#64748B',
          instruction: {
            en: `Walk ~${from.walkToStationMin} min from ${fromNameEn} to ${railRoute.fromStation.name.en} [${railRoute.fromStation.codes[0]}].`,
            zh: `從 ${fromNameZh} 步行約 ${from.walkToStationMin} 分鐘至「${railRoute.fromStation.name.zh} [${railRoute.fromStation.codes[0]}]」。`,
          },
          durationMin: from.walkToStationMin,
        });
      }

      railRoute.legs.forEach((leg, idx) => {
        if (idx > 0) {
          steps.push({
            mode: 'walk',
            badgeText: 'TRANSFER',
            badgeColor: '#D97706',
            instruction: {
              en: `Transfer at ${leg.fromStation.name.en} to ${leg.line.name.en} (~5 min walk).`,
              zh: `於「${leg.fromStation.name.zh}」轉乘 ${leg.line.name.zh}（步行約 5 分鐘）。`,
            },
            durationMin: 5,
          });
        }
        steps.push({
          mode:
            leg.line.operator === 'jr'
              ? 'jr'
              : leg.line.operator === 'nishitetsu'
                ? 'nishitetsu'
                : 'subway',
          badgeText: `${leg.line.code} · ${leg.stopCount}站`,
          badgeColor: leg.line.color,
          instruction: {
            en: `Ride ${leg.line.name.en} (${leg.directionTerminus.en}) for ${leg.stopCount} stops to ${leg.toStation.name.en} [${leg.toStation.codes[0]}].`,
            zh: `搭 ${leg.line.name.zh}（${leg.directionTerminus.zh}）坐 ${leg.stopCount} 站至「${leg.toStation.name.zh} [${leg.toStation.codes[0]}]」。`,
          },
          durationMin: leg.estimatedMinutes,
        });
      });

      if (to.walkToStationMin > 0) {
        steps.push({
          mode: 'walk',
          badgeText: 'EXIT WALK',
          badgeColor: '#16A34A',
          instruction: {
            en: `Exit via ${to.exitHint || railRoute.recommendedExit || 'Main Exit'} and walk ~${to.walkToStationMin} min to ${toNameEn}.`,
            zh: `由「${to.exitHint || railRoute.recommendedExit || '主要出口'}」出站，步行約 ${to.walkToStationMin} 分鐘抵達 ${toNameZh}。`,
          },
          durationMin: to.walkToStationMin,
        });
      }

      options.push({
        id: 'opt-rail',
        recommended: !isFukuokaTower && !isLaLaport,
        tag: allSubway
          ? { en: 'Best — Fast & Punctual Subway', zh: '🏆 最佳推薦・準點免塞車' }
          : { en: 'Best Rail Route', zh: '🏆 最推薦鐵路動線' },
        modeLabel: allSubway
          ? { en: 'Fukuoka City Subway', zh: '福岡市地下鐵' }
          : { en: 'Subway / Nishitetsu / JR Rail', zh: '地鐵・西鐵／JR 鐵路' },
        totalMinutes: totalWithBothWalks,
        fareSummary: railRoute.estimatedFareNote,
        boardingSpot: {
          en: `${railRoute.fromStation.name.en} [${railRoute.fromStation.codes[0]}] (${railRoute.legs[0].directionTerminus.en})`,
          zh: `${railRoute.fromStation.name.zh} [${railRoute.fromStation.codes[0]}]（${railRoute.legs[0].directionTerminus.zh}）`,
        },
        alightingSpot: {
          en: `${railRoute.toStation.name.en} [${railRoute.toStation.codes[0]}] · ${to.exitHint || railRoute.recommendedExit || 'Main Exit'} (Walk ${to.walkToStationMin}m)`,
          zh: `${railRoute.toStation.name.zh} [${railRoute.toStation.codes[0]}] · ${to.exitHint || railRoute.recommendedExit || '主要出口'}（步行 ${to.walkToStationMin} 分）`,
        },
        paymentAndPassTip: allSubway
          ? {
              en: 'Tap your Contactless Credit Card (same card & device all day) for the automatic ¥640 daily cap!',
              zh: '刷同一張感應信用卡進站（同卡同載具）自動享地下鐵每日 ¥640 封頂上限！',
            }
          : isDazaifuOrYanagawa
            ? {
                en: 'Tap Apple Pay Suica/ICOCA — OR if doing BOTH Dazaifu & Yanagawa today, get the ¥3,620 Nishitetsu Sightseeing Ticket!',
                zh: '刷 Apple Pay Suica / ICOCA；若同一天玩太宰府＋柳川，買西鐵觀光套票 ¥3,620（含遊船＋梅枝餅）最划算！',
              }
            : {
                en: 'Use Credit Card Tap on Fukuoka Subway and Apple Pay IC Card on JR / Nishitetsu.',
                zh: '地鐵段刷感應信用卡、JR／西鐵段刷 Apple Pay Suica / ICOCA 最順暢。',
              },
        steps,
        cautions: [
          ...destCautions,
          ...(railRoute.toStation.transferNotes ? [railRoute.toStation.transferNotes] : []),
        ],
      });
    }

    // Add Taxi Comparison Option for city rides (dist <= 15 km) so 3 travelers can compare!
    if (distKm <= 15) {
      const taxi = estimateTaxiYen(distKm);
      const perMin = Math.round(taxi.min / safeTravelers);
      const perMax = Math.round(taxi.max / safeTravelers);
      const taxiMin = Math.max(6, Math.round(distKm * 3.5));
      options.push({
        id: 'opt-city-taxi',
        tag: {
          en: `Door-to-Door (${safeTravelers} Pax Split)`,
          zh: `${safeTravelers} 人共乘省力方案`,
        },
        modeLabel: { en: 'Taxi / Uber Direct', zh: '計程車 / Uber 點對點直達' },
        totalMinutes: taxiMin,
        fareSummary: {
          en: `~¥${taxi.min.toLocaleString()}–¥${taxi.max.toLocaleString()} total`,
          zh: `整台約 ¥${taxi.min.toLocaleString()}–¥${taxi.max.toLocaleString()}`,
        },
        perPersonNote: {
          en: `~¥${perMin.toLocaleString()}–¥${perMax.toLocaleString()} / person (${safeTravelers} pax)`,
          zh: `${safeTravelers} 人平分每人約 ¥${perMin.toLocaleString()}–¥${perMax.toLocaleString()}`,
        },
        boardingSpot: {
          en: `Outside ${fromNameEn} (Taxi rank or Uber / GO app)`,
          zh: `${fromNameZh} 門口叫車（Uber / GO）或路邊招手`,
        },
        alightingSpot: {
          en: `Direct drop-off at ${toNameEn}`,
          zh: `直達「${toNameZh}」門口`,
        },
        paymentAndPassTip: {
          en: 'Credit Card, IC Card, Uber in-app & Cash accepted.',
          zh: '支援刷卡、IC 卡、Uber 扣款與現金；腳痠或提滿戰利品時 3 人分攤超划算！',
        },
        steps: [
          {
            mode: 'taxi',
            badgeText: 'TAXI',
            badgeColor: '#0F172A',
            instruction: {
              en: `Show JP Taxi Card for ${toNameEn} (~${taxiMin} min ride).`,
              zh: `點擊下方「出示目的地日文卡」給司機看，約 ${taxiMin} 分鐘直達。`,
            },
            durationMin: taxiMin,
          },
        ],
        cautions: [...destCautions],
      });
    }
  }

  return {
    from,
    to,
    straightDistanceKm: distKm,
    travelers: safeTravelers,
    options,
    destinationPaymentAlert,
    googleMapsUrl,
  };
}
