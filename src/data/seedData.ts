import flightsRaw from './flights.json';
import hotelsRaw from './hotels.json';
import transitLinesRaw from './transit-lines.json';
import stationsRaw from './stations.json';
import placesRaw from './places.json';
import itineraryRaw from './itinerary.json';
import guidesRaw from './guides.json';
import providersRaw from './providers.json';
import externalItemsRaw from './external-items.json';
import type {
  AppDataset,
  ExternalItem,
  FlightLeg,
  GuidesDataset,
  HotelsDataset,
  ItineraryDataset,
  Place,
  ProviderConfig,
  Station,
  TransitLine,
} from '../types';

export const SEED_VERSION = '2.2.0-plan-a-food-routes';

export function getSeedDataset(): AppDataset {
  return structuredClone({
    version: SEED_VERSION,
    flights: flightsRaw as FlightLeg[],
    hotelsData: hotelsRaw as HotelsDataset,
    transitLines: transitLinesRaw as TransitLine[],
    stations: stationsRaw as Station[],
    places: placesRaw as Place[],
    itinerary: itineraryRaw as ItineraryDataset,
    guides: guidesRaw as GuidesDataset,
    providers: providersRaw as ProviderConfig[],
    externalItems: externalItemsRaw as ExternalItem[],
    checklistState: {},
    journalEntries: [
      {
        id: 'journal-welcome',
        dayId: 'prep',
        category: 'prep',
        author: '朝聖三人組',
        title: '2027 福岡・日田《The Paths to Liberty》行前與心得板',
        content:
          '所有行程已依 Google Maps 清單（53 地標）套用「方案 A 零公休全制霸路線」同步至 Day 1–7！這裡可隨時記錄每日美食評分、日田朝聖感想與花費。\n本機修改會自動保存不會消失；要分享給另兩位旅伴請點右上角「同步旅伴」複製連結貼到 LINE！',
        rating: 5,
        createdAt: '2026-12-23T06:00:00.000Z',
        updatedAt: '2026-12-23T06:00:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》方案 A 行前＆預約清單】\n- 行前：入境日本填寫 Visit Japan Web、買好 eSIM、手機 Apple Pay 西瓜卡＋感應信用卡\n- 必帶小物：調查兵團披風、拍照娃娃、資料夾（裝貼紙）、行充、行李秤（瑄）\n- 證件與支付：護照正本（免稅＋優惠券）、感應信用卡（地鐵 ¥640 上限＋機場直達巴士無現金）＋ 日圓千元鈔（想夫戀／唐戶市場／由布まぶし心／武藏和牛）\n- 🔥 重要預約提醒：\n  1. Day 1（1/28 四）：水炊き鳥田\n  2. Day 2（1/29 五）：日田進擊的巨人觀光計程車\n  3. Day 5（2/1 一）：Sabataro 08:30 早餐（TableCheck）、だしいなり海木外帶、Full Full 明太子麵包先訂購\n  4. Day 6（2/2 二）：JR 由布院之森（乘車日前 1 個月 1/2 10:00 JST 開搶！）／高速巴士、B-speak 生乳捲\n',
  });
}
