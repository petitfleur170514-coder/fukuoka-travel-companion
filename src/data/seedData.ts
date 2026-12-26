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

export const SEED_VERSION = '2.5.0-gmaps-97-optimized';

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
          '已完整同步最新 Google Maps 共用清單（97 地標！含最新加入的太宰府竈門神社／一蘭合格拉麵／天山草莓大福／福太郎／YAMAYA BASE、柳川本吉屋沖端店＆若松屋、前田屋總本店、博多舊市街／東長寺／住吉神社／川端通商店街／PRESS BUTTER SAND、武藏天神店）並完成全 7 天零折返動線優化！\n本機修改會自動保存不會消失；要分享給另兩位旅伴請點右上角「同步旅伴」複製連結貼到 LINE！',
        rating: 5,
        createdAt: '2026-12-26T15:56:00.000Z',
        updatedAt: '2026-12-26T15:56:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》方案 A+ 行前＆搶票清單（已同步 Google Maps 97 地標）】\n- 🏨 住宿：FFFFFF HOTEL（エフホテル｜博多站南 2-13-1，筑紫口步行約 10 分／電話 092-753-6509）\n  ⚠️ 無人自助入住 16:00–22:00（Day 1 預計 21:05 抵店，登機前務必存好 Email 門禁密碼，班機延誤請先聯絡！）；退房 10:00\n- 🧳 Day 7 行李寄放：博多站筑紫口大型置物櫃；若滿櫃上「筑紫口樓梯 2F 左手邊」人工寄放（佐川急便），不看體積每件 ¥1,000（2 件 ¥2,000），可放到 20:00！\n- 🏥 緊急就醫備忘：日本觀光局 JNTO 24H 中文熱線 050-3816-2787（救護車 119）；診所多只收現金且看診須出示護照，務必留「收據正本＋明細＋診斷書」，治療/出院日起 6 個月內可申請台灣健保核退（有上限，建議加保旅平險）！\n- 行前：入境日本填寫 Visit Japan Web（填入 〒812-0016 福岡県福岡市博多区博多駅南2-13-1）、買好 eSIM（iPhone 相機→左下相片簿→長按 QR→加入 eSIM）、出國前先開 VoLTE＋Wi-Fi Calling\n- 必帶小物：調查兵團披風、拍照娃娃、資料夾（裝貼紙）、行充、行李秤（瑄）\n- 證件與支付：護照正本（免稅＋優惠券＋就醫）、感應信用卡（地鐵 ¥640 上限＋機場直達巴士無現金）＋ 日圓千元鈔（想夫戀／唐戶市場／元祖本吉屋沖端店僅現金／由布まぶし心／武藏和牛／今屋漢堡）\n- 🔥 重要搶票＆預約鬧鐘：\n  1. 12/29（二）09:00 台灣時間：若 Day 2（1/29 日田）搭由布院之森開搶！\n  2. 1/2（六）09:00 台灣時間：Day 6（2/2 由布院）由布院之森開搶！首選 1 號（09:17→11:31）＋ 6 號（17:17→19:28），建議買 JR 北九州 5 日券（1/29–2/2，官網 ¥16,000＋線上劃位 ¥3,000＝¥19,000，每人省 ¥6,000+）！\n  3. 餐廳＆包車：水炊き鳥田（Day 1）、前田屋總本店（離飯店走 8 分・Day 6 回博多必吃！）、日田巨人觀光計程車（Day 2）、博多天ぷら ながおか（❌週二三休，TableCheck）、Sabataro 08:30（Day 5 TableCheck）、だしいなり海木（Day 5）、Full Full 明太子麵包！\n',
  });
}
