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

export const SEED_VERSION = '2.6.0-ptl-xlsx-sync';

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
          '已 100% 同步最新《The Paths to Liberty》官方表單行程（Day 1 地雞屋大和、Day 2 日田＋換山陽新幹線票＋橫政烤牛舌、Day 3 山陽新幹線小倉門司港唐戶、Day 4 福岡市區大濠西公園＆椒房庵、Day 5 2/1 由布院＆前田屋牛腸鍋、Day 6 2/2 柳川太宰府＆屋台、Day 7 住吉＋Full Full＋海木＋武藏＋Lopia），並加上 3 大實查公休避雷提醒與「莎夏吃吃行程」！\n本機修改會自動保存不會消失；要分享給旅伴請點右上角「同步旅伴」複製連結貼到 LINE！',
        rating: 5,
        createdAt: '2026-12-26T16:35:00.000Z',
        updatedAt: '2026-12-26T16:35:00.000Z',
      },
    ],
    sharedMemo:
      '【《The Paths to Liberty》最新核心備忘（同步官方表單）】\n- 🏨 住宿：FFFFFF HOTEL（博多站南 2-13-1｜入住 16:00–22:00 無人自助報到，登機前存好密碼／退房 10:00｜電話 092-753-6509）\n- 🔥 重要搶票＆預約：\n  1. 1/1（五）09:00 台灣時間：搶 2/1（一）由布院之森 6 號（17:11→19:27）＆特急由布 1 號（07:45→10:04）！\n  2. Day 2 晚（1/29）：帶護照至博多站 JR 西日本綠色售票機領隔天山陽新幹線外國人單程實體票（¥1,600）！\n  3. 必預約餐廳＆包車：Day 1 地雞屋大和（didoriyahonkan.owst.jp）、Day 2 日田巨人 4H 包車（oidehita.com/shingeki21）、Day 4 博多椒房庵、Day 5 前田屋總本店（maedayasouhonten.owst.jp）、Sabataro（⚠️週日休→建議訂 Day 7 2/3 週三 07:30！）。\n- ⚠️ 3 大實查避雷：\n  1. Sabataro 每週日固定公休（原 Day 4 建議改 Day 7 週三 07:30）。\n  2. 由布院觀光辻馬車每年 1/1–3/1 冬季運休（2/1 改直衝由布釜飯心抽頭香）。\n  3. 柳川うなぎ若松屋定休週三＋第 1/3 週二（2/2 為第 1 個週二恐休，鎖定隔壁元祖本吉屋沖端店 ⚠️僅現金）。\n- 💴 現金必備店家：想夫戀炒麵、唐戶市場、由布釜飯心、元祖本吉屋沖端店、屋台、Day 7 Lopia 超市（不收外國信用卡）。\n- 🧳 Day 7 行李寄放：博多站筑紫口置物櫃；滿櫃上筑紫口樓梯 2F 左手邊人工寄放（¥1,000/件至 20:00）。\n- 🏥 24H 中文急難就醫：JNTO 050-3816-2787（帶護照＋現金，留收據正本＆診斷書 6 個月內辦健保核退）。\n',
  });
}
