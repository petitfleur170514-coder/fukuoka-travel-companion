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

export const SEED_VERSION = '2.0.0';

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
        title: '2027 福岡・日田《朝聖之路》行前備忘與心得板',
        content:
          '這裡可以隨時寫下行前待辦、每天吃完拉麵／和牛的評分心得、日田進擊的巨人朝聖感動、以及買到的戰利品紀錄！\n修改內容都會自動存在本機不會消失，想分享給另外兩位旅伴時，點右上角「同步旅伴」複製連結貼到 LINE 就完成了！',
        rating: 5,
        createdAt: '2026-12-20T14:00:00.000Z',
        updatedAt: '2026-12-20T14:00:00.000Z',
      },
    ],
    sharedMemo:
      '【行前必帶／備忘清單】\n- 護照正本（免稅＋優惠券必備）、Visit Japan Web QR Code\n- 感應信用卡（地鐵 ¥640 上限＋無現金店）＋ 日圓千元鈔（日田炒麵／唐戶市場／屋台）\n- 冬季防風外套＆紅圍巾（1 月底日田山區偏冷！）\n- 1/28 高雄 BR120 先出關在 1F Tully’s Coffee 等台北 BR102 會合\n',
  });
}
