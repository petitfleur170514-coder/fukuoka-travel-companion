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

export const SEED_VERSION = '2.9.1-mappa-cache-fix';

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
          '🎉 已同步最新表單＆101 地標地圖（新增「福岡亞洲美術館」MAPPA 15 週年展！）：\n1. Day 4（1/31 日）↔ Day 6（2/2 二）對調完成！柳川調到週日後，本吉屋＆若松屋兩家全開；MAPPA 展排在週二免指定時段（ARTNE 免註冊預售 ¥2,000）且避開週三休館超聰明！\n2. 🚨 健檢幫抓到兩大關鍵雷並已在優化版對調解決：① 武藏黑毛和牛（天神＆博多店）每週二公休，原表排 Day 6 週二會撲空！② 博多 椒房庵午間 L.O. 為 15:30（16:00–17:00 中休），原表 Day 7 排 15:30 剛好壓線！只要把「Day 6 晚餐改椒房庵 ↔ Day 7 午餐改武藏天神」就能一次雙解！\n3. 🥷 忍者船夫解答：為「伯舟観光」獨有（40 分電熱暖桌船），不含在西鐵套票內，需另於官網／Klook／KKday 預約！',
        rating: 5,
        createdAt: '2026-12-29T15:05:00.000Z',
        updatedAt: '2026-12-29T15:05:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》最新核心備忘（101 地標＋MAPPA 展＋官網雙重核對版）】\n- 🏨 住宿：FFFFFF HOTEL（博多站南 2-13-1｜入住 16:00–22:00 無人自助報到，登機前存好密碼／退房 10:00｜電話 092-753-6509）\n- ✅ 已訂／申請中項目：\n  • ✅ Day 1（1/28 四）21:30 地雞屋大和 本館｜編號 SED994520｜3 名座敷禁煙｜博多水炊きコース ¥4,300 含稅／人（現場結帳｜免費取消至 1/25 15:00，延誤電 092-283-3030）\n  • ⏳ Day 2（1/29 五）10:00–14:00 日田巨人 4H 包車方案 ②（已送出申請・3 人 ¥22,800・終點 ANNEX・待觀光協會回信確認！返程ひた号時刻表：17:20、18:00）\n- 🎨 新重頭戲：Day 6（2/2 二）13:00–16:00 MAPPA 15 週年展（福岡亞洲美術館 7–8F・中洲川端 6 號出口直結）！\n  • 週三休館→週二 09:30–18:00 開館（最終入場 17:30），2/1 起免日時指定券！\n  • 購票：上 ARTNE（exhibition06.ticket.artne.jp）切英文→Guest Checkout 免註冊刷海外卡買 ¥2,000 預售 QR 票（1/29 23:59 前，¥0 手續費）！\n  • 🎧 必帶耳機聽三笠聲優石川由依「免費語音導覽」！\n- 🚨 最新官網核對兩大必改地雷（優化版已自動對調！）：\n  1. 🚨 武藏黑毛和牛（天神＆博多店）皆為「每週二公休」！原表排 Day 6（2/2 二）20:00 會撲空！\n  2. 🚨 博多 椒房庵（AMU 9F）午間 11:00–16:00（L.O. 15:30）、16:00–17:00 中休！原表 Day 7 排 15:30 剛好壓線！（且表單 F76 超連結誤連到武藏官網）\n  👉 最佳一鍵解：Day 6（2/2 二）晚餐吃「博多 椒房庵（無公休至 22:00）」↔ Day 7（2/3 三）午餐吃「武藏黑毛和牛 天神店（週三開 11:30–15:00）」！\n- 🥷 Day 4（1/31 日）柳川忍者船夫提醒：跳橋忍者船夫為「伯舟観光」獨有（40 分周遊＋電熱暖桌船，龜之井飯店柳川 1F 報到），⚠️ 西鐵 ¥3,620 套票不含伯舟！要看忍者請單刷 IC 卡＋另於 Klook／KKday／hakusyukankou.com 預約；好消息是 1/31 週日本吉屋＆若松屋兩家鰻魚飯都有開！\n- 🔥 待搶票＆預約：\n  1. 1/1（五）09:00 台灣時間：搶 Day 5（2/1 一）由布院之森 6 號（17:11→19:27）＆特急由布 1 號（07:45→10:04｜jrkyushu.co.jp/chinese/）！\n  2. Day 2 晚（1/29 19:05）：帶護照至博多站 JR 西日本售票機領隔天山陽新幹線外國人單程實體票（¥1,600）！\n  3. 待預約餐廳：Day 5 前田屋總本店（motsunabe-maedaya.com）、Day 6 晚餐博多椒房庵（或 Day 7 14:30 前）、Day 7 08:30 Sabataro（TableCheck）＋兵分兩路 Full Full／海木預約外帶＋武藏天神（tenjintanyamusashi.owst.jp）！\n- ⚠️ 其他提醒：Day 6 &LOCALS 與大濠日本庭園皆 09:00 開門（別 08:00 到）；今屋漢堡本店不定休出發前看 IG；ShinShin 16:30 通し営業無午休（必吃炒飯！）。\n- 💴 現金必備店家：想夫戀炒麵、唐戶市場、由布釜飯心、元祖本吉屋沖端店、大濠日本庭園(¥250)、屋台、Day 7 Lopia 超市。\n- 🧳 Day 7 行李寄放：07:50 先退房寄博多站筑紫口置物櫃；滿櫃上筑紫口樓梯 2F 左手邊人工寄放（¥1,000/件至 20:00）。\n- 🏥 24H 中文急難就醫：JNTO 050-3816-2787（帶護照＋現金，留收據正本＆診斷書 6 個月內辦健保核退）。\n',
  });
}
