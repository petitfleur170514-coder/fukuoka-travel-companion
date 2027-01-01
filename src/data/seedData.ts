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

export const SEED_VERSION = '2.9.5-jr-card-rule';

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
          '🎉 已同步 12/30 最新表單＆103 地標地圖（＋大原八幡宮巨人御守、＋芋屋金次郎天神地下街店、修正 JR 九州單買車票官網！）：\n1. ⛩️ Day 2（1/29 五）新增【灰底選配】「大原八幡宮」巨人聯名御守（距想夫戀本店步 7 分！全 5 款各 ¥2,000・⚠️ 僅收現金；🚨 授与所 16:00 準時關窗、12:00–13:00 午休，排 15:10 最穩！）。\n2. 🍠 Day 6（2/2 二）新增「芋屋金次郎 天神地下街店」（4.4★ 現炸橄欖油地瓜條＆紫薯牛奶霜淇淋，⚠️ 隨地下街 20:00 打烊！）＋ Day 7 博多站補回「PRESS BUTTER SAND（甘王草莓口味）」。\n3. ✅ Day 5（2/1 一）搶到「特急ゆふいんの森（BOX）6号」超讚包廂座！（17:17 由布院→19:27 博多｜予約番号 68106｜禁煙 3号車 2番ABC｜大人 3 人 ¥16,800・168pt・Costco 卡）。🚨 取票 3 細節：① 機台插本人名義 Costco 實體卡＋預約編號 68106＋註冊電話末 4 碼 6509（092-753-6509）；② 博多站認明「JR 九州（紅色標誌・在來線）」售票機（04:30–23:20）／綠窗（04:30–23:30）；③ 領票前可線上無限改，領出後僅能同日同區間改 1 次，確認穩定再早領！\n4. 🚨 延續兩大公休／截單防雷：武藏黑毛和牛「每週二公休」＋博多 椒房庵午間 L.O. 15:30（16:00–17:00 中休）→ 優化版已自動對調：Day 6 晚吃椒房庵 ↔ Day 7 午吃武藏天神！',
        rating: 5,
        createdAt: '2027-01-01T02:38:00.000Z',
        updatedAt: '2027-01-01T02:38:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》最新核心備忘（103 地標＋大原八幡宮御守＋芋屋金次郎＋JR 單買官網版）】\n- 🏨 住宿：FFFFFF HOTEL（博多站南 2-13-1｜入住 16:00–22:00 無人自助報到，登機前存好密碼／退房 10:00｜電話 092-753-6509）\n- ✅ 已訂／申請中項目：\n  • ✅ Day 1（1/28 四）21:30 地雞屋大和 本館｜編號 SED994520｜3 名座敷禁煙｜博多水炊きコース ¥4,300 含稅／人（現場結帳｜免費取消至 1/25 15:00，延誤電 092-283-3030）\n  • ✅ Day 5（2/1 一）由布院之森（BOX）6 號｜予約番号 68106｜17:17 由布院→19:27 博多｜禁煙指定席「3号車 2番ABC」｜大人 3 人 ¥16,800（168pt｜2027/01/01 10:01 預約｜Costco 實體卡｜電話 092-753-6509）\n    🚨 取票 3 重點（限會員本人｜jrkyushu.co.jp/railway/netyoyaku/receive/）：① 機台插「本人 Costco 實體卡」＋編號「68106」＋電話末 4 碼「6509」；② 博多站認明「JR 九州（紅色標誌・在來線）」售票機（04:30–23:20）／綠窗（04:30–23:30），別去藍色 JR 西日本；③ 領票前可線上無限改，領出後僅能改「同日同區間」1 次，行程人數定案再提早領！\n    ⭐【實體卡官方安心條款】只要原結帳實體卡帶在身上且「能辨識確認卡號」即可發券！（即使卡片補發停用、過期、解綁會員或卡片破損，於綠色窗口只要能確認卡號皆可發券；若補發換新卡號則須帶舊卡，不可用新卡／虛擬卡／預付卡／Debit 卡，遺失或忘帶無法發券；QR チケレス不受卡片遺失或換號影響。）\n  • ⏳ Day 2（1/29 五）10:00–14:00 日田巨人 4H 包車方案 ②（已送出申請・3 人 ¥22,800・終點 ANNEX・待觀光協會回信確認！返程ひた号時刻表：17:20、18:00）\n- ⛩️ 12/30 新抓重點：\n  • Day 2 選配「大原八幡宮」巨人聯名御守（距想夫戀步 7 分！全 5 款各 ¥2,000・⚠️ 僅收現金；🚨 授与所 09:00–12:00／13:00–16:00，16:00 準時關窗，建議 15:10 先去！）\n  • Day 6 新加「芋屋金次郎 天神地下街店（東 11 番街）」現炸橄欖油地瓜條＆紫薯霜淇淋（10:00–20:00 打烊，傍晚先買！）\n  • Day 7 博多站保留「PRESS BUTTER SAND（福岡限定甘王草莓口味）」＋ AMU／阪急 95 折 ＋ Lopia 超市（僅現金）\n- 🎨 Day 6（2/2 二）13:00–16:00 MAPPA 15 週年展（福岡亞洲美術館 7–8F・中洲川端 6 號出口直結）！\n  • 週三休館→週二 09:30–18:00 開館（最終 17:30），2/1 起免日時指定券！ARTNE 英文 Guest Checkout 買 ¥2,000 預售 QR 票（1/29 前，¥0 手續費）＋🎧 自備耳機聽免費三笠語音導覽！\n- 🚨 官網核對兩大必改地雷（優化版已自動對調！）：\n  1. 🚨 武藏黑毛和牛（天神＆博多店）每週二公休！（原表 Day 6 週二會撲空）\n  2. 🚨 博多 椒房庵（AMU 9F）午間 11:00–16:00（L.O. 15:30）、16:00–17:00 中休！（原表 Day 7 排 15:30 壓線）\n  👉 最佳一鍵解：Day 6（2/2 二）晚餐吃「博多 椒房庵」↔ Day 7（2/3 三）午餐吃「武藏黑毛和牛 天神店」！\n- 🥷 Day 4（1/31 日）柳川忍者船夫：「伯舟観光」獨有（40 分電熱暖桌船），⚠️ 西鐵 ¥3,620 套票不含伯舟！週日本吉屋＆若松屋全開！\n- ⚠️ 其他提醒：Day 6 &LOCALS 與大濠日本庭園皆 09:00 開門（別 08:00 到）；今屋本店不定休出發前看 IG；ShinShin 16:30 無午休必吃炒飯；Day 2 晚帶護照領 Day 3 山陽新幹線單程票（¥1,600）。\n- 💴 現金必備店家：想夫戀炒麵、大原八幡宮巨人御守(¥2,000)、唐戶市場、由布釜飯心、元祖本吉屋沖端店、大濠日本庭園(¥250)、屋台、Day 7 Lopia 超市。\n- 🧳 Day 7 行李寄放：07:50 先退房寄博多站筑紫口置物櫃；滿櫃上筑紫口樓梯 2F 左手邊人工寄放（¥1,000/件至 20:00）。\n- 🏥 24H 中文急難就醫：JNTO 050-3816-2787（帶護照＋現金，留收據正本＆診斷書 6 個月內辦健保核退）。\n',
  });
}
