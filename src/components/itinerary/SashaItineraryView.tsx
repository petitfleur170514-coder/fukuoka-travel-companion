import React, { useState } from 'react';
import {
  MapPin,
  Copy,
  Check,
  Printer,
  ArrowRight,
  Clock,
  Sparkles,
  Train,
  Utensils,
  AlertCircle,
  ExternalLink,
  Calendar,
  Download,
  FileSpreadsheet,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { t } from '../../logic/i18n';
import { GROUP_GOOGLE_MAPS_LIST_URL } from '../../logic/maps';

const HEALTH_CHECK_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/166hM9Ej51j-MNvmrEWK_Ipe2BjR-dqB9Ur42MF_KuEg/edit';
const HEALTH_CHECK_XLSX_URL = `${import.meta.env.BASE_URL}downloads/The_Paths_to_Liberty_行程健檢與優化版.xlsx`;

type PlanVariantId = 'ptl-official' | 'ptl-zero-conflict' | 'ptl-rain-relaxed';

interface SashaStop {
  time: string;
  titleZh: string;
  titleEn: string;
  noteZh: string;
  noteEn: string;
  badge?: string;
  badgeTone?: 'rose' | 'amber' | 'emerald' | 'indigo' | 'slate';
  mapsUrl?: string;
  bookingUrl?: string;
  bookingLabelZh?: string;
}

interface SashaDayPlan {
  dayId: string;
  dayLabel: string;
  dateLabel: string;
  themeZh: string;
  themeEn: string;
  transitPillZh: string;
  transitPillEn: string;
  stops: SashaStop[];
  optionsZh: string[];
  optionsEn: string[];
}

interface PlanVariantMeta {
  id: PlanVariantId;
  emoji: string;
  nameZh: string;
  nameEn: string;
  taglineZh: string;
  taglineEn: string;
  bestForZh: string;
  bestForEn: string;
  diffHighlightZh: string;
  diffHighlightEn: string;
}

const PLAN_VARIANTS: PlanVariantMeta[] = [
  {
    id: 'ptl-zero-conflict',
    emoji: '🚀',
    nameZh: '行程優化省路程版（推薦！）',
    nameEn: 'Route-Optimized & Zero-Conflict (Recommended!)',
    taglineZh: '調整動線減少折返＆上坡路程，同時解掉全部公休／運休／關門截止地雷！',
    taglineEn: 'Re-ordered for minimal backtracking & uphill walks, with zero closed-day traps!',
    bestForZh: '少走路、省排隊、不走回頭路，一次吃逛完所有《Path to Liberty》必去名店',
    bestForEn: 'Less walking, shorter queues, smooth one-way loops & zero closed-day conflicts',
    diffHighlightZh: 'Day 2 日田改順時針環線少繞 5–6km；Day 4 改「最西西公園→11:00 今屋→下坡大濠福岡城→天神→東長寺」省 1.5km＋免爬回頭坡；Day 5 先進 COMICO；Day 7 07:30 補 Sabataro＋11:00 海木開門即取→步 6 分接 11:45 武藏天神',
    diffHighlightEn: 'Day 2 Hita clockwise loop (-5km); Day 4 West→East downhill (-1.5km, beat Imaya queue); Day 5 COMICO before 16:00; Day 7 07:30 Sabataro + 11:00 Kaiboku → 6m walk 11:45 Musashi',
  },
  {
    id: 'ptl-official',
    emoji: '📋',
    nameZh: 'Path to Liberty 原始同步版',
    nameEn: 'Path to Liberty Exact Sheet Mirror',
    taglineZh: '100% 原汁原味呈現最新《Path to Liberty》表單每日時間與順序，並在踩雷處標註警示',
    taglineEn: 'Exact day-by-day mirror of The Paths to Liberty spreadsheet with inline caveat badges',
    bestForZh: '直接對照原表單討論、逐站確認行程順序與餐廳預約清單',
    bestForEn: 'Direct 1-to-1 reference against the group spreadsheet',
    diffHighlightZh: '完全保留原表單 Day 1–7 項目（含 Day 4 Sabataro、Day 5 辻馬車、Day 6 若松屋備案），旁邊以紅標標出實查提醒',
    diffHighlightEn: 'Exact spreadsheet order for Days 1–7 with verified red warning tags inline',
  },
  {
    id: 'ptl-rain-relaxed',
    emoji: '☔',
    nameZh: '雨天 ＆ 少走路友善版',
    nameEn: 'Rain-Friendly & Easy-Walk Variant',
    taglineZh: '完整保留表單必吃名店，減少爬坡與淋雨步行，改以有頂商店街／地下街／渡輪銜接！',
    taglineEn: 'Same flagship meals with minimal hills, covered arcades & ferry instead of undersea walk',
    bestForZh: '遇雨天、寒流或想留更多體力血拚逛百貨＆咖啡廳',
    bestForEn: 'Rainy/cold days or relaxed pacing with maximum indoor shopping',
    diffHighlightZh: 'Day 3 往返唐戶全搭 5 分鐘關門汽船（免走 780m 隧道）；Day 4 專攻川端有頂棚＋運河城＋天神地下街／PARCO；Day 6 專逛太宰府表參道（免上竈門山坡）',
    diffHighlightEn: 'Day 3 ferry both ways; Day 4 indoor/covered arcade loop; Day 6 flat Dazaifu Omotesando focus',
  },
];

function buildSashaDays(variant: PlanVariantId): SashaDayPlan[] {
  const isZeroConflict = variant === 'ptl-zero-conflict';
  const isRain = variant === 'ptl-rain-relaxed';

  const day1: SashaDayPlan = {
    dayId: 'day-1',
    dayLabel: 'Day 1',
    dateLabel: '1/28（四）Thu',
    themeZh: '雙班機抵福岡會合 → FFFFFF HOTEL 入住 → 地雞屋大和（水炊雞）',
    themeEn: 'Evening Arrivals (BR120 / BR102) → FFFFFF HOTEL → Jidoriya Yamato Mizutaki',
    transitPillZh: '機場 1F Tully’s 會合 → 3 人搭計程車 15 分直達飯店（⚠️ 無人入住截止 22:00）',
    transitPillEn: 'Meet at 1F Tully’s → JPN Taxi 15m to FFFFFF HOTEL (self-check-in before 22:00)',
    stops: [
      {
        time: '18:55 / 19:55',
        titleZh: '高雄 BR120（15:30–18:55）＆ 台北 BR102（16:25–19:55）抵福岡',
        titleEn: 'BR120 (KHH) & BR102 (TPE) Arrive at Fukuoka Airport',
        noteZh: '高雄先到者出關後在 1F 入境大廳「Tully’s Coffee」等台北旅伴，約 20:30 合體搭計程車進市區。',
        noteEn: 'Meet at 1F Arrival Lobby Tully’s Coffee around 20:30, then share a taxi into Hakata.',
      },
      {
        time: '20:45',
        titleZh: 'FFFFFF HOTEL Check-in 放行李',
        titleEn: 'FFFFFF HOTEL Self-Check-In',
        noteZh: '博多站南 2-13-1（無人自助入住 16:00–22:00）。登機前務必存好 Email 門禁密碼與報到教學！',
        noteEn: '2-13-1 Hakataeki Minami (unmanned check-in 16:00–22:00). Save emailed door code beforehand!',
        badge: '22:00 截止',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/z7KVQFscrYGciKwC8',
      },
      {
        time: '21:20',
        titleZh: '晚餐：地雞屋大和 やまと 本館（博多水炊雞）',
        titleEn: 'Dinner: Jidoriya Yamato Honkan (Hakata Mizutaki)',
        noteZh: '祇園冷泉町（離飯店計程車 5 分）！每日 17:30–24:00（料理 L.O. 23:00，完全不怕趕！），招牌 6 小時博多水炊雞＆地雞炭火燒，官網有優惠券！',
        noteEn: 'Open daily 17:30–24:00 (Food LO 23:00). Signature Hakata Mizutaki chicken hotpot & charcoal chicken.',
        badge: '務必預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/d6wTN8RcstmSiDzG7',
        bookingUrl: 'https://didoriyahonkan.owst.jp/',
        bookingLabelZh: '地雞屋大和預約',
      },
      {
        time: '22:50',
        titleZh: '超商買隔天早餐（回飯店早休息）',
        titleEn: 'Convenience Store Run for Tomorrow’s Breakfast',
        noteZh: '隔天 07:46 就要從博多巴士總站搭高速巴士去日田，先買好飯糰／三明治／咖啡最從容！',
        noteEn: 'Grab onigiri/coffee tonight for tomorrow’s early 07:46 highway bus to Hita.',
      },
    ],
    optionsZh: [
      '若班機大幅延誤逼近 22:00：立刻電話通知飯店（092-753-6509），宵夜備案有離飯店走 8 分的「前田屋總本店」（L.O. 23:00）或開到 03:00 的 ShinShin。',
    ],
    optionsEn: [
      'If flight delays near 22:00: call hotel (092-753-6509). Late backup: ShinShin Ramen (open till 03:00).',
    ],
  };

  const day2: SashaDayPlan = {
    dayId: 'day-2',
    dayLabel: 'Day 2',
    dateLabel: '1/29（五）Fri',
    themeZh: '日田《進擊的巨人》朝聖（4H 包車＋想夫戀＋豆田町）→ 換新幹線票 → 橫政烤牛舌',
    themeEn: 'Hita Attack on Titan Pilgrimage (4hr Taxi + Sofuren + Mamedamachi) → Shinkansen Ticket Pickup → Yokomasa',
    transitPillZh: '高速巴士「ひた号」（博多巴士總站 3F 34 號月台 07:46 去／17:15 回・刷 IC 卡）＋ 4H 預約計程車',
    transitPillEn: 'Hita-go Bus (Hakata Bus Terminal 3F Gate 34, 07:46 out / 17:15 back) + 4hr Reserved Taxi',
    stops: [
      {
        time: '07:46–09:25',
        titleZh: '博多巴士總站 3F 34 號月台 → 日田巴士總站（ひた号）',
        titleEn: 'Hakata Bus Terminal 3F Gate 34 → Hita Bus Terminal (Hita-go)',
        noteZh: '直接刷交通 IC 卡（Suica / Nimoca），出發前再確認一次當日時刻表！',
        noteEn: 'Tap IC card; double-check exact departure timetable the night before.',
        mapsUrl: 'https://maps.app.goo.gl/UpXp9Q94EcvAkpBE8',
      },
      {
        time: '09:25',
        titleZh: '日田車站前（里維兵長銅像）＆ 日田市觀光案內所',
        titleEn: 'JR Hita Station (Levi Statue) & Hita Tourist Info Center',
        noteZh: '拍兵長像 → 進案內所領集章冊、開通手機 App 集章＋優惠券活動！',
        noteEn: 'Snap Levi statue, grab Stamp Booklet & activate AoT smartphone stamp rally + coupons.',
        mapsUrl: 'https://maps.app.goo.gl/XEMj4PrLPqEd9FbB8',
      },
      {
        time: '09:30–13:30',
        titleZh: isZeroConflict
          ? '🚀 進擊的巨人 4H 包車（優化順時針單向環線・少繞 5–6km！）'
          : '進擊的巨人 4 小時預約計程車（固定行程 4 大聖地）',
        titleEn: isZeroConflict
          ? '🚀 4-Hour AoT Taxi (Optimized Clockwise Loop — Saves 5–6 km!)'
          : 'Pre-Booked 4-Hour AoT Sightseeing Taxi (4 Core Sites)',
        noteZh: isZeroConflict
          ? '🚀 順路不橫跨山谷折返：① 田來原美麗森林「山丘樹」(西南) → ② 大山水壩 EMA 銅像(東南) → ③ HITA 博物館本館(距水壩僅 1.3km!) → ④ HITA 博物館 ANNEX(北側返站路上，距想夫戀僅 0.6km!)！'
          : '① 大山水壩（艾連／米卡莎／阿爾敏銅像）→ ② 田來原美麗森林造景公園（10 週年植樹「あの丘の木」）→ ③ HITA 博物館本館 → ④ HITA 博物館 ANNEX（可刷卡）！',
        noteEn: isZeroConflict
          ? '🚀 One-way valley loop: Tree on the Hill (SW) → Oyama Dam (SE) → HITA Museum Main (1.3km!) → HITA Museum ANNEX (heading north toward Sofuren)!'
          : 'Oyama Dam (EMA Statues) → Tree on the Hill → HITA Museum Main → HITA Museum ANNEX!',
        badge: isZeroConflict ? '🚀 省 5–6km 山路' : '需預約包車',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/6wxzmSp2SsCnDq25A',
        bookingUrl: 'https://oidehita.com/shingeki21',
        bookingLabelZh: '日田包車預約',
      },
      {
        time: '13:30',
        titleZh: '午餐：日田炒麵（想夫戀 本店）',
        titleEn: 'Lunch: Hita Yakisoba (Sofuren Flagship)',
        noteZh: '諫山創高中打工聖地！酥脆焦香鐵板炒麵，⚠️ 僅收現金。',
        noteEn: 'Crispy iron-griddle yakisoba where Hajime Isayama worked. ⚠️ CASH ONLY.',
        badge: '⚠️ 僅現金',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/L94j16mHXd8ynRAu6',
      },
      {
        time: '14:30–16:30',
        titleZh: '豆田町老街 ＆ 進擊的日田咖啡店',
        titleEn: 'Mamedamachi Historic Street & Attack on Hita Cafe',
        noteZh: '漫步九州小京都江戶老街 → 站旁「進擊的日田咖啡店」（營業至 18:00，⚠️ 完全無現金店），接著搭 17:15–18:50 巴士返博多！',
        noteEn: 'Edo-period Mamedamachi + Attack on Hita Cafe (⚠️ cashless only, closes 18:00) → 17:15 bus back.',
        badge: '咖啡無現金',
        badgeTone: 'indigo',
        mapsUrl: 'https://maps.app.goo.gl/yjjDCmr5C1f8RGBb9',
      },
      {
        time: '18:55',
        titleZh: '博多車站領隔天「山陽新幹線」實體票',
        titleEn: 'Pick Up Tomorrow’s Sanyo Shinkansen Physical Tickets',
        noteZh: '到博多站「JR 西日本綠色售票機」領取預約好的外國人單程車票（¥1,600，⚠️ 務必攜帶護照！建議來回一次領好免隔天排隊）。',
        noteEn: 'JR West Green Ticket Machine at Hakata Station — ¥1,600 foreigner one-way ticket (⚠️ BRING PASSPORT! Pick up both legs!).',
        badge: '⚠️ 帶護照領票',
        badgeTone: 'amber',
      },
      {
        time: '19:30',
        titleZh: '晚餐：烤牛舌（牛たん焼専門店 橫政 Yokomasa）',
        titleEn: 'Dinner: GyutanYaki Senmonten Yokomasa (Grilled Beef Tongue)',
        noteZh: '大名區人氣厚切烤牛舌（週五營業至 22:00），圓滿結束熱血巨人日！',
        noteEn: 'Thick-cut grilled beef tongue in Daimyo (open Fri till 22:00)!',
        mapsUrl: 'https://maps.app.goo.gl/yHdxxKfXeKfnwH586',
      },
    ],
    optionsZh: [
      '必帶裝備：調查兵團披風、拍照娃娃、L 型資料夾（裝貼紙／明信片）、日圓現金（想夫戀）＋ 信用卡（ANNEX／巨人咖啡）＋ 護照（晚上領山陽新幹線票）。',
    ],
    optionsEn: [
      'Day 2 essentials: Survey Corps cloaks, plushies, clear file folder, JPY cash (Sofuren), card (ANNEX/Cafe), and Passport (Shinkansen pickup).',
    ],
  };

  const day3: SashaDayPlan = {
    dayId: 'day-3',
    dayLabel: 'Day 3',
    dateLabel: '1/30（六）Sat',
    themeZh: '山陽新幹線小倉（資さん／小倉城／八坂神社）→ 渡輪唐戶 → 門司港燒咖哩＆展望室夜景',
    themeEn: 'Shinkansen to Kokura (Sukesan, Castle & Yasaka) → Karato Market → Mojiko Retro, Baked Curry & Night View',
    transitPillZh: '山陽新幹線 16 分（博多↔小倉 ¥1,600 單程，⚠️ JR 九州 Pass 不能搭！）＋ JR 鹿兒島本線 ＋ 關門汽船',
    transitPillEn: 'Sanyo Shinkansen 16m (Hakata↔Kokura, ¥1,600 ticket — NOT JR Kyushu Pass!) + JR + Kanmon Ferry',
    stops: [
      {
        time: '08:10–08:26',
        titleZh: '博多站 → 小倉站（山陽新幹線 16 分）→ 08:30 早餐：資さんうどん 魚町店',
        titleEn: 'Shinkansen to Kokura (16m) → 08:30 Breakfast: Sukesan Udon Uomachi',
        noteZh: '北九州靈魂 24H 烏龍麵！必點「肉牛蒡天烏龍麵」＆「牡丹餅」。',
        noteEn: 'Kitakyushu 24H soul food: crispy burdock tempura beef udon & botamochi.',
        mapsUrl: 'https://maps.app.goo.gl/pRT2oKcudZ5aZtAj9',
      },
      {
        time: '09:15–10:30',
        titleZh: '小倉城 ＆ 八坂神社 → 10:45 搭 JR 鹿兒島本線至門司港',
        titleEn: 'Kokura Castle & Yasaka Shrine → 10:45 JR to Mojiko',
        noteZh: '兩點緊鄰免繞路；11:00 抵門司港站後步行至碼頭搭 11:15「關門汽船」（5 分鐘直達唐戶碼頭，每 20 分一班）。',
        noteEn: 'Adjacent landmarks → 15m JR to Mojiko → 11:15 Kanmon Kisen Ferry (5m, every 20m) to Karato.',
        mapsUrl: 'https://maps.app.goo.gl/HUS5e8yuerGmP5fW6',
      },
      {
        time: '11:30',
        titleZh: '午餐：唐戶市場（活跳跳馬關街）＆ 1F「市場食堂 まぐろとかめ」',
        titleEn: 'Lunch: Karato Market (Saturday Sushi) & 1F Maguro to Kame',
        noteZh: '週六限定握壽司市集＋必吃 1F「まぐろとかめ」鮪魚三昧丼（⚠️ 營業至 14:00，記得備現金！）。',
        noteEn: 'Saturday sushi market + 1F Tuna Trio Donburi (⚠️ closes 14:00, bring JPY cash!).',
        badge: '14:00 截止',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/KqtBgfygmKGxbdVM7',
      },
      {
        time: '12:50',
        titleZh: '赤間神宮 ＆ 日清講和紀念館',
        titleEn: 'Akama Shrine & Sino-Japanese Peace Treaty Memorial Hall',
        noteZh: '紅白龍宮水天門＋免費參觀 1895 馬關條約歷史現場。',
        noteEn: 'Crimson seaside water gate + free 1895 Treaty of Shimonoseki historical hall.',
        mapsUrl: 'https://maps.app.goo.gl/Bodb2wMFkH2m2qBs6',
      },
      ...(isRain
        ? [
            {
              time: '13:55',
              titleZh: '搭「關門汽船」5 分直達返回門司港（雨天免走隧道！）',
              titleEn: 'Kanmon Kisen Ferry Back to Mojiko (5m — Rain-Friendly)',
              noteZh: '雨天或想省腳力直接搭船 5 分回門司港，把時間留給室內館與咖啡廳！',
              noteEn: 'Skip the 780m walk in rain; take the 5m ferry straight back to Mojiko Pier.',
              badge: '雨天省力',
              badgeTone: 'indigo' as const,
              mapsUrl: 'https://maps.app.goo.gl/zDfpZisybafJcicB6',
            },
          ]
        : [
            {
              time: '13:50',
              titleZh: '關門隧道人行步道（免費 780m 跨海走回門司港！）',
              titleEn: 'Walk FREE 780m Kanmon Undersea Pedestrian Tunnel → Mojiko',
              noteZh: '雙腳從本州山口縣走到九州福岡縣，海底縣界線必拍！出和布刈側搭潮風號／公車 5 分直進懷舊區。',
              noteEn: 'Walk beneath the sea from Honshu back to Kyushu, then hop bus/train 5m into Mojiko Retro.',
              badge: '海陸環線',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/SVqDDUBxP375stfG6',
            },
          ]),
      {
        time: '14:45–17:15',
        titleZh: isZeroConflict
          ? '🚀 優先逛九州鐵道紀念館（⚠️ 16:30 截止）→ 15:00/16:00 藍翼吊橋 → 懷舊洋館群＆香蕉人'
          : '門司港懷舊區 ＋ 藍翼吊橋開門秀 ＋ 鐵道館／海峽館 ＋ 香蕉人橫町',
        titleEn: isZeroConflict
          ? '🚀 Railway Museum FIRST (Last entry 16:30) → 15:00/16:00 Blue Wing Drawbridge → Retro Buildings'
          : 'Mojiko Retro District + Blue Wing Drawbridge + Museums + Bananaman',
        noteZh: '舊門司三井俱樂部／舊大阪商船／舊門司稅關 → 藍翼吊橋（15:00、16:00 開橋每次 20 分）→ 九州鐵道紀念館（⚠️ 最後入館 16:30！）＆關門海峽博物館 → 香蕉人對面橫町商店街。',
        noteEn: 'Prioritize Railway Museum (⚠️ last entry 16:30!) + 15:00/16:00 drawbridge + historic brick landmarks & Bananaman.',
        badge: isZeroConflict ? '鐵道館優先' : '15:00 開橋',
        badgeTone: 'indigo',
        mapsUrl: 'https://maps.app.goo.gl/79rtTeDgRjW1uLPL7',
      },
      {
        time: '17:30',
        titleZh: '晚餐：門司港燒咖哩（BEAR FRUITS / Princess Phi Phi / 伽哩本舖）',
        titleEn: 'Dinner: Mojiko Baked Curry (3 Saved Picks)',
        noteZh: '三家都在站旁任選：BEAR FRUITS 本店（可刷卡）／Princess Phi Phi／伽哩本舖 RETRO 店。',
        noteEn: 'Pick among BEAR FRUITS Main (card OK), Princess Phi Phi, or Curry Honpo Retro.',
        mapsUrl: 'https://maps.app.goo.gl/CK5qnQmxuQCeNeBM9',
      },
      {
        time: '19:00',
        titleZh: '門司港懷舊展望室（夕陽＋夜景）→ 20:00–21:00 回小倉轉新幹線返博多',
        titleEn: 'Mojiko Retro Observation Room 31F → 20:00 JR + Shinkansen Back to Hakata',
        noteZh: '31F 高空看關門海峽夜景 → 門司港搭 JR 15 分回小倉 → 轉乘山陽新幹線 15 分返博多！',
        noteEn: '31F strait night view → JR 15m to Kokura → Sanyo Shinkansen 15m back to Hakata.',
        mapsUrl: 'https://maps.app.goo.gl/DuEFCE27NBKiZTUZ9',
      },
    ],
    optionsZh: [
      '回程提醒：小倉→博多段搭山陽新幹線僅 15 分，若是買外國人單程 ¥1,600 車票記得連回程一起準備好（或搭 JR 音速號 Sonic 45 分回博多）。',
    ],
    optionsEn: [
      'Return tip: Kokura → Hakata Shinkansen takes 15m (buy return ¥1,600 ticket too, or ride JR Sonic 45m).',
    ],
  };

  const day4: SashaDayPlan = {
    dayId: 'day-4',
    dayLabel: 'Day 4',
    dateLabel: '1/31（日）Sun',
    themeZh: isRain
      ? '福岡雨天室內全制霸：天神地下街／PARCO／動漫 → 川端有頂棚＆運河城 → 椒房庵＆博多地下街'
      : '福岡市區西→東全制霸：福岡城／大濠＆西公園今屋漢堡 → 天神動漫 → 博多舊市街＆運河城 → 椒房庵',
    themeEn: isRain
      ? 'Rain-Friendly Fukuoka City: Tenjin Underground/PARCO → Covered Kawabata & Canal City → Shobouan'
      : 'Fukuoka City West→East: Ohori/Nishi Park & Imaya → Tenjin Anime → Hakata Old Town/Canal City → Shobouan',
    transitPillZh: '福岡地下鐵空港線＋七隈線（西→東一直線零折返！刷信用卡感應／IC 卡）',
    transitPillEn: 'Fukuoka Subway Kuko & Nanakuma Lines (Straight West→East, zero zigzag!)',
    stops: [
      ...(isZeroConflict
        ? [
            {
              time: '09:45',
              titleZh: '🚀【西→東下坡一直線】西公園（光雲神社＆中司孫太郎稻荷神社）',
              titleEn: '🚀 West→East Downhill: Nishi Park (Terumo & Neon Cyber Inari Shrines)',
              noteZh: '✅ Sabataro（Google Maps／Tabelog 目前標示週日休，舊文章寫週二休）已移至雙保險有開的 Day 7 週三 07:30！直接搭車到最西邊西公園，一路往東下坡走零折返（比原表省 1.5km＋免爬回頭坡！）。',
              noteEn: '✅ Sabataro moved to guaranteed-open Day 7 Wed 07:30! Start west at Nishi Park and walk downhill east — saves 1.5km & skips uphill backtracking!',
              badge: '🚀 省 1.5km 下坡',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/ngfY8NM7cQe1cje39',
            },
            {
              time: '11:00',
              titleZh: '🚀 午餐：今屋漢堡（西公園本店）開門第一輪搶先吃！',
              titleEn: '🚀 Early Lunch: Imaya Hamburger Nishi Park (Right at 11:00 Opening!)',
              noteZh: '11:00 開門立刻吃避開正午大排隊。⚠️ 官網標示西公園本店為「不定休（宇宙人の気まぐれ）」，出發前務必看官方 IG！若遇公休或排太長可改去六本松分店（週二休）或 ShinShin 拉麵！',
              noteEn: 'Eat right at 11:00 opening to beat the noon queue. ⚠️ Official site lists irregular closures — check IG that morning (backup: Ropponmatsu branch or ShinShin).',
              badge: '⚠️ 本店不定休',
              badgeTone: 'amber' as const,
              mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
            },
            {
              time: '12:15',
              titleZh: '大濠公園 → 福岡縣護國神社 → 福岡城遺跡（下坡散步往天神！）',
              titleEn: 'Ohori Park → Gokoku Shrine → Fukuoka Castle Ruins (Downhill East)',
              noteZh: '吃飽順路向東走大濠湖畔、護國神社大鳥居與天守台，自然銜接天神零回頭路！',
              noteEn: 'Post-lunch downhill stroll east through Ohori, Gokoku Shrine & Castle Ruins straight toward Tenjin!',
              mapsUrl: 'https://maps.app.goo.gl/jHR8Xs9HSRNbvrTA8',
            },
            {
              time: '13:45',
              titleZh: '逛街：天神地下街 ＆ Fukuoka PARCO ＆ Animate（天神 ANNEX）＆ Mandarake',
              titleEn: 'Shopping: Tenjin Underground Mall, PARCO, Animate ANNEX & Mandarake',
              noteZh: '天神動漫逛街一條龍，亦可順逛大丸 1F Buly 香氛！',
              noteEn: 'Tenjin Underground Mall, PARCO, Animate ANNEX & Mandarake (+ optional Buly Daimaru 1F).',
              mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
            },
            {
              time: '15:20',
              titleZh: '🚀 博多舊市街（先衝東長寺 ⚠️ 16:45 關！）→ 櫛田神社 → 川端 → 運河城',
              titleEn: '🚀 Hakata Old Town (Tochoji before 16:45!) → Kushida → Kawabata → Canal City',
              noteZh: '從天神搭地鐵 2 站到祇園，優先看東長寺 2F 木造大佛（¥50，16:45 關！）→ 櫛田神社 → 有頂棚川端商店街 → 直通運河城 Zone8 看兵長複製像！',
              noteEn: '2 subway stops east to Gion: Tochoji first before 16:45 close → Kushida → Kawabata Arcade → Canal City Zone8!',
              badge: '東長寺 16:45 關',
              badgeTone: 'amber' as const,
              mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
            },
          ]
        : isRain
          ? [
              {
                time: '10:30',
                titleZh: '博多舊市街（東長寺／櫛田神社）→ 全有頂棚「川端通商店街」',
                titleEn: 'Hakata Old Town (Tochoji & Kushida) → Rain-Proof Kawabata Arcade',
                noteZh: '⚠️ Sabataro（Google／Tabelog 標示週日休）移至 Day 7 週三！雨天早上從祇園出站逛東長寺大佛（¥50）＆櫛田神社，接著全程走 400m 有頂川端商店街免淋雨！',
                noteEn: '⚠️ Sabataro moved to Day 7 Wed! Rainy start: Tochoji Buddha → Kushida → 400m covered Kawabata Arcade.',
                badge: '有頂棚免淋雨',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
              },
              {
                time: '12:00',
                titleZh: '博多運河城（午餐 ShinShin 拉麵 ＋ 東館 Zone8 兵長像＆萬代）',
                titleEn: 'Canal City Hakata (ShinShin Lunch + East Bldg Zone8 Levi Statue)',
                noteZh: '全室內吹暖氣吃拉麵、看噴泉水舞、逛 Zone8 兵長複製像與 Alpen（95 折券）！',
                noteEn: '100% indoor: ShinShin lunch, fountain show, Zone8 Captain Levi statue & Alpen.',
                mapsUrl: 'https://maps.app.goo.gl/DoPk5uQu8hbWKZMJ8',
              },
              {
                time: '14:30',
                titleZh: '天神地下街 ＋ Fukuoka PARCO ＋ Animate（天神 ANNEX）＋ Mandarake',
                titleEn: 'Tenjin Underground Mall + PARCO + Animate ANNEX + Mandarake',
                noteZh: '地鐵直達天神地下街免撐傘，順逛大丸 1F Buly、PARCO 8F Animate 與大名 Mandarake！',
                noteEn: 'Underground mall straight into PARCO, Animate ANNEX, Buly Daimaru & Mandarake.',
                mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
              },
            ]
          : [
              {
                time: '08:30',
                titleZh: '早餐：Sabataro（鯖太郎）⚠️ Google／Tabelog 標示週日公休！',
                titleEn: 'Breakfast: Sabataro ⚠️ Listed CLOSED Sundays on Google/Tabelog!',
                noteZh: '⚠️ 實查 Google Maps ＆ Tabelog 目前標示每週日公休（早年舊文章寫週二休，實際以 TableCheck 開放日曆為準）！強烈建議改約雙保險有開的 Day 7（2/3 週三）07:30 場次！',
                noteEn: '⚠️ Google Maps & Tabelog currently list Sundays closed (older blogs say Tue—check TableCheck!). Switch to Route-Optimized plan to book guaranteed-open Day 7 Wed 07:30.',
                badge: '⚠️ 週日恐休！',
                badgeTone: 'rose' as const,
                mapsUrl: 'https://maps.app.goo.gl/mLPyAhJnvfgUrZBD8',
                bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
                bookingLabelZh: 'TableCheck 確認',
              },
              {
                time: '09:45',
                titleZh: '福岡城遺跡 ＆ 福岡縣護國神社 ＆ 大濠公園',
                titleEn: 'Fukuoka Castle Ruins, Gokoku Shrine & Ohori Park',
                noteZh: '原表順序（會先在東側再折返西公園爬坡；想省 1.5km 步行請切「行程優化省路程版」）。',
                noteEn: 'Original sheet order (backtracks east→west→east; switch to Route-Optimized to save 1.5km).',
                mapsUrl: 'https://maps.app.goo.gl/jHR8Xs9HSRNbvrTA8',
              },
              {
                time: '11:45',
                titleZh: '西公園（光雲神社＆中司孫太郎稻荷神社）＋ 午餐：今屋漢堡（西公園本店）',
                titleEn: 'Nishi Park (Terumo & Neon Inari Shrines) + Lunch: Imaya Hamburger',
                noteZh: '參拜光雲神社＆霓虹賽博神社，吃今屋漢堡（⚠️ 官網標示西公園本店為不定休，出發前看官方 IG；備案：六本松店或 ShinShin 拉麵）。',
                noteEn: 'Terumo Shrine & neon cyber Inari Shrine + Imaya Hamburger (⚠️ irregular closures per official site — check IG; backup: Ropponmatsu or ShinShin).',
                badge: '⚠️ 本店不定休',
                badgeTone: 'amber' as const,
                mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
              },
              {
                time: '13:30',
                titleZh: '逛街：天神地下街 ＆ Fukuoka PARCO ＆ Animate（天神 ANNEX）＆ Mandarake',
                titleEn: 'Shopping: Tenjin Underground Mall, PARCO, Animate ANNEX & Mandarake',
                noteZh: '從西公園往東進天神動漫逛街一條龍，也可順逛大丸 1F Buly 香氛！',
                noteEn: 'Head east into Tenjin for Underground Mall, PARCO, Animate ANNEX & Mandarake (+ optional Buly).',
                mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
              },
              {
                time: '15:20',
                titleZh: '博多舊市街區（東長寺・櫛田神社・川端商店街）→ 博多運河城',
                titleEn: 'Hakata Old Town (Tochoji, Kushida, Kawabata Arcade) → Canal City',
                noteZh: '⚠️ 東長寺 16:45 關門請優先走！看完 2F 木造大佛（¥50）→ 櫛田神社 → 川端有頂棚商店街 → 直通運河城看兵長複製像！',
                noteEn: '⚠️ Hit Tochoji before 16:45 close! Then Kushida Shrine → Kawabata Arcade → Canal City.',
                badge: '東長寺 16:45 關',
                badgeTone: 'amber' as const,
                mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
              },
            ]),
      {
        time: '18:00',
        titleZh: '晚餐：博多 椒房庵（AMU Plaza 9F 明太子料理）',
        titleEn: 'Dinner: Hakata Shobouan (AMU Plaza 9F Mentaiko Cuisine)',
        noteZh: '久原本家茅乃舍旗艦明太子飯（17:00–22:00 L.O. 21:00，週日有開），務必事先預約！',
        noteEn: 'Kayanoya flagship mentaiko hagama pot rice inside Hakata AMU Plaza 9F (reserve ahead!).',
        badge: '務必預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/m1yRoEUngLQZgZfi7',
        bookingUrl: 'https://www.kayanoya.com/shop/gohanya-syoubouan/',
        bookingLabelZh: '椒房庵資訊',
      },
      {
        time: '19:30',
        titleZh: '博多車站地下街 ＆ PRESS BUTTER SAND（福岡限定甘王草莓）',
        titleEn: 'Hakata Station Underground Mall & PRESS BUTTER SAND (Amaou Strawberry)',
        noteZh: 'PRESS BUTTER SAND 開到 21:00，吃完椒房庵下樓順手掃貨甘王草莓焦糖餅乾！',
        noteEn: 'Open till 21:00 right downstairs — grab Kyushu-exclusive Amaou Strawberry boxes!',
        mapsUrl: 'https://maps.app.goo.gl/qjGFFnAhiei4PNRx9',
      },
    ],
    optionsZh: [
      'ShinShin 拉麵：若今屋漢堡排隊太長或遇雨，可直接改吃天神／博多 ShinShin 拉麵。',
      '體力調節：Day 4 站點多，若想放慢節奏，博多舊市街可只挑東長寺＋櫛田神社，運河城快速打卡 Zone8 後 18:00 準時赴椒房庵晚餐。',
    ],
    optionsEn: [
      'ShinShin Ramen works great as lunch backup if Imaya has a long queue.',
      'Pacing tip: prioritize Tochoji before 16:45, then head straight to Hakata Station for 18:00 Shobouan.',
    ],
  };

  const day5: SashaDayPlan = {
    dayId: 'day-5',
    dayLabel: 'Day 5',
    dateLabel: '2/1（一）Mon',
    themeZh: '由布院一日遊（特急由布去／由布院之森 6 號回）→ 晚餐：前田屋牛腸鍋',
    themeEn: 'Yufuin Day Trip (Yufu No.1 Out / Yufuin no Mori No.6 Back) → Maedaya Motsunabe',
    transitPillZh: '去：特急由布 1 號 07:45–10:04｜回：由布院之森 6 號 17:11–19:27（⏰ 1/1 09:00 搶票！）',
    transitPillEn: 'Out: Yufu No.1 (07:45–10:04) | Back: Yufuin no Mori No.6 (17:11–19:27 · Book Jan 1 09:00 TST!)',
    stops: [
      {
        time: '07:45–10:04',
        titleZh: '博多 → 由布院（特急由布號，2hr19）',
        titleEn: 'Hakata → Yufuin (Limited Express Yufu No.1)',
        noteZh: '提前預約指定席；一早出發 10:04 就到由布院，完全避開由布院之森 1 號人潮！',
        noteEn: 'Reserve seats ahead; arriving at 10:04 beats the Yufuin no Mori No.1 midday crowds!',
        badge: '1/1 09:00 搶票',
        badgeTone: 'rose',
        bookingUrl: 'https://kyushurailpass.jrkyushu.co.jp/reserve/',
        bookingLabelZh: 'JR 搶票入口',
      },
      {
        time: '10:15',
        titleZh: isZeroConflict
          ? '遠眺由布岳 → 立刻衝「由布釜飯 心」抽第一輪號碼牌！（辻馬車冬季運休）'
          : '觀光馬車（辻馬車）＆ 遠眺由布岳 ⚠️ 1/1–3/1 冬季運休！',
        titleEn: isZeroConflict
          ? 'Mt. Yufu Views → Pull 1st-Seating Ticket at Yufu Mabushi Shin (Carriage Winter Break)'
          : 'Tsuji Basha Horse Carriage & Mt. Yufu ⚠️ Winter Closure Jan 1–Mar 1!',
        noteZh: '⚠️ 實查由布院觀光協會公告：觀光辻馬車每年 1/1～3/1 為冬季運休期（3/1 才復駛）！10:15 剛好出站拍由布岳，順手先抽「由布釜飯 心」號碼牌搶 10:30/11:00 頭香＋買 B-speak！',
        noteEn: '⚠️ Tsuji Basha horse carriage suspends Jan 1–Mar 1 annually! Use 10:15 to snap Mt. Yufu & pull a first-seating ticket at Yufu Mabushi Shin!',
        badge: '⚠️ 馬車冬季運休',
        badgeTone: 'amber',
      },
      {
        time: '11:00–12:30',
        titleZh: '午餐：由布釜飯「心」（駅前支店）或 NaGoMi 土雞飯',
        titleEn: 'Lunch: Yufu Mabushi "Shin" Ekimae OR NaGoMi Chicken Rice',
        noteZh: '週一兩家都有開！現烤大分豐後牛／鰻魚／地雞釜飯三吃（⚠️ 備日圓現金）。',
        noteEn: 'Both open Mon! Bungo beef, eel & local chicken claypot rice (⚠️ bring JPY cash).',
        mapsUrl: 'https://maps.app.goo.gl/7MGD4p9sW5SZRpau9',
      },
      {
        time: '12:30–15:15',
        titleZh: '湯之坪街道 ＆ 湯布院花卉村（10 大名店一路吃逛！）',
        titleEn: 'Yunotsubo Street & Floral Village (10-Spot Food & Ghibli Trail)',
        noteZh: 'B-speak 生乳捲 → Carandonel 可麗露（週一開！）→ Milch 半熟起司蛋糕布丁 → 金賞可樂餅 → 鞠智銅鑼燒 → 咖哩麵包 → 香菇廚房 → 柚子胡椒炸雞 → 5toku 抹茶 → 吉卜力橡子共和國！',
        noteEn: 'B-speak → Carandonel → Milch → Kinsho Croquette → CUCUCHI → Curry Bread → Shiitake Kitchen → Karaage → 5toku Matcha → Ghibli!',
        mapsUrl: 'https://maps.app.goo.gl/Yo273t6ZMWW8jQvR9',
      },
      {
        time: '15:15',
        titleZh: 'COMICO ART MUSEUM YUFUIN → 金鱗湖 ＆ 湯布院昭和館',
        titleEn: 'COMICO ART MUSEUM YUFUIN → Lake Kinrin & Showa-kan',
        noteZh: '隈研吾建築＋奈良美智＆草間彌生（隔週三休→週一開，⚠️ 最終入場 16:00！先逛館再繞金鱗湖最穩，自備耳機聽免費語音導覽）。',
        noteEn: 'Kengo Kuma architecture, Nara & Kusama (⚠️ Last entry 16:00! Visit museum first, then Lake Kinrin & Showa-kan).',
        badge: '16:00 最後入場',
        badgeTone: 'indigo',
        mapsUrl: 'https://maps.app.goo.gl/5FCisREC2vivV5Ha7',
        bookingUrl: 'https://reserva.be/comicoartmuseumyufuin',
        bookingLabelZh: 'COMICO 預約',
      },
      {
        time: '17:11–19:27',
        titleZh: '由布院 → 博多（由布院之森 6 號）',
        titleEn: 'Yufuin → Hakata (Yufuin no Mori No.6)',
        noteZh: '16:50 回到車站搭人氣綠色觀光列車返博多！⏰ 2/1 乘車 → 1/1（五）09:00 台灣時間準時開搶！',
        noteEn: 'Scenic green resort train back to Hakata! ⏰ Opens Jan 1 (Fri) 09:00 Taiwan time!',
        badge: '全車指定席',
        badgeTone: 'emerald',
      },
      {
        time: '20:00',
        titleZh: '晚餐：前田屋牛腸鍋 總本店（離飯店走 8 分！）',
        titleEn: 'Dinner: Hakata Motsunabe Maedaya Sohonten (8m walk from hotel)',
        noteZh: '19:27 抵博多後從筑紫口步行 6 分直達！4.7★ 味噌牛腸鍋（無公休、開至 24:00），吃完走 8 分直接回 FFFFFF HOTEL！',
        noteEn: '6m walk from Chikushi Exit after train arrives! Open daily till 24:00; 8m walk back to FFFFFF HOTEL.',
        badge: '務必預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/cdH7nsrmsiLyRrnv8',
        bookingUrl: 'https://maedayasouhonten.owst.jp/',
        bookingLabelZh: '前田屋預約',
      },
    ],
    optionsZh: [
      '搶票關鍵日變更注意：因為由布院從 2/2 改到 2/1（一），由布院之森 6 號＆特急由布 1 號的開搶日提前到 **2027/1/1（五）09:00 台灣時間**！',
    ],
    optionsEn: [
      'Updated booking date alert: since Yufuin is on Feb 1 (Mon), JR Kyushu tickets open Jan 1 (Fri) at 09:00 Taiwan time!',
    ],
  };

  const day6: SashaDayPlan = {
    dayId: 'day-6',
    dayLabel: 'Day 6',
    dateLabel: '2/2（二）Tue',
    themeZh: isRain
      ? '柳川暖桌船＋沖端本吉屋 → 太宰府天滿宮＆表參道 4 大點心＆一蘭 → 中洲／天神屋台'
      : '柳川暖桌船＋沖端鰻魚飯 → 太宰府（天滿宮・光明禪寺・點心・竈門神社・一蘭）→ 屋台',
    themeEn: isRain
      ? 'Yanagawa Kotatsu Boat + Motoyoshiya → Dazaifu Tenmangu, 4 Snacks & Ichiran → Yatai'
      : 'Yanagawa Kotatsu Boat + Unagi → Dazaifu (Tenmangu, Komyozen-ji, Snacks, Kamado & Ichiran) → Yatai',
    transitPillZh: '西鐵福岡（天神）站窗口買「太宰府・柳川觀光套票」→ 柳川 → 二日市 → 太宰府 → 市區',
    transitPillEn: 'Nishitetsu Tenjin Counter: Buy Dazaifu & Yanagawa Sightseeing Ticket → Yanagawa → Dazaifu → City',
    stops: [
      {
        time: '07:40–09:20',
        titleZh: '博多 → 西鐵天神站買套票 → 西鐵柳川站',
        titleEn: 'Hakata → Nishitetsu Tenjin (Buy Pass) → Nishitetsu Yanagawa',
        noteZh: '在西鐵福岡（天神）站售票窗口購買「太宰府・柳川觀光套票」（含來回電車＋柳川遊船票）。',
        noteEn: 'Buy the Dazaifu & Yanagawa Sightseeing Ticket at Nishitetsu Fukuoka (Tenjin) counter.',
      },
      {
        time: '09:30–10:50',
        titleZh: '柳川遊船（冬季限定暖桌船）',
        titleEn: 'Yanagawa Winter Heated Kotatsu Canal Boat',
        noteZh: '雙腳放進暖桌聽船夫唱民謠，一路緩緩滑進沖端下船處！',
        noteEn: 'Cozy heated kotatsu canal cruise straight to Okinohata Pier.',
      },
      {
        time: '11:00',
        titleZh: '午餐：元祖本吉屋 沖端店（11:00–15:00 ⚠️ 僅現金；隔壁若松屋 2/2 恐休）',
        titleEn: 'Lunch: Ganso Motoyoshiya Okinohata (11:00–15:00 ⚠️ Cash Only; Wakamatsuya likely closed 1st Tue!)',
        noteZh: '下船走 1 分剛好 11:00 開門吃百年蒸籠鰻魚飯！本吉屋沖端店官網 11:00–15:00（L.O. 14:30，週一休→週二開，⚠️ 僅收現金）。⚠️ 實查隔壁「若松屋」官網定休每週三＋第 1、3 週二（Google Maps 漏標週二！），2/2 為第 1 個週二高機率公休，出發前請看 wakamatuya.com 月曆並以本吉屋為主！',
        noteEn: 'Right at 11:00 opening (official 11:00–15:00 LO 14:30, closed Mon → OPEN Tue, ⚠️ CASH ONLY). Official wakamatuya.com lists 1st/3rd Tuesdays closed (Google Maps omits Tuesdays!).',
        badge: '⚠️ 僅現金／若松屋恐休',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/iiVZ5gfTHnJr5udY8',
      },
      {
        time: '14:00',
        titleZh: '太宰府天滿宮 ＆ 光明禪寺 ＋ 表參道 4 大點心',
        titleEn: 'Dazaifu Tenmangu & Komyozen-ji + 4 Omotesando Snacks',
        noteZh: '13:00–14:00 西鐵柳川→二日市→太宰府！參拜天滿宮＆光明禪寺（枯山水庭園禁拍）＋ 梅枝餅、天山草莓大福（⚠️ 17:00 關先買！）、YAMAYA BASE 明太子法國麵包、福太郎明太子仙貝！',
        noteEn: '13:00–14:00 Nishitetsu transfer → Tenmangu, Komyozen-ji (no garden photos) + Umegae-mochi, Tenzan Amaou Daifuku (closes 17:00!), YAMAYA BASE & Fukutaro!',
        badge: '天山 17:00 關',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/PquVei6hJeU3DHD1A',
      },
      ...(isRain
        ? []
        : [
            {
              time: '16:00',
              titleZh: '寶滿宮 竈門神社（鬼滅聖地＆絕美玻璃御守所）',
              titleEn: 'Homangu Kamado Shrine',
              noteZh: '營業至 18:00；太宰府站前搭 ¥100 社區巴士（10 分）或 3 人共乘計程車 5 分（每人約 ¥300 最省時！）。',
              noteEn: 'Open till 18:00; ¥100 bus (10m) or 3-pax taxi (5m, ~¥300/pax) from Dazaifu Station.',
              badge: '計程車 5 分',
              badgeTone: 'indigo' as const,
              mapsUrl: 'https://maps.app.goo.gl/DMQdoDJt76P5djod7',
            },
          ]),
      {
        time: '17:00',
        titleZh: '太宰府一蘭拉麵（五角形合格碗）→ 18:00–19:00 搭西鐵回博多／天神',
        titleEn: 'Ichiran Dazaifu Sando (Pentagonal Gokaku Bowl) → 18:00 Return to City',
        noteZh: '就在太宰府站前（營業至 19:00），吃碗限定五角合格拉麵暖身後搭車回市區！',
        noteEn: 'Right outside Dazaifu Station (open till 19:00) before the 18:00 Nishitetsu ride back.',
        mapsUrl: 'https://maps.app.goo.gl/VEbPWxiEuTuo5pm28',
      },
      {
        time: '19:00',
        titleZh: '晚餐：中洲屋台、天神屋台',
        titleEn: 'Dinner: Nakasu Yatai & Tenjin Yatai',
        noteZh: '吹著河風吃博多屋台烤串、關東煮、炒拉麵（⚠️ 務必準備日圓現金！）。',
        noteEn: 'Iconic Fukuoka street stalls (yakitori, oden, ramen — ⚠️ bring JPY cash!).',
        badge: '⚠️ 備現金',
        badgeTone: 'amber',
      },
    ],
    optionsZh: [
      '若松屋出發前確認：可出發前上 wakamatuya.com 看 2027 年 2 月行事曆，但 2/2 預期照例公休，直接衝「元祖本吉屋 沖端店」最保險！',
    ],
    optionsEn: [
      'Wakamatsuya check: confirm Feb 2027 calendar on wakamatuya.com, otherwise go straight to Motoyoshiya Okinohata with cash!',
    ],
  };

  const day7: SashaDayPlan = {
    dayId: 'day-7',
    dayLabel: 'Day 7',
    dateLabel: '2/3（三）Wed',
    themeZh: isZeroConflict
      ? '✨ 07:30 補吃 Sabataro → 退房寄行李 → 住吉神社 → Full Full → 海木 → 武藏和牛 → Lopia → 機場'
      : '退房寄行李 → 住吉神社 → Full Full → 海木豆皮壽司 → 武藏黑毛和牛 → 博多 AMU/阪急＋Lopia → 機場',
    themeEn: isZeroConflict
      ? '✨ 07:30 Sabataro Catch-Up → Check-Out → Sumiyoshi → Full Full → Kaiboku → Musashi → Lopia → Airport'
      : 'Check-Out → Sumiyoshi → Full Full → Kaiboku → Musashi Wagyu → AMU/Hankyu & Lopia → Airport',
    transitPillZh: '退房 10:00 → 博多站筑紫口置物櫃／2F 左手邊人工寄放（¥1,000/件至 20:00）→ 17:00 往機場',
    transitPillEn: '10:00 Check-Out → Chikushi Lockers / 2F Manned Storage (¥1,000/pc till 20:00) → 17:00 Airport',
    stops: [
      ...(isZeroConflict
        ? [
            {
              time: '07:30',
              titleZh: '✨ 補位早餐：Sabataro（鯖太郎・週三雙保險有開！）',
              titleEn: '✨ Catch-Up Breakfast: Sabataro (Guaranteed OPEN Wed!)',
              noteZh: '避開 Day 4 週日公休爭議！不論現行（週日休）或舊資料（週二休），週三皆正常營業！預約 07:30 場次（60 分鐘）08:30 吃完搭車剛好接 09:00 退房寄行李＆住吉神社！',
              noteEn: 'Avoids Sunday-closed conflict! 07:30 slot finishes 08:30, right in time for check-out & Sumiyoshi Shrine!',
              badge: 'TableCheck 預約',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/mLPyAhJnvfgUrZBD8',
              bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
              bookingLabelZh: 'Sabataro 預約',
            },
          ]
        : []),
      {
        time: '09:00',
        titleZh: '退房寄行李 ＆ 參拜「住吉神社」',
        titleEn: 'Check-Out, Luggage Drop & Sumiyoshi Shrine',
        noteZh: 'FFFFFF HOTEL 10:00 前退房；行李放博多站筑紫口置物櫃（滿櫃上筑紫口樓梯 2F 左手邊人工寄放，¥1,000/件不看體積至 20:00！），順遊住吉神社。',
        noteEn: 'Check out before 10:00; drop bags at Chikushi lockers or 2F top-of-stairs LEFT manned cloakroom (¥1,000/pc till 20:00).',
        badge: '筑紫口 2F 寄行李',
        badgeTone: 'indigo',
        mapsUrl: 'https://maps.app.goo.gl/SaTtVKoJKyNZeDMY9',
      },
      {
        time: '10:00',
        titleZh: 'The Full Full Hakata（現烤明太子法國麵包）',
        titleEn: 'The Full Full Hakata (Fresh Mentai France)',
        noteZh: '10:00 開門（❌週二休→週三有開！），買完現吃香脆明太子法棍！',
        noteEn: 'Opens 10:00 (closed Tue → OPEN Wed!). Grab fresh crispy Mentai France!',
        mapsUrl: 'https://maps.app.goo.gl/BwnZ8eap2V1u5h9AA',
      },
      {
        time: '11:00',
        titleZh: 'だしいなり 海木（渡邊通爆汁高湯豆皮壽司）',
        titleEn: 'Dashi Inari Kaiboku (Broth-Soaked Inari Sushi)',
        noteZh: '官網 kaiboku.jp 營業 11:00–15:00（當日預約 10:00 起受理、售完即收；❌週日＆假日休→週三有開！），11:00 開門直接取餐免久候！',
        noteEn: 'Official hours 11:00–15:00 (same-day booking from 10:00, closed Sun & holidays → OPEN Wed!). Pick up right at 11:00 opening!',
        mapsUrl: 'https://maps.app.goo.gl/o7zwn4TgWcPzfY829',
      },
      {
        time: '11:45',
        titleZh: '壓軸午餐：武藏黑毛和牛（天神店／博多店）',
        titleEn: 'Finale Lunch: Musashi Kuroge Wagyu (Tenjin or Hakata)',
        noteZh: '11:30 開門（兩店皆週二休→週三有開！），天神店離海木步行僅 6 分且支援官網預約，吃完搭七隈線直返博多血拚最順！',
        noteEn: 'Opens 11:30 (both open Wed!). Tenjin branch is a 6m walk from Kaiboku & takes online booking!',
        badge: '可官網預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/wTJZ78vbfkuHNzNC9',
        bookingUrl: 'https://tenjintanyamusashi.owst.jp/',
        bookingLabelZh: '武藏天神預約',
      },
      {
        time: '13:45–16:30',
        titleZh: '博多車站周邊（AMU Plaza / 阪急）＋ Lopia 超市最後掃貨',
        titleEn: 'Hakata AMU Plaza / Hankyu + Lopia Supermarket Finale Haul',
        noteZh: '博多阪急領外國人 95 折券＋筑紫口 Yodobashi 4F「Lopia 超市」（⚠️ 僅收日圓現金！買零食／草莓／伴手禮超便宜）。',
        noteEn: 'Hakata Hankyu (5% OFF guest coupon) + Yodobashi 4F Lopia Supermarket (⚠️ CASH ONLY!).',
        badge: '⚠️ Lopia 僅現金',
        badgeTone: 'rose',
      },
      {
        time: '17:00 → 19:55 / 20:55',
        titleZh: '前往福岡機場 → 返台（高雄 BR119 19:55／台北 BR101 20:55）',
        titleEn: 'Head to Fukuoka Airport → BR119 (KHH 19:55) & BR101 (TPE 20:55)',
        noteZh: '16:30 領行李、17:00 出發（地鐵→國內線免費接駁巴→國際線 3F，或三人搭計程車 15 分最輕鬆），託運前先辦退稅查驗！',
        noteEn: 'Collect bags 16:30 → depart 17:00 (subway+shuttle or 15m taxi). Clear Tax-Free before bag drop!',
        badge: '退稅先查驗',
        badgeTone: 'emerald',
      },
    ],
    optionsZh: [
      '⚠️ 最後一天現金提醒：Lopia 超市不收海外信用卡，記得留足日圓現金把最後伴手禮掃光光！',
    ],
    optionsEn: [
      '⚠️ Final-day cash reminder: Lopia Hakata does not accept foreign credit cards — save Yen cash for snacks & strawberries!',
    ],
  };

  return [day1, day2, day3, day4, day5, day6, day7];
}

function buildPlainTextExport(variant: PlanVariantMeta, days: SashaDayPlan[]): string {
  const lines: string[] = [
    `《The Paths to Liberty》福岡・日田 7 天 6 夜 — 莎夏吃吃行程（${variant.nameZh}）`,
    `📅 2027/1/28（四）– 2/3（三）｜🏨 FFFFFF HOTEL（博多站南 2-13-1，入住 16:00–22:00／退房 10:00）`,
    `🗺️ Google Maps 97 地標清單：${GROUP_GOOGLE_MAPS_LIST_URL}`,
    '',
  ];
  for (const d of days) {
    lines.push(`═══ ${d.dayLabel}｜${d.dateLabel}｜${d.themeZh} ═══`);
    lines.push(`🚃 ${d.transitPillZh}`);
    for (const s of d.stops) {
      const badge = s.badge ? ` [${s.badge}]` : '';
      lines.push(`• ${s.time} ${s.titleZh}${badge}`);
      lines.push(`  ↳ ${s.noteZh}`);
    }
    if (d.optionsZh.length > 0) {
      lines.push(`💡 備註／選項：${d.optionsZh.join(' / ')}`);
    }
    lines.push('');
  }
  lines.push('【超精簡核心備忘】');
  lines.push('• 搶票：1/1（五）09:00 台灣時間搶 2/1 由布院之森 6 號＆特急由布 1 號');
  lines.push('• Day 2 晚：帶護照去博多站 JR 西日本售票機領隔天山陽新幹線外國人單程票（¥1,600）');
  lines.push('• 現金店家：想夫戀、唐戶市場、由布釜飯心、元祖本吉屋沖端店、屋台、Lopia 超市');
  lines.push('• Day 7 行李：博多站筑紫口樓梯上 2F 左手邊人工寄放（¥1,000/件至 20:00）');
  lines.push('• 急難就醫：JNTO 24H 中文熱線 050-3816-2787（帶護照＋現金，留正本收據＆診斷書 6 個月內健保核退）');
  return lines.join('\n');
}

interface SashaItineraryViewProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onNavigateToItinerary: (dayId: string) => void;
  onOpenPrintView: () => void;
}

