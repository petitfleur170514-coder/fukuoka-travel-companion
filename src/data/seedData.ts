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

export const SEED_VERSION = '2.6.1-factcheck-verified';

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
          '已 100% 同步最新《The Paths to Liberty》官方表單行程，並完成各店官網逐項雙重核對（修正海木官網為 11:00–15:00、本吉屋沖端 11:00–15:00 僅現金、今屋西公園本店不定休，並附 Sabataro 與若松屋 Google Maps vs 官網差異說明）！\n本機修改會自動保存不會消失；要分享給旅伴請點右上角「同步旅伴」複製連結貼到 LINE！',
        rating: 5,
        createdAt: '2026-12-26T17:05:00.000Z',
        updatedAt: '2026-12-26T17:05:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》最新核心備忘（官網雙重核對版）】\n- 🏨 住宿：FFFFFF HOTEL（博多站南 2-13-1｜入住 16:00–22:00 無人自助報到，登機前存好密碼／退房 10:00｜電話 092-753-6509）\n- 🔥 重要搶票＆預約：\n  1. 1/1（五）09:00 台灣時間：搶 2/1（一）由布院之森 6 號（17:11→19:27）＆特急由布 1 號（07:45→10:04）！\n  2. Day 2 晚（1/29）：帶護照至博多站 JR 西日本綠色售票機領隔天山陽新幹線外國人單程實體票（¥1,600）！\n  3. 必預約餐廳＆包車：Day 1 地雞屋大和（didoriyahonkan.owst.jp）、Day 2 日田巨人 4H 包車（oidehita.com/shingeki21）、Day 4 博多椒房庵、Day 5 前田屋總本店（maedayasouhonten.owst.jp）、Sabataro（建議訂 Day 7 2/3 週三 07:30 最穩！）。\n- ⚠️ 官網核對防雷：\n  1. Sabataro：Google Maps／Tabelog 目前標示週日休（舊部落格寫週二休，以 TableCheck 即時日曆為準，週三 07:30 雙保險有開）。\n  2. 由布院觀光辻馬車：官網公告每年 1/1–3/1 冬季運休（2/1 停駛，改直接抽由布釜飯心頭香）。\n  3. 柳川うなぎ若松屋：官網標示週三＋第 1、3 週二休（Google Maps 漏標週二！2/2 為第 1 個週二恐休，出發前看官網 2 月月曆，鎖定隔壁元祖本吉屋沖端店 11:00–15:00 ⚠️僅現金）。\n  4. 今屋漢堡西公園本店：官網標示不定休（宇宙人の気まぐれ），出發前看 IG；遇公休可改六本松分店或 ShinShin。\n  5. だしいなり海木：官網為 11:00–15:00（當日預約 10:00 起受理、售完即收，週日＆假日休→Day 7 週三 11:00 剛好開門！）。\n- 💴 現金必備店家：想夫戀炒麵、唐戶市場、由布釜飯心、元祖本吉屋沖端店、屋台、Day 7 Lopia 超市（不收外國信用卡）。\n- 🧳 Day 7 行李寄放：博多站筑紫口置物櫃；滿櫃上筑紫口樓梯 2F 左手邊人工寄放（¥1,000/件至 20:00）。\n- 🏥 24H 中文急難就醫：JNTO 050-3816-2787（帶護照＋現金，留收據正本＆診斷書 6 個月內辦健保核退）。\n',
  });
}
