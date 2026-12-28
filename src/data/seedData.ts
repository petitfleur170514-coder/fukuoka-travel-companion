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

export const SEED_VERSION = '2.8.2-day2-taxi-sync';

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
          '🎉 已更新最新進度：\n1. Day 1 晚餐「地雞屋大和 やまと 本館」已確認（編號 SED994520｜21:30｜3 位座敷禁煙｜博多水炊きコース ¥4,300 含稅／人，免費取消至 1/25 15:00）。\n2. Day 2 日田巨人包車方案 ②（10:00–14:00・3 人 ¥22,800・終點 ANNEX）已送出申請待協會回信確認！行程已同步微調：14:15 想夫戀 → 15:30 豆田町＆巨人咖啡 → 17:20–19:00 返博多（時刻表 17:20／18:00）→ 19:40 橫政烤牛舌！\n3. Google Maps 維持 100 地標；Day 5 已補上 JR 九州官方中文訂票連結（jrkyushu.co.jp/chinese/）！',
        rating: 5,
        createdAt: '2026-12-28T10:36:00.000Z',
        updatedAt: '2026-12-28T10:36:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》最新核心備忘（100 地標＋官網雙重核對版）】\n- 🏨 住宿：FFFFFF HOTEL（博多站南 2-13-1｜入住 16:00–22:00 無人自助報到，登機前存好密碼／退房 10:00｜電話 092-753-6509）\n- ✅ 已訂／申請中項目：\n  • ✅ Day 1（1/28 四）21:30 地雞屋大和 本館｜編號 SED994520｜3 名座敷禁煙｜博多水炊きコース ¥4,300 含稅／人（現場結帳｜免費取消至 1/25 15:00，延誤電 092-283-3030）\n  • ⏳ Day 2（1/29 五）10:00–14:00 日田巨人 4H 包車方案 ②（已送出申請・3 人 ¥22,800・終點 ANNEX・待觀光協會回信確認！返程ひた号時刻表：17:20、18:00）\n- 🔥 待搶票＆預約：\n  1. 1/1（五）09:00 台灣時間：搶 2/1（一）由布院之森 6 號（17:11→19:27）＆特急由布 1 號（07:45→10:04｜jrkyushu.co.jp/chinese/）！\n  2. Day 2 晚（1/29 19:05）：帶護照至博多站 JR 西日本綠色售票機領隔天山陽新幹線外國人單程實體票（¥1,600）！\n  3. 待預約餐廳：Day 4 博多椒房庵、Day 5 COMICO＆前田屋總本店（motsunabe-maedaya.com）、Day 7 08:30 Sabataro（TableCheck）＋Full Full 預約外帶＋海木預約外帶＋12:00 武藏天神（tenjintanyamusashi.owst.jp）！\n- ⚠️ 官網核對防雷：\n  1. 🚨 Day 4 &LOCALS 大濠公園店官網 09:00 開門（09:00–18:30 週一休），大濠日本庭園亦為 09:00 開園，請 09:00 抵達免空等 1 小時！\n  2. 今屋漢堡西公園本店：官網標示不定休（宇宙人の気まぐれ），出發前看 IG；遇公休可改六本松店或提早吃 ShinShin。\n  3. 柳川うなぎ若松屋：官網週三＋第 1/3 週二休（2/2 恐休），鎖定隔壁元祖本吉屋沖端店（11:00–15:00 ⚠️僅現金）。\n  4. Day 7 08:30 Sabataro 為 60 分固定場次（09:30 結束），建議 07:50 先退房寄行李再去赤坂吃，09:50 接 Full Full 預約外帶剛剛好！\n- 💴 現金必備店家：想夫戀炒麵、唐戶市場、由布釜飯心、元祖本吉屋沖端店、大濠日本庭園門票(¥250)、屋台、Day 7 Lopia 超市。\n- 🧳 Day 7 行李寄放：博多站筑紫口置物櫃；滿櫃上筑紫口樓梯 2F 左手邊人工寄放（¥1,000/件至 20:00）。\n- 🏥 24H 中文急難就醫：JNTO 050-3816-2787（帶護照＋現金，留收據正本＆診斷書 6 個月內辦健保核退）。\n',
  });
}