export const SashaItineraryView: React.FC<SashaItineraryViewProps> = ({
  dataset,
  lang,
  onNavigateToItinerary,
  onOpenPrintView,
}) => {
  const [variantId, setVariantId] = useState<PlanVariantId>('ptl-zero-conflict');
  const [copied, setCopied] = useState(false);

  const activeVariant = PLAN_VARIANTS.find((v) => v.id === variantId) ?? PLAN_VARIANTS[0];
  const days = buildSashaDays(variantId);
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  const handleCopyDoc = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextExport(activeVariant, days));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const badgeClasses = (tone: SashaStop['badgeTone']) => {
    switch (tone) {
      case 'rose':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'amber':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'emerald':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'indigo':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Refined Google-Doc-Style Paper Header */}
      <section className="rounded-3xl border border-stone-200 bg-gradient-to-br from-stone-50 via-white to-amber-50/40 p-5 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 border border-amber-300 px-3 py-0.5 text-[11px] font-extrabold text-amber-900 tracking-wide">
              <Utensils className="h-3.5 w-3.5" />
              {t('SASHA EATS · SYNCED WITH PATH TO LIBERTY', '🥔 莎夏吃吃行程 · 同步最新版《Path to Liberty》精簡手冊', lang)}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900">
              {t(
                'Sasha Eats — The Paths to Liberty',
                '《莎夏吃吃行程》福岡・日田 7 天 6 夜精華版',
                lang
              )}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
              {t(
                'Clean Google-Doc reading flow synced 100% with your latest Path to Liberty spreadsheet — plus verified closed-day catches & 3 selectable plan modes!',
                '完整對齊最新版《Path to Liberty》表單（地雞屋大和／橫政／山陽新幹線小倉門司港／大濠西公園＆椒房庵／2/1 由布院＆前田屋／2/2 柳川太宰府＆屋台／2/3 住吉海木武藏 Lopia），像精裝 Google Doc 一樣清爽好讀！',
                lang
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleCopyDoc}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold shadow-xs transition cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied
                ? t('Copied Clean Doc!', '已複製精簡文字！', lang)
                : t('Copy Clean Doc', '一鍵複製文字（貼 LINE/Doc）', lang)}
            </button>
            <button
              onClick={onOpenPrintView}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {t('Print', '列印', lang)}
            </button>
            <a
              href={HEALTH_CHECK_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100 transition"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {t('Health Check Sheet', '行程健檢表 (Sheet)', lang)}
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={HEALTH_CHECK_XLSX_URL}
              download="The_Paths_to_Liberty_行程健檢與優化版.xlsx"
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-900 hover:bg-indigo-100 transition"
            >
              <Download className="h-3.5 w-3.5" />
              {t('Download .xlsx', '下載健檢 Excel', lang)}
            </a>
            <a
              href={GROUP_GOOGLE_MAPS_LIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-900 hover:bg-amber-100 transition"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t('97-Pin Maps', '97 地標地圖', lang)}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Compact Doc-Style Fact Sheet */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl bg-white border border-stone-200/80 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {t('Dates', '日期', lang)}
            </div>
            <div className="font-extrabold text-stone-900 mt-0.5">2027/1/28–2/3（7天）</div>
          </div>
          <div className="rounded-xl bg-white border border-stone-200/80 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {t('Base Hotel', '住宿據點', lang)}
            </div>
            <div className="font-extrabold text-stone-900 mt-0.5 truncate">
              {activeHotel ? 'FFFFFF HOTEL（博多站南）' : 'FFFFFF HOTEL'}
            </div>
          </div>
          <div className="rounded-xl bg-white border border-stone-200/80 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {t('Flights', '航班', lang)}
            </div>
            <div className="font-extrabold text-stone-900 mt-0.5">BR120/102 · BR119/101</div>
          </div>
          <div className="rounded-xl bg-white border border-stone-200/80 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {t('Yufuin Ticket Drop', '由布院搶票日', lang)}
            </div>
            <div className="font-extrabold text-rose-700 mt-0.5">1/1（五）09:00 台灣！</div>
          </div>
        </div>

        {/* Verified Real-World Audit Alert Strip */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs text-rose-950 space-y-1">
          <div className="font-black flex items-center gap-1.5 text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {t(
              'Primary-Source Verified Catches in Your Latest Sheet:',
              '逐店官網雙重核對後的關鍵防雷提醒（已於「行程優化省路程版」解掉！）：',
              lang
            )}
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] sm:text-xs leading-relaxed">
            <li>
              <strong>Day 4（1/31 日）Sabataro 鯖太郎：</strong>Google Maps 與 Tabelog 目前標示<strong>每週日公休</strong>（早年舊文章寫週二休，實際以 TableCheck 開放日為準）→ 改約 <strong>Day 7（2/3 三）07:30</strong> 雙保險必開！另<strong>今屋漢堡西公園本店</strong>官網為<strong>不定休</strong>，出發前先看 IG（備案：六本松店／ShinShin）。
            </li>
            <li>
              <strong>Day 5（2/1 一）由布院 觀光辻馬車：</strong>由布院觀光協會公告每年 <strong>1/1～3/1 冬季運休</strong>（3/1 復駛）→ 10:15 改直接去「由布釜飯 心」抽第一輪號碼牌；另 2/1 乘車之由布院之森搶票日為 <strong>1/1（五）09:00</strong>！
            </li>
            <li>
              <strong>Day 6（2/2 二）柳川 うなぎ若松屋：</strong>官網標示定休週三＋<strong>第 1、3 週二</strong>（⚠️ Google Maps 漏寫週二！2/2 為第 1 個週二恐休，出發前看官網月曆）→ 鎖定隔壁週二有開的 <strong>元祖本吉屋 沖端店（11:00–15:00 ⚠️ 僅現金）</strong>！
            </li>
          </ul>
        </div>

        {/* Interactive 3-Plan Option Switcher */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-stone-800">
              <Sparkles className="h-4 w-4 text-amber-600" />
              {t('Choose Route Mode (Instant Preview):', '切換路線版本（即時預覽差異與彈性選項）：', lang)}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {PLAN_VARIANTS.map((v) => {
              const selected = v.id === variantId;
              return (
                <button
                  key={v.id}
                  onClick={() => setVariantId(v.id)}
                  className={`text-left rounded-2xl border p-3.5 transition cursor-pointer space-y-1.5 ${
                    selected
                      ? 'border-amber-500 bg-amber-50/90 ring-2 ring-amber-400/50 shadow-xs'
                      : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-stone-900">
                      {v.emoji} {t(v.nameEn, v.nameZh, lang)}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-stone-600">
                    {t(v.taglineEn, v.taglineZh, lang)}
                  </p>
                  <div
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold leading-snug ${
                      selected
                        ? 'bg-white/90 text-amber-900 border border-amber-200'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {t(v.diffHighlightEn, v.diffHighlightZh, lang)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean Editorial Day-by-Day Document */}
      <div className="space-y-5">
        {days.map((day) => (
          <article
            key={day.dayId}
            className="rounded-3xl border border-stone-200 bg-white shadow-xs overflow-hidden"
          >
            {/* Day Paper Header */}
            <header className="border-b border-stone-100 bg-stone-50/75 px-5 sm:px-6 py-4 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-0.5 text-xs font-black text-white">
                    <Calendar className="h-3 w-3" />
                    {day.dayLabel}
                  </span>
                  <span className="text-xs font-extrabold text-amber-800">{day.dateLabel}</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-stone-900 leading-snug">
                  {t(day.themeEn, day.themeZh, lang)}
                </h3>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-stone-600">
                  <Train className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                  <span>{t(day.transitPillEn, day.transitPillZh, lang)}</span>
                </div>
              </div>

              <button
                onClick={() => onNavigateToItinerary(day.dayId)}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-stone-700 hover:border-amber-400 hover:text-amber-900 transition cursor-pointer shrink-0"
              >
                {t('Detailed View', '切回詳細版', lang)}
                <ArrowRight className="h-3 w-3" />
              </button>
            </header>

            {/* Streamlined Ordered Stops */}
            <div className="px-5 sm:px-6 py-4 divide-y divide-stone-100">
              {day.stops.map((stop, idx) => (
                <div
                  key={`${day.dayId}-${idx}`}
                  className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
                >
                  {/* Time Column */}
                  <div className="sm:w-28 shrink-0 flex items-center gap-1.5 text-xs font-black text-stone-500 pt-0.5 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>{stop.time}</span>
                  </div>

                  {/* Content Column */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-stone-900">
                        {t(stop.titleEn, stop.titleZh, lang)}
                      </span>
                      {stop.badge && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${badgeClasses(stop.badgeTone)}`}
                        >
                          {stop.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {t(stop.noteEn, stop.noteZh, lang)}
                    </p>
                  </div>

                  {/* Quick Action Links */}
                  {(stop.mapsUrl || stop.bookingUrl) && (
                    <div className="flex flex-wrap sm:flex-col items-end gap-1.5 shrink-0 pt-0.5">
                      {stop.mapsUrl && (
                        <a
                          href={stop.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-bold text-stone-700 hover:bg-stone-900 hover:text-white transition"
                        >
                          <MapPin className="h-3 w-3" />
                          Maps
                        </a>
                      )}
                      {stop.bookingUrl && (
                        <a
                          href={stop.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-amber-900 hover:bg-amber-600 hover:text-white transition"
                        >
                          {stop.bookingLabelZh ?? '預約'}
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Flexible Options Footer */}
            {day.optionsZh.length > 0 && (
              <footer className="border-t border-amber-100 bg-amber-50/45 px-5 sm:px-6 py-3 space-y-1">
                <div className="text-[11px] font-extrabold text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  {t('Notes & Flexible Options', '重點提醒與彈性選項', lang)}
                </div>
                <ul className="space-y-1 pl-5 list-disc text-xs text-stone-700 leading-relaxed">
                  {(lang === 'en' ? day.optionsEn : day.optionsZh).map((opt, idx) => (
                    <li key={idx}>{opt}</li>
                  ))}
                </ul>
              </footer>
            )}
          </article>
        ))}
      </div>

      {/* Compact Essential Pocket Reference Footer */}
      <section className="rounded-3xl border border-stone-200 bg-stone-50 p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-black text-stone-900">
          <AlertCircle className="h-4 w-4 text-amber-700" />
          {t('Essential Pocket Reminders', '只留最重要的 4 條口袋提醒', lang)}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-stone-700">
          <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-1">
            <div className="font-extrabold text-rose-700">🚂 1/1（五）09:00 搶由布院車票</div>
            <p className="leading-relaxed">
              2/1（一）由布院之森 6 號＆特急由布 1 號於 1/1 09:00 開搶；Day 2 晚記得帶護照在博多站 JR 西日本售票機領 Day 3 山陽新幹線單程票（¥1,600）。
            </p>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-1">
            <div className="font-extrabold text-amber-800">💴 必備現金店家清單</div>
            <p className="leading-relaxed">
              想夫戀炒麵、唐戶市場、由布釜飯心、元祖本吉屋沖端店、屋台、<strong>Day 7 Lopia 超市</strong>皆以現金為主（巨人咖啡為完全無現金）。
            </p>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-1">
            <div className="font-extrabold text-indigo-800">🧳 Day 7 博多站人工寄放</div>
            <p className="leading-relaxed">
              退房（10:00）後若筑紫口置物櫃滿了，上筑紫口樓梯到 2F 左手邊人工寄放（¥1,000／件不看體積，寄至 20:00）。
            </p>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-1">
            <div className="font-extrabold text-emerald-800">🏥 24H 中文急難熱線</div>
            <p className="leading-relaxed">
              JNTO 旅客熱線 <strong>050-3816-2787</strong>（24H 中文）。看診帶護照＋現金，留收據正本＆診斷書 6 個月內回台辦健保核退。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
