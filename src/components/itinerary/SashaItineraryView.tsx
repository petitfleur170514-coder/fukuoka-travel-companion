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
  Flame,
  Coffee,
  Shield,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { t } from '../../logic/i18n';
import { GROUP_GOOGLE_MAPS_LIST_URL } from '../../logic/maps';

const HEALTH_CHECK_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/166hM9Ej51j-MNvmrEWK_Ipe2BjR-dqB9Ur42MF_KuEg/edit';
const HEALTH_CHECK_XLSX_URL = `${import.meta.env.BASE_URL}downloads/The_Paths_to_Liberty_行程健檢與優化版.xlsx`;

type PlanVariantId =
  | 'sasha-meat'
  | 'erwin-susume'
  | 'eren-rumbling'
  | 'ptl-official'
  | 'ptl-rain-relaxed';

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
  group: 'aot-tier' | 'utility';
  intensityLevel?: 1 | 2 | 3;
  intensityLabelZh?: string;
  intensityLabelEn?: string;
  stopsPerDayZh?: string;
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
    id: 'sasha-meat',
    group: 'aot-tier',
    intensityLevel: 1,
    intensityLabelZh: '緊湊度 ★☆☆・最悠閒',
    intensityLabelEn: 'Pace ★☆☆ · Ultra Relaxed',
    stopsPerDayZh: '每日 3–4 大核心',
    emoji: '🍖',
    nameZh: '莎夏吃肉肉版',
    nameEn: 'Sasha Meat-Lover Edition',
    taglineZh: '肉、麵包、釜飯、鰻魚與和牛全保留！大幅砍掉趕場與爬坡，每天都留 1.5–2 小時坐下喝咖啡發呆！',
    taglineEn: 'All flagship eats kept! Cuts heavy walking & rushed hops so every meal and coffee break is truly relaxed.',
    bestForZh: '美食為王、想睡飽、絕不鐵腿、每站至少停留 90–120 分鐘',
    bestForEn: 'Food-first travelers who want sleep-ins, cafe breaks, and zero rushing',
    diffHighlightZh: 'Day 3 搭船來回唐戶（免小倉城＆走海底隧道）；Day 4 09:15 &LOCALS＋大濠日本庭園＋今屋（或 ShinShin）＋天神鳴門鯛燒＆Buly＋回飯店躺平；Day 5 湯之坪慢吃免奔金鱗湖；Day 6 免爬竈門山坡；Day 7 睡飽免衝 08:30 早場',
    diffHighlightEn: 'Day 3 ferry round-trip (skip castle & tunnel walk); Day 4 09:15 &LOCALS + Ohori Garden + Imaya + Tenjin/Taiyaki + hotel rest; Day 5 relaxed Yunotsubo; Day 6 flat Dazaifu; Day 7 sleep-in before Full Full → Kaiboku → Musashi',
  },
  {
    id: 'erwin-susume',
    group: 'aot-tier',
    intensityLevel: 2,
    intensityLabelZh: '緊湊度 ★★☆・均衡推薦',
    intensityLabelEn: 'Pace ★★☆ · Balanced Pick',
    stopsPerDayZh: '每日 4–5 精選核心',
    emoji: '⚔️',
    nameZh: '艾爾文速速咩版',
    nameEn: 'Erwin "Susume!" Edition',
    taglineZh: '精準戰術推進！保留全部必吃美食＋最高價值名景（小倉城／大濠日本庭園／COMICO／東長寺／竈門神社），砍掉重複繞路留足喘息！',
    taglineEn: 'Tactical balance: keeps every flagship meal AND top landmarks while trimming low-value detours for breathing room.',
    bestForZh: '想兼顧「經典名景＋必吃名店」又不想每天走到虛脫，每站穩留 60–90 分鐘',
    bestForEn: 'Best all-around balance of iconic sights, flagship meals, and comfortable 60–90 min stops',
    diffHighlightZh: 'Day 3 門司港來回搭 5 分渡輪省 1 小時（保留小倉城＋鐵道館＋吊橋）；Day 4 09:00 &LOCALS＋大濠日本庭園＋今屋/ShinShin 擇一＋天神 2H（鳴門鯛燒＆Buly）＋東長寺；Day 5 COMICO＋金鱗湖；Day 7 07:50 寄行李→08:30 Sabataro（跳住吉神社）',
    diffHighlightEn: 'Day 3 ferry saves 1hr (keeps Kokura Castle + Railway Museum); Day 4 09:00 &LOCALS + Ohori Garden + 2hr Tenjin + Tochoji; Day 5 COMICO + Lake Kinrin; Day 7 07:50 bag drop → 08:30 Sabataro',
  },
  {
    id: 'eren-rumbling',
    group: 'aot-tier',
    intensityLevel: 3,
    intensityLabelZh: '緊湊度 ★★★・火力全開',
    intensityLabelEn: 'Pace ★★★ · Full Rumbling',
    stopsPerDayZh: '每日 6–7 站全制霸',
    emoji: '🔥',
    nameZh: '艾連地鳴版',
    nameEn: 'Eren Rumbling Edition',
    taglineZh: '把所有聖地與名店一處不留全踏平！以「零折返優化動線＋零公休」榨出最多餘裕，高效全制霸！',
    taglineEn: 'Conquer every single landmark & foodie spot with zero-backtrack routing and zero closed-day traps!',
    bestForZh: '體力滿格、一個聖地與名店都不願放過，用最順動線省腳力走完全部清單',
    bestForEn: 'High-energy travelers who want 100% of the bucket list via optimal one-way routing',
    diffHighlightZh: 'Day 2 日田順時針省 5–6km；Day 3 走 780m 海底隧道大環線；Day 4 09:00 &LOCALS→大濠日本庭園→西公園今屋→ShinShin→天神＆鳴門鯛燒＆Buly（15:30 離開）→東長寺/櫛田/川端（已移除運河城）；Day 7 07:50 寄行李→08:30 Sabataro 全收！',
    diffHighlightEn: 'Day 2 clockwise loop (-5km); Day 3 full tunnel walk; Day 4 09:00 &LOCALS → Ohori Garden → Imaya → ShinShin → Tenjin/Taiyaki → Old Town (no Canal City); Day 7 07:50 bag drop → 08:30 Sabataro grand finale!',
  },
  {
    id: 'ptl-official',
    group: 'utility',
    emoji: '📋',
    nameZh: 'Path to Liberty 原始對照版',
    nameEn: 'Original Sheet Mirror',
    taglineZh: '100% 呈現最新表單時間與順序，並在實查有開門時間差／公休處標註紅標警示',
    taglineEn: 'Exact mirror of your latest spreadsheet with verified caveat badges inline',
    bestForZh: '直接核對最新 Google Sheet 差異',
    bestForEn: 'Direct 1-to-1 reference against your latest sheet',
    diffHighlightZh: '同步最新表單：Day 4 08:00 &LOCALS（🚨 官網 09:00 才開！）、ShinShin、移除運河城；Day 5 移除馬車＆COMICO 提前；Day 7 08:30 Sabataro＋預約外帶',
    diffHighlightEn: 'Latest sheet mirror: Day 4 08:00 &LOCALS (🚨 opens 09:00!), ShinShin, Canal City removed; Day 5 COMICO earlier; Day 7 08:30 Sabataro',
  },
  {
    id: 'ptl-rain-relaxed',
    group: 'utility',
    emoji: '☔',
    nameZh: '雨天室內備案版',
    nameEn: 'Rainy-Day Indoor Plan',
    taglineZh: '遇雨或寒流直接切換：渡輪、室內湖景早餐、有頂商店街、地下街與百貨無縫銜接',
    taglineEn: 'Swap outdoor walks for ferries, indoor lakeside breakfast, covered arcades, and underground malls',
    bestForZh: '下雨天、強風或低溫備用',
    bestForEn: 'Rainy or freezing weather fallback',
    diffHighlightZh: 'Day 3 渡輪往返唐戶；Day 4 09:00 &LOCALS 室內湖景早餐→全有頂棚川端商店街→天神地下街＆PARCO＆鳴門鯛燒（雨備可選運河城）；Day 6 免上竈門山坡',
    diffHighlightEn: 'Day 3 ferry; Day 4 09:00 &LOCALS indoor cafe → covered Kawabata → Tenjin Underground/PARCO; Day 6 flat Dazaifu',
  },
];

function buildSashaDays(variant: PlanVariantId): SashaDayPlan[] {
  const isSasha = variant === 'sasha-meat';
  const isErwin = variant === 'erwin-susume';
  const isEren = variant === 'eren-rumbling';
  const isRain = variant === 'ptl-rain-relaxed';

  // ---------------------------------------------------------------------------
  // DAY 1: 1/28 (四) Thu — Arrival + Hotel + Jidoriya Yamato (Already relaxed!)
  // ---------------------------------------------------------------------------
  const day1: SashaDayPlan = {
    dayId: 'day-1',
    dayLabel: 'Day 1',
    dateLabel: '1/28（四）Thu',
    themeZh: isSasha
      ? '🍖 抵達會合 → 飯店放空 → 地雞屋大和（大口吃博多水炊雞！）'
      : '雙班機抵福岡會合 → FFFFFF HOTEL 入住 → 地雞屋大和（水炊雞）',
    themeEn: 'Evening Arrivals (BR120 / BR102) → FFFFFF HOTEL → Jidoriya Yamato Mizutaki',
    transitPillZh: '機場 1F Tully’s 會合 → 3 人共乘計程車 15 分直達飯店（⚠️ 無人入住截止 22:00）',
    transitPillEn: 'Meet at 1F Tully’s → JPN Taxi 15m to FFFFFF HOTEL (self-check-in before 22:00)',
    stops: [
      {
        time: '18:55 / 19:55',
        titleZh: '高雄 BR120（15:30–18:55）＆ 台北 BR102（16:25–19:55）抵福岡',
        titleEn: 'BR120 (KHH) & BR102 (TPE) Arrive at Fukuoka Airport',
        noteZh: '高雄先到者出關後在 1F 入境大廳「Tully’s Coffee」喝杯熱飲等台北旅伴，約 20:30 合體搭計程車進市區（免拉行李轉接駁巴＋地鐵！）。',
        noteEn: 'Meet at 1F Arrival Lobby Tully’s Coffee around 20:30, then share a taxi straight to the hotel.',
      },
      {
        time: '20:45',
        titleZh: 'FFFFFF HOTEL Check-in 放行李喘口氣',
        titleEn: 'FFFFFF HOTEL Self-Check-In',
        noteZh: '博多站南 2-13-1（無人自助入住 16:00–22:00）。登機前務必存好 Email 門禁密碼與報到教學！',
        noteEn: '2-13-1 Hakataeki Minami (unmanned check-in 16:00–22:00). Save emailed door code beforehand!',
        badge: '22:00 截止',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/z7KVQFscrYGciKwC8',
      },
      {
        time: '21:30',
        titleZh: '✅ 已預約確認：地雞屋大和 やまと 本館（博多水炊きコース 6 品・¥4,300）',
        titleEn: '✅ Confirmed Dinner: Jidoriya Yamato Honkan (Hakata Mizutaki Course ¥4,300)',
        noteZh: '預約編號 SED994520（3 名・座敷禁煙・代表者：呉 建亨｜現場結帳，離飯店計程車 5 分約 ¥800）！免費取消期限 2027/1/25 15:00（逾期收 70%）；若當晚班機延誤請先致電 092-283-3030！',
        noteEn: 'Ref: SED994520 (3 guests · non-smoking tatami · pay at restaurant; 5m taxi from hotel). Free cancel before 2027/1/25 15:00 (70% after); call 092-283-3030 if delayed.',
        badge: '✅ 已預約 SED994520',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/d6wTN8RcstmSiDzG7',
        bookingUrl: 'https://didoriyahonkan.owst.jp/',
        bookingLabelZh: '地雞屋大和官網',
      },
      {
        time: '23:10',
        titleZh: '超商買隔天早餐 → 回飯店早點睡！',
        titleEn: 'Convenience Store Run → Early Rest',
        noteZh: '明天 07:46 要搭高速巴士去日田，先買好飯糰／三明治／咖啡，回飯店好好補眠。',
        noteEn: 'Grab breakfast tonight for tomorrow’s 07:46 highway bus to Hita.',
      },
    ],
    optionsZh: [
      '若班機大幅延誤逼近 22:00：立刻電話通知飯店（092-753-6509），宵夜備案有離飯店走 8 分的「前田屋總本店」（L.O. 23:00）或開到 03:00 的 ShinShin。',
    ],
    optionsEn: [
      'If flight delays near 22:00: call hotel (092-753-6509). Late backup: ShinShin Ramen (open till 03:00).',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 2: 1/29 (五) Fri — Hita AoT Pilgrimage + Yokomasa Beef Tongue
  // ---------------------------------------------------------------------------
  const day2: SashaDayPlan = {
    dayId: 'day-2',
    dayLabel: 'Day 2',
    dateLabel: '1/29（五）Fri',
    themeZh: isSasha
      ? '🍖 日田巨人 4H 包車（全程坐車！）→ 想夫戀炒麵＋巨人咖啡放空 1.5H → 橫政厚切牛舌'
      : isErwin
        ? '⚔️ 日田順時針 4H 包車 → 想夫戀 → 豆田町精選 1H → 巨人咖啡休 50 分 → 領票＆橫政牛舌'
        : '🔥 日田《進擊的巨人》全聖地（4H 順時針包車＋想夫戀＋豆田町＋巨人咖啡）→ 領新幹線票 → 橫政牛舌',
    themeEn: isSasha
      ? '🍖 Hita 4hr Seated Taxi → Sofuren Yakisoba & 1.5hr Cafe Rest → Yokomasa Grilled Beef Tongue'
      : 'Hita Attack on Titan Pilgrimage (Clockwise 4hr Taxi + Sofuren + Mamedamachi/Cafe) → Shinkansen Pickup → Yokomasa',
    transitPillZh: '高速巴士「ひた号」（博多巴士總站 3F 34 號月台・出發前確認 06:31／07:46 時刻表・17:15 回・刷 IC 卡）＋ 4H 預約包車',
    transitPillEn: 'Hita-go Bus (Hakata Bus Terminal 3F Gate 34, verify 06:31/07:46 out / 17:15 back) + 4hr Reserved Taxi',
    stops: [
      {
        time: '07:46–09:30',
        titleZh: '博多巴士總站 3F 34 號月台 → 日田巴士總站（確認 06:31／07:46 時刻表・車上補眠！）',
        titleEn: 'Hakata Bus Terminal 3F Gate 34 → Hita Bus Terminal (Confirm 06:31/07:46 Schedule)',
        noteZh: '出發前先確認時刻表（06:31、07:46），刷交通 IC 卡（Suica / Nimoca）上車補眠！09:30 抵站拍里維兵長銅像＋案內所領集章冊。',
        noteEn: 'Confirm 06:31/07:46 schedule, tap IC card & nap; at 09:30 snap Levi statue & grab Stamp Booklet at Hita Tourist Info.',
        mapsUrl: 'https://maps.app.goo.gl/UpXp9Q94EcvAkpBE8',
      },
      {
        time: '09:40–13:30',
        titleZh:
          variant === 'ptl-official'
            ? '進擊的巨人 4 小時預約計程車（固定行程 4 大聖地）'
            : '🚀 進擊的巨人 4H 包車（優化順時針單向環線・少繞 5–6km！）',
        titleEn:
          variant === 'ptl-official'
            ? 'Pre-Booked 4-Hour AoT Sightseeing Taxi (4 Core Sites)'
            : '🚀 4-Hour AoT Taxi (Optimized Clockwise Loop — Saves 5–6 km!)',
        noteZh:
          variant === 'ptl-official'
            ? '① 大山水壩（EMA 銅像）→ ② 田來原美麗森林（「あの丘の木」）→ ③ HITA 博物館本館 → ④ HITA 博物館 ANNEX（可刷卡）！'
            : '全程司機接送零走路負担！順時針省 5–6km 山路：① 田來原山丘樹(西南) → ② 大山水壩 EMA 像(東南) → ③ HITA 博物館本館(距大壩僅 1.3km!) → ④ HITA 博物館 ANNEX(返站路上，距想夫戀僅 0.6km!)，每館多 15 分慢慢拍！',
        noteEn:
          variant === 'ptl-official'
            ? 'Oyama Dam → Tree on the Hill → HITA Museum Main → HITA Museum ANNEX!'
            : 'Clockwise loop saves 5–6km: Tree on the Hill (SW) → Oyama Dam (SE) → HITA Museum Main → ANNEX (right by Sofuren)!',
        badge: variant === 'ptl-official' ? '需預約包車' : '省 5–6km 山路',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/6wxzmSp2SsCnDq25A',
        bookingUrl: 'https://oidehita.com/shingeki21',
        bookingLabelZh: '日田包車預約',
      },
      {
        time: '13:30',
        titleZh: '午餐：日田炒麵（想夫戀 總本店）',
        titleEn: 'Lunch: Hita Yakisoba (Sofuren Flagship)',
        noteZh: '包車直達下車！諫山創高中打工聖地，酥脆焦香鐵板炒麵配冰水超爽，留足 75 分慢慢吃（⚠️ 官網確認僅收現金）。',
        noteEn: 'Crispy iron-griddle yakisoba where Hajime Isayama worked (⚠️ official site confirms CASH ONLY).',
        badge: '⚠️ 僅現金',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/L94j16mHXd8ynRAu6',
      },
      ...(isSasha
        ? [
            {
              time: '15:00–16:50',
              titleZh: '🍖【悠閒放空 1.5H】進擊的日田咖啡店吹暖氣喝咖啡（豆田町自由選逛）',
              titleEn: '🍖 Relaxed 1.5hr Cafe Break: Attack on Hita Cafe (Mamedamachi Optional)',
              noteZh: '不趕著逛整個豆田町！吃完炒麵慢慢散步或搭短程計程車直進「進擊的日田咖啡店」（營業至 18:00，⚠️ 完全無現金店）吃披薩／義式冰淇淋、整理剛買的巨人戰利品，17:00 步 3 分從容上 17:15 返程巴士！',
              noteEn: 'Skip rushing through Mamedamachi! Relax 1.5hr at Attack on Hita Cafe (⚠️ cashless only, closes 18:00), then stroll 3m to the 17:15 bus!',
              badge: '放空 1.5H・無現金',
              badgeTone: 'indigo' as const,
              mapsUrl: 'https://maps.app.goo.gl/no7TgMvg1yrwVHfK7',
            },
          ]
        : isErwin
          ? [
              {
                time: '14:45–15:50',
                titleZh: '⚔️ 豆田町老街（精選主街 60 分散策）',
                titleEn: '⚔️ Mamedamachi Historic Street (Curated 60m Stroll)',
                noteZh: '只逛最精華的江戶白牆老街主幹道買伴手禮，不貪多走深巷，15:50 輕鬆轉進咖啡廳！',
                noteEn: 'Focus on the scenic Edo main street for souvenirs, then head to the cafe at 15:50.',
                mapsUrl: 'https://maps.app.goo.gl/yjjDCmr5C1f8RGBb9',
              },
              {
                time: '16:00–16:55',
                titleZh: '進擊的日田咖啡店（坐下喘氣 55 分！）→ 17:15 巴士返博多',
                titleEn: 'Attack on Hita Cafe (55m Rest!) → 17:15 Bus Back',
                noteZh: '就在日田站旁（營業至 18:00，⚠️ 完全無現金店），喝飲料整理集章戰利品，零折返直去搭 17:15 巴士！',
                noteEn: 'Right by Hita Station (⚠️ cashless only, closes 18:00) — rest 55m before the 17:15 bus!',
                badge: '無現金・休 55 分',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/no7TgMvg1yrwVHfK7',
              },
            ]
          : [
              {
                time: '14:30–16:55',
                titleZh: '豆田町老街 ＆ 進擊的日田咖啡店 → 17:15 返博多',
                titleEn: 'Mamedamachi Historic Street & Attack on Hita Cafe → 17:15 Bus Back',
                noteZh: '深度漫步九州小京都江戶老街＋站旁「進擊的日田咖啡店」（營業至 18:00，⚠️ 完全無現金店），接著搭 17:15–18:50 巴士返博多！',
                noteEn: 'Full Mamedamachi stroll + Attack on Hita Cafe (⚠️ cashless only, closes 18:00) → 17:15 bus back.',
                badge: '咖啡無現金',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/yjjDCmr5C1f8RGBb9',
              },
            ]),
      {
        time: '18:55',
        titleZh: '博多車站一次領好明天「山陽新幹線」來回實體票',
        titleEn: 'Pick Up Tomorrow’s Round-Trip Sanyo Shinkansen Tickets',
        noteZh: '博多站「JR 西日本綠色售票機」領外國人單程車票（¥1,600，⚠️ 務必攜帶護照！來回一次領好免隔天排隊）。',
        noteEn: 'JR West Green Machine at Hakata Station — ¥1,600 foreigner one-way ticket (⚠️ BRING PASSPORT!).',
        badge: '⚠️ 帶護照領票',
        badgeTone: 'amber',
      },
      {
        time: '19:30',
        titleZh: isSasha
          ? '🍖 肉肉晚餐：牛たん焼専門店 橫政（厚切炭烤牛舌！）'
          : '晚餐：烤牛舌（牛たん焼専門店 橫政 Yokomasa）',
        titleEn: 'Dinner: GyutanYaki Senmonten Yokomasa (Thick-Cut Beef Tongue)',
        noteZh: '大名區人氣厚切烤牛舌（週五營業至 22:00），圓滿結束熱血巨人日！',
        noteEn: 'Thick-cut charcoal beef tongue in Daimyo (open Fri till 22:00)!',
        mapsUrl: 'https://maps.app.goo.gl/yHdxxKfXeKfnwH586',
      },
    ],
    optionsZh: [
      '必帶裝備：調查兵團披風、拍照娃娃、L 型資料夾（裝貼紙／明信片）、日圓現金（想夫戀）＋ 信用卡（ANNEX／巨人咖啡）＋ 護照（晚上領山陽新幹線票）。',
    ],
    optionsEn: [
      'Day 2 essentials: Survey Corps cloaks, plushies, clear folder, JPY cash (Sofuren), card (ANNEX/Cafe), and Passport (Shinkansen pickup).',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 3: 1/30 (六) Sat — Kokura, Karato Market & Mojiko
  // ---------------------------------------------------------------------------
  const day3: SashaDayPlan = {
    dayId: 'day-3',
    dayLabel: 'Day 3',
    dateLabel: '1/30（六）Sat',
    themeZh: isSasha
      ? '🍖 睡飽搭新幹線 → 資さん烏龍 → 渡輪唐戶吃壽司 2H → 門司港海邊咖啡＋燒咖哩＆夜景（步數減半！）'
      : isErwin
        ? '⚔️ 資さん＆小倉城 → 渡輪往返唐戶（免走隧道省 1H！）→ 門司港鐵道館＆吊橋 → 燒咖哩＆夜景'
        : isRain
          ? '☔ 山陽新幹線小倉 → 關門汽船往返唐戶＆門司港（免走隧道淋雨）→ 室內館＆燒咖哩'
          : '🔥 踏平關門海峽：小倉城＆八坂 → 渡輪唐戶 → 赤間 → 徒步 780m 海底隧道 → 門司港全制霸！',
    themeEn: isSasha
      ? '🍖 Sleep-In Shinkansen → Sukesan Udon → 2hr Karato Sushi → Ferry Back → Mojiko Cafe, Baked Curry & Night View'
      : isErwin
        ? '⚔️ Sukesan & Kokura Castle → Ferry Round-Trip Karato (-1hr walking!) → Mojiko Railway Museum, Baked Curry & Night View'
        : 'Shinkansen to Kokura → Karato Market → Akama Shrine → Kanmon Tunnel / Ferry → Mojiko Retro, Baked Curry & Night View',
    transitPillZh: '山陽新幹線 16 分（博多↔小倉 ¥1,600，⚠️ JR 九州 Pass 不能搭！）＋ JR 鹿兒島本線 ＋ 關門汽船',
    transitPillEn: 'Sanyo Shinkansen 16m (Hakata↔Kokura, ¥1,600 — NOT JR Kyushu Pass!) + JR + Kanmon Ferry',
    stops: isSasha
      ? [
          {
            time: '08:45–09:01',
            titleZh: '🍖【多睡 35 分】博多 → 小倉（山陽新幹線 16 分）→ 09:10 資さんうどん',
            titleEn: '🍖 Sleep-In 08:45 Shinkansen → 09:10 Sukesan Udon Uomachi',
            noteZh: '不必清晨趕出門！抵達小倉悠閒吃北九州靈魂 24H「肉牛蒡天烏龍麵」＆「牡丹餅」（砍掉小倉城＆八坂神社，直接留體力吃壽司！）。',
            noteEn: 'Sleep in 35m! Enjoy crispy burdock tempura beef udon & botamochi (skip castle to save energy for Karato!).',
            badge: '多睡 35 分',
            badgeTone: 'emerald',
            mapsUrl: 'https://maps.app.goo.gl/pRT2oKcudZ5aZtAj9',
          },
          {
            time: '10:30–11:25',
            titleZh: 'JR 小倉→門司港（15 分）→ 搭 5 分「關門汽船」直奔唐戶',
            titleEn: 'JR Kokura → Mojiko (15m) → 5m Kanmon Ferry to Karato',
            noteZh: '每 20 分一班，吹海風 5 分鐘輕鬆抵達唐戶碼頭。',
            noteEn: 'Every 20m — breezy 5m ferry crossing straight to Karato Pier.',
            mapsUrl: 'https://maps.app.goo.gl/zDfpZisybafJcicB6',
          },
          {
            time: '11:30–13:30',
            titleZh: '🍖【大吃 2 小時！】唐戶市場活跳跳馬關街 ＋ 市場食堂 まぐろとかめ',
            titleEn: '🍖 2-Hour Feast: Karato Saturday Sushi Market & Maguro to Kame',
            noteZh: '整整 2 小時海邊慢慢吃爆週六握壽司、炸河豚、海膽丼與「まぐろとかめ」鮪魚三昧丼（⚠️ 週六 06:30–14:00，備日圓現金！）。',
            noteEn: 'Full 2 hours for sushi stalls, fried fugu & Tuna Trio Donburi (⚠️ Sat 06:30–14:00, bring JPY cash!).',
            badge: '14:00 截止・備現金',
            badgeTone: 'rose',
            mapsUrl: 'https://maps.app.goo.gl/KqtBgfygmKGxbdVM7',
          },
          {
            time: '13:45–17:15',
            titleZh: '🍖 搭 5 分渡輪回門司港（免走隧道！）→ 懷舊洋館散步＋海景咖啡廳放空',
            titleEn: '🍖 5m Ferry Back (Skip Tunnel Walk!) → Mojiko Retro & Waterfront Cafe',
            noteZh: '省掉走 780m 海底隧道＋等公車的 1 小時！直接看 15:00/16:00 藍翼吊橋開橋秀、拍香蕉人，找間港邊復古咖啡廳坐著看海休息 1 小時（想看火車也可順逛 16:30 前截止的九州鐵道館）。',
            noteEn: 'Ferry back in 5m! Catch the 15:00/16:00 drawbridge, snap Bananaman & relax 1hr at a harbor cafe.',
            badge: '步數減半・咖啡休',
            badgeTone: 'indigo',
            mapsUrl: 'https://maps.app.goo.gl/79rtTeDgRjW1uLPL7',
          },
          {
            time: '17:30',
            titleZh: '🍖 晚餐：門司港燒咖哩（BEAR FRUITS / Princess Phi Phi / 伽哩本舖）',
            titleEn: '🍖 Dinner: Mojiko Baked Curry (3 Saved Picks)',
            noteZh: '三家都在站旁任選：BEAR FRUITS 本店（可刷卡）／Princess Phi Phi／伽哩本舖 RETRO 店，濃郁起司蛋汁超療癒！',
            noteEn: 'Pick BEAR FRUITS Main (card OK), Princess Phi Phi, or Curry Honpo Retro.',
            mapsUrl: 'https://maps.app.goo.gl/CK5qnQmxuQCeNeBM9',
          },
          {
            time: '19:00',
            titleZh: '門司港懷舊展望室 31F 夜景 → 20:00 返博多',
            titleEn: 'Mojiko Retro Observation Room 31F → 20:00 Back to Hakata',
            noteZh: '31F 高空看關門海峽夜景 → JR 15 分回小倉 → 山陽新幹線 15 分返博多！',
            noteEn: '31F strait night view → JR 15m to Kokura → 15m Shinkansen back to Hakata.',
            mapsUrl: 'https://maps.app.goo.gl/DuEFCE27NBKiZTUZ9',
          },
        ]
      : [
          {
            time: '08:10–08:26',
            titleZh: '博多站 → 小倉站（山陽新幹線 16 分）→ 08:30 資さんうどん 魚町店',
            titleEn: 'Shinkansen to Kokura (16m) → 08:30 Breakfast: Sukesan Udon Uomachi',
            noteZh: '北九州靈魂 24H 烏龍麵！必點「肉牛蒡天烏龍麵」＆「牡丹餅」。',
            noteEn: 'Kitakyushu 24H soul food: crispy burdock tempura beef udon & botamochi.',
            mapsUrl: 'https://maps.app.goo.gl/pRT2oKcudZ5aZtAj9',
          },
          {
            time: '09:15–10:30',
            titleZh: isErwin
              ? '⚔️ 小倉城庭園散策（精選 60 分・八坂神社順拍不久留）→ 10:45 JR 往門司港'
              : '小倉城 ＆ 八坂神社 → 10:45 搭 JR 鹿兒島本線至門司港',
            titleEn: isErwin
              ? '⚔️ Kokura Castle Stroll (60m) → 10:45 JR to Mojiko'
              : 'Kokura Castle & Yasaka Shrine → 10:45 JR to Mojiko',
            noteZh: '兩點緊鄰免繞路；11:00 抵門司港站後步行至碼頭搭 11:15「關門汽船」（5 分鐘直達唐戶，每 20 分一班）。',
            noteEn: 'Adjacent landmarks → 15m JR to Mojiko → 11:15 Kanmon Kisen Ferry (5m, every 20m) to Karato.',
            mapsUrl: 'https://maps.app.goo.gl/HUS5e8yuerGmP5fW6',
          },
          {
            time: '11:30',
            titleZh: '午餐：唐戶市場（活跳跳馬關街）＆ 市場食堂 まぐろとかめ',
            titleEn: 'Lunch: Karato Market (Saturday Sushi) & Maguro to Kame',
            noteZh: '週六限定握壽司市集＋必吃「まぐろとかめ」鮪魚三昧丼（⚠️ 週六 06:30–14:00，週三五休，備現金！）。',
            noteEn: 'Saturday sushi market + Tuna Trio Donburi (⚠️ Sat 06:30–14:00, bring JPY cash!).',
            badge: '14:00 截止',
            badgeTone: 'rose',
            mapsUrl: 'https://maps.app.goo.gl/KqtBgfygmKGxbdVM7',
          },
          {
            time: '12:55',
            titleZh: '赤間神宮 ＆ 日清講和紀念館',
            titleEn: 'Akama Shrine & Sino-Japanese Peace Treaty Memorial Hall',
            noteZh: '紅白龍宮水天門＋免費參觀 1895 馬關條約歷史現場。',
            noteEn: 'Crimson seaside water gate + free 1895 Treaty of Shimonoseki historical hall.',
            mapsUrl: 'https://maps.app.goo.gl/Bodb2wMFkH2m2qBs6',
          },
          ...(isErwin || isRain
            ? [
                {
                  time: '13:55',
                  titleZh: isErwin
                    ? '⚔️ 搭 5 分「關門汽船」輕鬆返門司港（省下走隧道＆轉車 1 小時！）'
                    : '☔ 搭「關門汽船」5 分直達返回門司港（雨天免走隧道！）',
                  titleEn: isErwin
                    ? '⚔️ 5m Kanmon Ferry Back to Mojiko (Saves 1hr Walking & Bus Wait!)'
                    : '☔ Kanmon Kisen Ferry Back to Mojiko (5m — Rain-Friendly)',
                  noteZh: '不用多走 2km 去隧道口＋海底步行 780m＋等潮風號，直接 5 分鐘舒舒服服回到門司港，讓下午逛鐵道館與喝咖啡超從容！',
                  noteEn: 'Skip the 2km walk to the tunnel + bus wait; cross back in 5m and gain an extra relaxed hour at Mojiko!',
                  badge: isErwin ? '省 1 小時體力' : '雨天省力',
                  badgeTone: 'indigo' as const,
                  mapsUrl: 'https://maps.app.goo.gl/zDfpZisybafJcicB6',
                },
              ]
            : [
                {
                  time: '13:50',
                  titleZh: '🔥 關門隧道人行步道（免費 780m 跨海從本州走回九州！）',
                  titleEn: '🔥 Walk FREE 780m Kanmon Undersea Pedestrian Tunnel → Mojiko',
                  noteZh: '雙腳跨過海底縣界線從山口縣走回福岡縣！出和布刈側搭潮風號／公車 5 分直進懷舊區。',
                  noteEn: 'Walk beneath the sea from Honshu back to Kyushu, then hop bus/train 5m into Mojiko Retro.',
                  badge: '海陸大環線',
                  badgeTone: 'emerald' as const,
                  mapsUrl: 'https://maps.app.goo.gl/SVqDDUBxP375stfG6',
                },
              ]),
          {
            time: isErwin ? '14:20–17:15' : '14:45–17:15',
            titleZh:
              variant === 'ptl-official'
                ? '門司港懷舊區 ＋ 藍翼吊橋開門秀 ＋ 鐵道館／海峽館 ＋ 香蕉人橫町'
                : '🚀 優先進九州鐵道紀念館（⚠️ 最後入館 16:30）→ 15:00/16:00 藍翼吊橋 → 懷舊洋館＆香蕉人',
            titleEn:
              variant === 'ptl-official'
                ? 'Mojiko Retro District + Blue Wing Drawbridge + Museums + Bananaman'
                : '🚀 Railway Museum FIRST (Last entry 16:30) → 15:00/16:00 Blue Wing Drawbridge → Retro Buildings',
            noteZh: isErwin
              ? '時間充裕快 30 分！優先逛九州鐵道紀念館（官網 9:00–17:00，⚠️ 最後入館 16:30）→ 看 16:00 藍翼吊橋開橋秀 → 舊三井俱樂部＆香蕉人＋找間咖啡廳小歇！'
              : '優先進九州鐵道紀念館（⚠️ 最後入館 16:30！）→ 藍翼吊橋（15:00、16:00 開橋每次 20 分）→ 舊三井俱樂部／舊大阪商船／舊門司稅關／關門海峽博物館 → 香蕉人橫町。',
            noteEn: 'Prioritize Railway Museum (⚠️ last entry 16:30!) + 15:00/16:00 drawbridge + historic brick landmarks & Bananaman.',
            badge: '鐵道館 16:30 截止',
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
            titleZh: '門司港懷舊展望室 31F 夜景 → 20:00–21:00 回小倉轉新幹線返博多',
            titleEn: 'Mojiko Retro Observation Room 31F → 20:00 JR + Shinkansen Back to Hakata',
            noteZh: '31F 高空看關門海峽夜景 → JR 15 分回小倉 → 山陽新幹線 15 分返博多！',
            noteEn: '31F strait night view → JR 15m to Kokura → Sanyo Shinkansen 15m back to Hakata.',
            mapsUrl: 'https://maps.app.goo.gl/DuEFCE27NBKiZTUZ9',
          },
        ],
    optionsZh: [
      '回程提醒：小倉→博多段搭山陽新幹線僅 15 分，Day 2 晚記得連回程外國人單程 ¥1,600 車票一起領好（或搭 JR 音速號 Sonic 45 分回博多）。',
    ],
    optionsEn: [
      'Return tip: Kokura → Hakata Shinkansen takes 15m (pick up both legs on Day 2 night, or ride JR Sonic 45m).',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 4: 1/31 (日) Sun — Fukuoka City
  // ---------------------------------------------------------------------------
  const day4: SashaDayPlan = {
    dayId: 'day-4',
    dayLabel: 'Day 4',
    dateLabel: '1/31（日）Sun',
    themeZh: isSasha
      ? '🍖 09:15 &LOCALS 慢吃玉子燒三明治 → 大濠日本庭園 → 今屋（或 ShinShin）→ 天神鯛魚燒＆PARCO → 回飯店充電 → 椒房庵'
      : isErwin
        ? '⚔️ 09:00 &LOCALS → 大濠日本庭園 → 西公園＆今屋（或 ShinShin 擇一）→ 天神 2H（鳴門鯛燒＆Buly）→ 東長寺＆櫛田 → 椒房庵'
        : isRain
          ? '☔ 09:00 &LOCALS 室內湖景早餐 → 有頂棚川端商店街 → ShinShin（雨備可選運河城）→ 天神地下街＆鳴門鯛燒 → 椒房庵'
          : '🔥 09:00 &LOCALS → 大濠日本庭園／福岡城 → 西公園今屋 → ShinShin → 天神 4 店＆鳴門鯛燒（15:30 離）→ 舊市街 → 椒房庵',
    themeEn: isSasha
      ? '🍖 09:15 &LOCALS → Ohori Japanese Garden → Imaya/ShinShin → Tenjin & Taiyaki → Hotel Rest → Shobouan'
      : isErwin
        ? '⚔️ 09:00 &LOCALS → Ohori Garden → Nishi Park & Imaya/ShinShin → 2hr Tenjin & Taiyaki → Tochoji & Kushida → Shobouan'
        : isRain
          ? '☔ Rain-Friendly Fukuoka: 09:00 &LOCALS → Covered Kawabata → ShinShin/Canal City → Tenjin Underground → Shobouan'
          : '🔥 09:00 &LOCALS → Ohori Japanese Garden → Nishi Park/Imaya → ShinShin → Tenjin/Taiyaki (15:30 exit) → Old Town → Shobouan',
    transitPillZh: '福岡地下鐵空港線＋七隈線（🚨 &LOCALS 與大濠日本庭園皆為 09:00 開門！已同步移除運河城）',
    transitPillEn: 'Fukuoka Subway Kuko & Nanakuma Lines (🚨 &LOCALS & Ohori Garden both open 09:00! Canal City removed)',
    stops: [
      ...(isSasha
        ? [
            {
              time: '09:15–10:15',
              titleZh: '🍖【🚨 官網 09:00 開！】&LOCALS 大濠公園店（玉子燒三明治＆八女抹茶拿鐵慢吃 1H！）',
              titleEn: '🍖 &LOCALS Ohori Park (Opens 09:00! Tamagoyaki Sandwich & Yame Matcha Latte)',
              noteZh: '🚨 官網確認 09:00–18:30（LO 18:00，週一休→週日有開！別照原表 08:00 去會白等 1H）。臨湖吃玉子燒三明治、八女抹茶拿鐵、八女焙茶、最中餅或香菇豆皮壽司超療癒！',
              noteEn: '🚨 Official hours 09:00–18:30 (closed Mon → OPEN Sun! Don’t go at 08:00). Relax 1hr by the lake with Tamagoyaki sandwich & Yame tea!',
              badge: '🚨 09:00 才開・週日開',
              badgeTone: 'amber' as const,
              mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
            },
            {
              time: '10:20–10:55',
              titleZh: '🍖 大濠公園日本庭園（步 2 分！09:00 開園・平地好走 ¥250）',
              titleEn: '🍖 Ohori Park Japanese Garden (2m walk! Opens 09:00 · ¥250)',
              noteZh: '就在 &LOCALS 旁走 2 分鐘！官網 09:00–17:00（最終入園 16:45，週一休→週日有開！），欣賞枯山水＆池泉迴遊庭園（砍掉福岡城爬坡！）。',
              noteEn: '2m walk from &LOCALS! Official 09:00–17:00 (last entry 16:45, closed Mon → OPEN Sun!). Flat scenic garden stroll (skip castle hill!).',
              badge: '步 2 分・¥250',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/H2nJG1RFTicEKKgP6',
            },
            {
              time: '11:00–12:15',
              titleZh: '🍖 今屋漢堡（西公園本店）開門搶吃！（⚠️ 不定休→備案 12:00 ShinShin 拉麵）',
              titleEn: '🍖 11:00 Imaya Hamburger Nishi Park (Backup: 12:00 ShinShin Ramen)',
              noteZh: '11:00 開門第一輪搶先吃免排隊！⚠️ 官網標示西公園本店為「不定休（宇宙人の気まぐれ）」，出門前先看官方 IG；若公休直接去天神吃 ShinShin 拉麵！',
              noteEn: 'Eat right at 11:00 opening! ⚠️ Imaya Nishi Park has irregular closures — check IG that morning (backup: ShinShin Ramen).',
              badge: '⚠️ 本店不定休',
              badgeTone: 'amber' as const,
              mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
            },
            {
              time: '13:30–15:30',
              titleZh: '天神輕鬆逛 2H：PARCO・Animate ANNEX・大丸 1F Buly ＋ 鳴門鯛燒本舖',
              titleEn: 'Easy 2hr Tenjin: PARCO, Animate ANNEX, Buly Daimaru 1F + Naruto Taiyaki',
              noteZh: '專心逛天神動漫＆大丸 1F Buly 香氛，順手吃新收進地圖的「鳴門鯛燒本舖 福岡天神店」（10:00–23:00，現烤天然地瓜／紅豆鯛魚燒），不趕場去博多舊市街！',
              noteEn: '2 unhurried hours for PARCO, Animate ANNEX, Buly & newly pinned Naruto Taiyaki Tenjin (10:00–23:00), skipping Old Town rush.',
              mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
            },
            {
              time: '15:45–17:45',
              titleZh: '🍖 回 FFFFFF HOTEL 放戰利品＆床上躺平充飽電！',
              titleEn: '🍖 Back to FFFFFF HOTEL — Drop Bags & Recharge!',
              noteZh: '先回飯店放滿手戰利品、洗把臉歇腿充電，17:45 空手輕鬆散步去博多站吃大餐！',
              noteEn: 'Drop shopping bags at hotel & rest your feet before walking hands-free to dinner.',
              badge: '回飯店休息',
              badgeTone: 'indigo' as const,
              mapsUrl: 'https://maps.app.goo.gl/z7KVQFscrYGciKwC8',
            },
          ]
        : isErwin
          ? [
              {
                time: '09:00–09:45',
                titleZh: '⚔️【🚨 修正 08:00→09:00】&LOCALS 大濠公園店（玉子燒三明治＆八女抹茶）',
                titleEn: '⚔️ 09:00 &LOCALS Ohori Park (Fixed from 08:00 — Opens 09:00!)',
                noteZh: '🚨 官網確認 09:00–18:30（LO 18:00，週一休→週日有開！），別 08:00 去白等 1H！品嚐玉子燒三明治、八女抹茶拿鐵、八女焙茶、最中餅或香菇豆皮壽司。',
                noteEn: '🚨 Official opening is 09:00 (closed Mon → OPEN Sun!). Enjoy Tamagoyaki sandwich, Yame matcha/hojicha & monaka by the lake.',
                badge: '🚨 官網 09:00 開',
                badgeTone: 'amber' as const,
                mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
              },
              {
                time: '09:50–10:30',
                titleZh: '⚔️ 大濠公園日本庭園（步 2 分！09:00 開園・¥250・跳過福岡城爬坡）',
                titleEn: '⚔️ Ohori Park Japanese Garden (2m Walk · ¥250 · Skip Castle Climb)',
                noteZh: '從 &LOCALS 步 2 分直進日本庭園（09:00–17:00，週日開），砍掉福岡城＆護國神社爬坡把腳力留給西公園與天神！',
                noteEn: '2m walk to Ohori Japanese Garden (09:00–17:00, open Sun); skip Fukuoka Castle climb to save legs!',
                badge: '步 2 分省腳力',
                badgeTone: 'emerald' as const,
                mapsUrl: 'https://maps.app.goo.gl/H2nJG1RFTicEKKgP6',
              },
              {
                time: '10:35–12:15',
                titleZh: '⚔️ 西公園（光雲／稻荷神社）→ 11:00 今屋漢堡（或 12:30 ShinShin 擇一不撐爆！）',
                titleEn: '⚔️ Nishi Park Shrines → 11:00 Imaya Hamburger (or 12:30 ShinShin — Pick One!)',
                noteZh: '今屋西公園本店官網標示「不定休（宇宙人の気まぐれ）」，出門前看 IG；若今屋有開吃今屋、若公休或想吃熱湯麵就直接 12:00 轉戰天神 ShinShin 拉麵，吃一份剛剛好不會太撐！',
                noteEn: '⚠️ Imaya Nishi Park has irregular closures — check IG! Eat either Imaya (11:00) OR ShinShin Ramen (12:00) so you aren’t stuffed.',
                badge: '⚠️ 今屋不定休',
                badgeTone: 'amber' as const,
                mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
              },
              {
                time: '13:30–15:30',
                titleZh: '天神動漫＆香氛 2H：地下街・PARCO・Animate・Mandarake・大丸 1F Buly ＋ 鳴門鯛燒本舖',
                titleEn: '2hr Tenjin: Underground Mall, PARCO, Animate, Mandarake, Buly + Naruto Taiyaki',
                noteZh: '整整 2 小時專心逛動漫與大丸 1F Buly，順手買新地標「鳴門鯛燒本舖」（10:00–23:00）當下午茶！⏰ 15:30 準時搭地鐵往祇園！',
                noteEn: 'Full 2 hours for Tenjin anime, Buly Daimaru 1F & Naruto Taiyaki (10:00–23:00). ⏰ Leave at 15:30 sharp for Gion!',
                badge: '15:30 準時離開',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
              },
              {
                time: '15:45–17:20',
                titleZh: '⚔️ 博多舊市街精華：先衝東長寺（⚠️ 16:45 關！）→ 櫛田神社（已同步移除運河城！）',
                titleEn: '⚔️ Hakata Old Town Core: Tochoji (⚠️ 16:45 close!) → Kushida Shrine',
                noteZh: '天神搭地鐵 2 站到祇園，15:55 穩看 2F 木造大佛（¥50，16:45 閉館）→ 步 3 分櫛田神社，已配合表單移除運河城，逛完直接回博多站歇息等 18:00 椒房庵！',
                noteEn: '2 stops to Gion: Tochoji before 16:45 close → Kushida Shrine → straight to Hakata Station for 18:00 dinner (Canal City removed!).',
                badge: '東長寺 16:45 關',
                badgeTone: 'amber' as const,
                mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
              },
            ]
          : isEren
            ? [
                {
                  time: '09:00–09:45',
                  titleZh: '🔥【🚨 修正 08:00→09:00】&LOCALS 大濠公園店（玉子燒三明治・八女抹茶＆焙茶）',
                  titleEn: '🔥 09:00 &LOCALS Ohori Park (Fixed from 08:00 — Opens 09:00!)',
                  noteZh: '🚨 官網確認 09:00–18:30（LO 18:00，週一休→週日有開！），別 08:00 去白等 1H！必點玉子燒三明治、八女抹茶拿鐵、八女焙茶、最中餅或香菇豆皮壽司。',
                  noteEn: '🚨 Official opening is 09:00 (closed Mon → OPEN Sun!). Grab Tamagoyaki sandwich, Yame matcha/hojicha & monaka right at opening.',
                  badge: '🚨 官網 09:00 開',
                  badgeTone: 'rose' as const,
                  mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
                },
                {
                  time: '09:50–10:30',
                  titleZh: '大濠公園日本庭園（¥250）＆ 大濠公園／福岡城遺跡／護國神社',
                  titleEn: 'Ohori Park Japanese Garden (¥250) + Ohori Park / Castle Ruins / Gokoku Shrine',
                  noteZh: '從 &LOCALS 步 2 分直進日本庭園（官網 09:00–17:00，週日開），順逛湖畔、護國神社大鳥居與福岡城跡！',
                  noteEn: '2m walk into Ohori Japanese Garden (09:00–17:00), plus Ohori lakeside, Gokoku Shrine & Fukuoka Castle ruins!',
                  badge: '步 2 分順逛',
                  badgeTone: 'emerald' as const,
                  mapsUrl: 'https://maps.app.goo.gl/H2nJG1RFTicEKKgP6',
                },
                {
                  time: '10:35–11:55',
                  titleZh: '西公園（光雲神社＆中司孫太郎稻荷神社）＋ 11:00 今屋漢堡（西公園本店）',
                  titleEn: 'Nishi Park (Terumo & Neon Inari Shrines) + 11:00 Imaya Hamburger',
                  noteZh: '11:00 開門第一輪搶先吃今屋漢堡！⚠️ 官網標示西公園本店為「不定休（宇宙人の気まぐれ）」，出發前務必看官方 IG（若公休可提早去 ShinShin 或六本松分店）！',
                  noteEn: 'Eat right at 11:00 opening! ⚠️ Official site lists irregular closures — check IG that morning.',
                  badge: '⚠️ 本店不定休',
                  badgeTone: 'amber' as const,
                  mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
                },
                {
                  time: '12:30',
                  titleZh: '午餐第二輪：ShinShin 拉麵（博多純情拉麵・天神本店）',
                  titleEn: 'Lunch Round 2: Hakata Ramen ShinShin (Tenjin)',
                  noteZh: '從大濠／西公園搭地鐵進天神吃超人氣細麵豚骨拉麵！若今屋當日不定休則 11:30 直接來吃免排隊！',
                  noteEn: 'Hop subway east to Tenjin for silky Hakata tonkotsu ramen (also instant backup if Imaya is unexpectedly closed!).',
                  mapsUrl: 'https://maps.app.goo.gl/afS2UeiG7GcKgEyQ6',
                },
                {
                  time: '13:30–15:30',
                  titleZh: '🔥 天神地下街・PARCO・Animate ANNEX・Mandarake・大丸 1F Buly ＋ 鳴門鯛燒本舖',
                  titleEn: '🔥 Tenjin Underground Mall, PARCO, Animate, Mandarake, Buly + Naruto Taiyaki',
                  noteZh: '天神動漫逛街一條龍＋大丸 1F Buly 香氛＋新地標「鳴門鯛燒本舖」（10:00–23:00）！⏰ 務必 15:30 準時離開才能趕上東長寺！',
                  noteEn: 'Full Tenjin shopping + Buly Daimaru 1F + Naruto Taiyaki Tenjin! ⏰ Depart at 15:30 sharp to beat Tochoji’s 16:45 close!',
                  badge: '15:30 準時離開',
                  badgeTone: 'indigo' as const,
                  mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
                },
                {
                  time: '15:45–17:30',
                  titleZh: '🔥 博多舊市街區：先衝東長寺（⚠️ 16:45 關！）→ 櫛田神社 → 川端商店街（已移除運河城）',
                  titleEn: '🔥 Hakata Old Town: Tochoji (⚠️ 16:45 close!) → Kushida → Kawabata Arcade',
                  noteZh: '從天神搭地鐵 2 站到祇園，優先看東長寺 2F 木造大佛（¥50，16:45 關！）→ 櫛田神社 → 川端有頂棚商店街（已同步表單移除運河城，從容接 18:00 椒房庵！）。',
                  noteEn: '2 stops east to Gion: Tochoji before 16:45 close → Kushida → Kawabata Arcade (Canal City removed per updated sheet!).',
                  badge: '東長寺 16:45 關',
                  badgeTone: 'amber' as const,
                  mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
                },
              ]
            : isRain
              ? [
                  {
                    time: '09:00',
                    titleZh: '☔ &LOCALS 大濠公園店（室內湖景吃玉子燒三明治＆八女抹茶躲雨！🚨 09:00 開）',
                    titleEn: '☔ &LOCALS Ohori Park (Cozy Indoor Lakefront Breakfast — Opens 09:00!)',
                    noteZh: '🚨 官網確認 09:00–18:30（週一休→週日有開！），在室內落地窗賞雨中大濠湖景、配熱呼呼八女抹茶拿鐵與玉子燒三明治！',
                    noteEn: '🚨 Official opening 09:00! Enjoy rainy lake views indoors with warm Yame matcha latte & Tamagoyaki sandwich.',
                    badge: '🚨 09:00 開・室內',
                    badgeTone: 'indigo' as const,
                    mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
                  },
                  {
                    time: '10:30',
                    titleZh: '博多舊市街（東長寺／櫛田神社）→ 全有頂棚「川端通商店街」',
                    titleEn: 'Hakata Old Town (Tochoji & Kushida) → Rain-Proof Kawabata Arcade',
                    noteZh: '地鐵祇園站出站看東長寺木造大佛（¥50）＆櫛田神社，接著全程走 400m 有頂川端商店街免淋雨！',
                    noteEn: 'Gion Station → Tochoji Buddha → Kushida → 400m covered Kawabata Arcade completely rain-free.',
                    badge: '有頂棚免淋雨',
                    badgeTone: 'indigo' as const,
                    mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
                  },
                  {
                    time: '12:00',
                    titleZh: '午餐：ShinShin 拉麵（若豪大雨可改進博多運河城全室內吃 ShinShin＋看兵長像！）',
                    titleEn: 'Lunch: ShinShin Ramen (Or Indoor Canal City Rain Shelter)',
                    noteZh: '正常雨天進天神吃 ShinShin；若豪雨想多逛室內商場，也可改走川端南口進運河城吃 ShinShin 兼吹暖氣！',
                    noteEn: 'Grab warm ShinShin tonkotsu ramen in Tenjin (or duck into indoor Canal City right off Kawabata if pouring).',
                    mapsUrl: 'https://maps.app.goo.gl/afS2UeiG7GcKgEyQ6',
                  },
                  {
                    time: '13:30–15:30',
                    titleZh: '天神地下街 ＋ PARCO ＋ Animate（天神 ANNEX）＋ 大丸 1F Buly ＋ 鳴門鯛燒本舖',
                    titleEn: 'Tenjin Underground Mall + PARCO + Animate ANNEX + Buly + Naruto Taiyaki',
                    noteZh: '地鐵直達天神地下街免撐傘，順逛大丸 1F Buly、PARCO 8F Animate、Mandarake 與鳴門鯛燒本舖！',
                    noteEn: 'Underground mall straight into PARCO, Animate ANNEX, Buly Daimaru, Mandarake & Naruto Taiyaki.',
                    mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
                  },
                ]
              : [
                  {
                    time: '08:00',
                    titleZh: '早餐：&LOCALS 大濠公園店 🚨 實查官網 09:00 才開門！',
                    titleEn: 'Breakfast: &LOCALS Ohori Park 🚨 Official Hours Open at 09:00!',
                    noteZh: '🚨 最新表單填 08:00，但官網（andlocals.jp / ohori-terrace.jp）實查營業時間為 09:00–18:30（LO 18:00，週一休→週日有開），08:00 到會空等 1 小時！建議改 09:00 再出發（玉子燒三明治、八女抹茶拿鐵、八女焙茶、最中餅或香菇豆皮壽司）。',
                    noteEn: '🚨 Your sheet lists 08:00, but official site confirms 09:00–18:30 (closed Mon → OPEN Sun!). Shift to 09:00 so you don’t wait 1hr in the cold!',
                    badge: '🚨 官網 09:00 才開！',
                    badgeTone: 'rose' as const,
                    mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
                  },
                  {
                    time: '09:00',
                    titleZh: '大濠公園 / 大濠公園日本庭園（09:00 開・¥250）/ 福岡城遺跡 / 福岡縣護國神社',
                    titleEn: 'Ohori Park / Ohori Japanese Garden (09:00 · ¥250) / Fukuoka Castle / Gokoku Shrine',
                    noteZh: '官網確認大濠公園日本庭園 09:00–17:00（最終入園 16:45，週一休→週日有開，¥250），就在 &LOCALS 步 2 分鐘處！',
                    noteEn: 'Ohori Japanese Garden opens 09:00–17:00 (last entry 16:45, closed Mon → OPEN Sun, ¥250), 2m walk from &LOCALS!',
                    mapsUrl: 'https://maps.app.goo.gl/H2nJG1RFTicEKKgP6',
                  },
                  {
                    time: '10:00',
                    titleZh: '西公園 / 光雲神社 / 中司孫太郎稻荷神社 → 11:00 今屋漢堡（西公園本店）',
                    titleEn: 'Nishi Park / Terumo & Neon Inari Shrines → 11:00 Imaya Hamburger',
                    noteZh: '參拜光雲神社＆霓虹賽博神社，吃 11:00 今屋漢堡（⚠️ 官網標示西公園本店為不定休，出發前看官方 IG；備案：六本松店或提早吃 ShinShin）。',
                    noteEn: 'Terumo & Inari Shrines + 11:00 Imaya Hamburger (⚠️ irregular closures — check IG!).',
                    badge: '⚠️ 本店不定休',
                    badgeTone: 'amber' as const,
                    mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
                  },
                  {
                    time: '12:30',
                    titleZh: '午餐：ShinShin 拉麵',
                    titleEn: 'Lunch: Hakata Ramen ShinShin',
                    noteZh: '依最新表單接續吃天神人氣 ShinShin 博多純情拉麵！',
                    noteEn: 'Per latest sheet: head to Tenjin for Hakata Ramen ShinShin!',
                    mapsUrl: 'https://maps.app.goo.gl/afS2UeiG7GcKgEyQ6',
                  },
                  {
                    time: '13:30–15:30',
                    titleZh: '天神地下街 / PARCO / Animate / Mandarake / 大丸 1F Buly（⏰ 15:30 離開！）',
                    titleEn: 'Tenjin Underground / PARCO / Animate / Mandarake / Buly Daimaru (Leave 15:30)',
                    noteZh: '最新表單註明「大丸 1F Buly、15:30 離開」，順路還可買地圖新增的「鳴門鯛燒本舖 福岡天神店」（10:00–23:00）！',
                    noteEn: 'Sheet note: Buly Daimaru 1F, depart 15:30 sharp (+ newly pinned Naruto Taiyaki Tenjin nearby!).',
                    badge: '15:30 離開',
                    badgeTone: 'indigo' as const,
                    mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
                  },
                  {
                    time: '15:45',
                    titleZh: '博多舊市街區（東長寺 ⚠️ 16:45 關 / 櫛田神社 / 川端商店街）',
                    titleEn: 'Hakata Old Town (Tochoji ⚠️ 16:45 close / Kushida Shrine / Kawabata Arcade)',
                    noteZh: '⚠️ 東長寺 16:45 關門請優先走！最新表單已移除博多運河城，逛完川端從容銜接 18:00 椒房庵！',
                    noteEn: '⚠️ Hit Tochoji before 16:45 close! Canal City removed per latest sheet, leaving clean buffer for 18:00 Shobouan.',
                    badge: '東長寺 16:45 關',
                    badgeTone: 'amber' as const,
                    mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
                  },
                ]),
      {
        time: '18:00',
        titleZh: '晚餐：博多 椒房庵（AMU Plaza 9F 明太子料理）',
        titleEn: 'Dinner: Hakata Shobouan (AMU Plaza 9F Mentaiko Cuisine)',
        noteZh: '久原本家茅乃舍旗艦明太子飯（官網 17:00–22:00 L.O. 21:00，無定休），務必事先預約！',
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
      '🚨 &LOCALS 大濠公園店（09:00–18:30）與大濠公園日本庭園（09:00–17:00）官網皆為 09:00 開門且週一休（週日有開），切勿 08:00 就去吹冷風！',
      '今屋漢堡西公園本店官網標示「不定休」，出門前看 IG；若遇公休可直接順吃六本松分店或 11:30 提早進天神 ShinShin 拉麵。',
    ],
    optionsEn: [
      '🚨 Both &LOCALS Ohori Park (09:00–18:30) and Ohori Japanese Garden (09:00–17:00) open at 09:00 (closed Mon → OPEN Sun) — do not arrive at 08:00!',
      'Imaya Nishi Park has irregular closures — check IG before going; Ropponmatsu branch or earlier ShinShin Ramen are instant backups.',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 5: 2/1 (一) Mon — Yufuin Day Trip + Maedaya Motsunabe
  // ---------------------------------------------------------------------------
  const day5: SashaDayPlan = {
    dayId: 'day-5',
    dayLabel: 'Day 5',
    dateLabel: '2/1（一）Mon',
    themeZh: isSasha
      ? '🍖 由布院慢活：由布釜飯心（豐後牛！）→ 湯之坪慢吃＋咖啡足湯發呆 → 由布院之森 → 前田屋牛腸鍋'
      : isErwin
        ? '⚔️ 由布院精選：釜飯心頭香 → 湯之坪精選 5 攤＆喝茶 → 15:00 COMICO → 金鱗湖 → 前田屋'
        : '🔥 由布院全制霸：釜飯心 → 湯之坪 10 攤＋花卉村 → 15:00 COMICO → 金鱗湖＆昭和館 → 前田屋',
    themeEn: isSasha
      ? '🍖 Slow Yufuin: Bungo Beef Pot Rice → Relaxed Yunotsubo Cafe & Footbath → Yufuin no Mori → Maedaya'
      : isErwin
        ? '⚔️ Curated Yufuin: Yufu Mabushi → 5 Yunotsubo Treats & Tea → 15:00 COMICO → Lake Kinrin → Maedaya'
        : '🔥 Full Yufuin: Yufu Mabushi → 10 Yunotsubo Spots → 15:00 COMICO → Lake Kinrin & Showa-kan → Maedaya',
    transitPillZh: '去：特急由布 1 號 07:45–10:04｜回：由布院之森 6 號 17:11–19:27（⏰ 1/1 09:00 搶票！）',
    transitPillEn: 'Out: Yufu No.1 (07:45–10:04) | Back: Yufuin no Mori No.6 (17:11–19:27 · Book Jan 1 09:00 TST!)',
    stops: [
      {
        time: '07:45–10:04',
        titleZh: '博多 → 由布院（特急由布 1 號，車上看風景補眠 2hr19）',
        titleEn: 'Hakata → Yufuin (Limited Express Yufu No.1)',
        noteZh: '提前預約指定席；10:04 抵達避開由布院之森 1 號人潮！（⚠️ 由布院觀光協會公告觀光辻馬車每年 1/1–3/1 冬季運休，出站直接拍由布岳！）',
        noteEn: 'Arrives 10:04 ahead of midday crowds (⚠️ Tsuji Basha carriage is on winter break Jan 1–Mar 1!).',
        badge: '1/1 09:00 搶票',
        badgeTone: 'rose',
        bookingUrl: 'https://kyushurailpass.jrkyushu.co.jp/reserve/',
        bookingLabelZh: 'JR 搶票入口',
      },
      {
        time: '10:15–12:15',
        titleZh:
          variant === 'ptl-official'
            ? '10:15 由布釜飯心抽號碼牌、拍由布岳 → 11:00 由布釜飯「心」／NaGoMi'
            : '🍖 10:15 搶抽「由布釜飯 心」頭香＋拍由布岳＆買 B-speak → 10:45 豐後牛釜飯三吃！',
        titleEn:
          variant === 'ptl-official'
            ? '10:15 Pull Ticket at Yufu Mabushi Shin & Mt. Yufu → 11:00 Yufu Mabushi Shin / NaGoMi'
            : '🍖 10:15 Pull 1st Ticket at Yufu Mabushi Shin + Mt. Yufu & B-speak → 10:45 Bungo Beef Lunch!',
        noteZh: '已同步移除冬季運休馬車！10:15 抽完第一輪號碼牌、拍由布岳並順買站前 B-speak＆Carandonel 可麗露，10:45 免排 1 小時舒服吃大分豐後牛／鰻魚／地雞釜飯三吃（⚠️ 僅收現金）。',
        noteEn: 'Winter-suspended carriage removed! Pull 1st-seating ticket, snap Mt. Yufu, grab B-speak & enjoy Bungo beef claypot rice (⚠️ CASH ONLY).',
        badge: '免排隊・僅現金',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/7MGD4p9sW5SZRpau9',
      },
      ...(isSasha
        ? [
            {
              time: '12:30–16:15',
              titleZh: '🍖【超慢活 3.5H】湯之坪街道挑 4–5 攤慢慢吃 ＋ 咖啡廳／站內足湯放空 1.5H！',
              titleEn: '🍖 Ultra-Slow 3.5hr Yunotsubo: Pick 4–5 Treats + 1.5hr Cafe / Footbath Rest!',
              noteZh: '不用趕著走到最遠的金鱗湖＆美術館！輕鬆挑 4–5 家最愛：Milch 半熟起司蛋糕、金賞可樂餅、柚子胡椒炸雞、5toku 抹茶、橡子共和國，留 1.5 小時找間由布院咖啡廳（或回車站月台泡 ¥200 足湯看山！）發呆到上車！',
              noteEn: 'Skip the long hike to Lake Kinrin & museums! Savor 4–5 favorite snacks + 1.5hr at a cozy cafe or Yufuin Station footbath!',
              badge: '放空 1.5H・免趕路',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/Yo273t6ZMWW8jQvR9',
            },
          ]
        : isErwin
          ? [
              {
                time: '12:20–14:45',
                titleZh: '⚔️ 湯之坪街道（精選 5 大名店慢逛 ＋ 找咖啡廳坐下休 40 分！）',
                titleEn: '⚔️ Curated Yunotsubo Street (5 Favorite Stops + 40m Tea Break!)',
                noteZh: '精選 Carandonel 可麗露、Milch 半熟起司、金賞可樂餅、柚子胡椒炸雞、5toku 抹茶／橡子共和國，不每家都排隊，留出 40 分坐下喝熱茶！',
                noteEn: 'Pick your top 5 treats & leave 40m to sit down with hot tea before COMICO.',
                badge: '喝茶休 40 分',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/Yo273t6ZMWW8jQvR9',
              },
              {
                time: '15:00–16:40',
                titleZh: '⚔️ 先進 COMICO ART MUSEUM（⚠️ 16:00 截止）→ 金鱗湖散步（跳過昭和館）',
                titleEn: '⚔️ COMICO ART MUSEUM FIRST (⚠️ 16:00 Last Entry) → Lake Kinrin',
                noteZh: '隈研吾建築＋奈良美智＆草間彌生（隔週三休→週一開，15:00 入場最穩，自備耳機聽免費語音導覽）→ 16:00 散步金鱗湖，16:40 走大馬路返車站快 5 分！',
                noteEn: 'Kengo Kuma architecture + Nara & Kusama (16:00 last entry!) → 16:00 Lake Kinrin → main road back to station.',
                badge: '16:00 最終入場',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/5FCisREC2vivV5Ha7',
                bookingUrl: 'https://reserva.be/comicoartmuseumyufuin',
                bookingLabelZh: 'COMICO 預約',
              },
            ]
          : [
              {
                time: '12:20–14:55',
                titleZh: '🔥 湯之坪街道 ＆ 湯布院花卉村（10 大名店一路吃逛全制霸！）',
                titleEn: '🔥 Yunotsubo Street & Floral Village (Full 10-Spot Food & Ghibli Trail)',
                noteZh: 'B-speak → Carandonel → Milch 起司蛋糕布丁 → 金賞可樂餅 → 鞠智銅鑼燒 → 咖哩麵包 → 香菇廚房 → 柚子胡椒炸雞 → 5toku 抹茶 → 橡子共和國！',
                noteEn: 'B-speak → Carandonel → Milch → Kinsho Croquette → CUCUCHI → Curry Bread → Shiitake → Karaage → 5toku → Ghibli!',
                mapsUrl: 'https://maps.app.goo.gl/Yo273t6ZMWW8jQvR9',
              },
              {
                time: '15:00–16:45',
                titleZh: '🔥 COMICO ART MUSEUM（⚠️ 16:00 最終入場！）→ 金鱗湖 ＆ 湯布院昭和館',
                titleEn: '🔥 COMICO ART MUSEUM (⚠️ 16:00 Last Entry) → Lake Kinrin & Showa-kan',
                noteZh: '先逛 COMICO（隈研吾＋奈良美智＆草間彌生，自備耳機聽免費導覽）→ 15:50 逛金鱗湖＆昭和館 → 16:45 改走站前大馬路返車站省 5 分不塞人！',
                noteEn: 'Museum first before 16:00 cutoff → Lake Kinrin & Showa-kan → main road walk back.',
                badge: '16:00 最終入場',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/5FCisREC2vivV5Ha7',
                bookingUrl: 'https://reserva.be/comicoartmuseumyufuin',
                bookingLabelZh: 'COMICO 預約',
              },
            ]),
      {
        time: '17:11–19:27',
        titleZh: '由布院 → 博多（由布院之森 6 號・車上吃甜點休息！）',
        titleEn: 'Yufuin → Hakata (Yufuin no Mori No.6)',
        noteZh: '搭人氣綠色觀光列車悠閒返博多（可在車上吃剛買的 B-speak 生乳捲！）。⏰ 2/1 乘車 → 1/1（五）09:00 台灣時間準時開搶！',
        noteEn: 'Scenic green resort train back to Hakata! ⏰ Opens Jan 1 (Fri) 09:00 Taiwan time!',
        badge: '全車指定席',
        badgeTone: 'emerald',
      },
      {
        time: '20:00',
        titleZh: '晚餐：前田屋牛腸鍋 總本店（離飯店走 8 分！）',
        titleEn: 'Dinner: Hakata Motsunabe Maedaya Sohonten (8m walk from hotel)',
        noteZh: '19:27 抵博多後從筑紫口步 6 分直達！4.7★ 味噌牛腸鍋（平日 17:00–00:00 LO 23:00，無公休），吃完步 8 分直接回飯店躺平！',
        noteEn: '6m walk from Chikushi Exit! Open till 24:00 (LO 23:00); 8m walk back to FFFFFF HOTEL.',
        badge: '務必預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/cdH7nsrmsiLyRrnv8',
        bookingUrl: 'https://motsunabe-maedaya.com/',
        bookingLabelZh: '前田屋官網預約',
      },
    ],
    optionsZh: [
      '搶票關鍵日提醒：2/1（一）由布院之森 6 號＆特急由布 1 號於 **2027/1/1（五）09:00 台灣時間** 準時開搶！',
    ],
    optionsEn: [
      'Booking date alert: JR Kyushu tickets for Feb 1 (Mon) open Jan 1 (Fri) at 09:00 Taiwan time!',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 6: 2/2 (二) Tue — Yanagawa Kotatsu Boat + Dazaifu + Yatai
  // ---------------------------------------------------------------------------
  const day6: SashaDayPlan = {
    dayId: 'day-6',
    dayLabel: 'Day 6',
    dateLabel: '2/2（二）Tue',
    themeZh: isSasha
      ? '🍖 睡飽搭柳川暖桌船 → 本吉屋慢吃鰻魚 1.5H → 太宰府表參道點心＋星巴克休息＋一蘭 → 屋台'
      : isErwin
        ? '⚔️ 柳川暖桌船＋本吉屋 → 太宰府天滿宮／光明禪寺／點心 → 計程車上竈門神社 → 一蘭（屋台彈性）'
        : isRain
          ? '☔ 柳川暖桌船＋沖端本吉屋 → 太宰府天滿宮＆表參道 4 大點心＆一蘭 → 中洲／天神屋台'
          : '🔥 柳川暖桌船＋本吉屋 → 太宰府全攻略（天滿宮・光明禪寺・4 點心・竈門・一蘭）→ 中洲＆天神屋台',
    themeEn: isSasha
      ? '🍖 Relaxed Yanagawa Kotatsu Boat + 1.5hr Unagi → Flat Dazaifu Snacks, Cafe & Ichiran → Yatai'
      : isErwin
        ? '⚔️ Yanagawa Boat + Motoyoshiya → Dazaifu Tenmangu & Snacks → 5m Taxi Kamado Shrine → Ichiran (Yatai Optional)'
        : 'Yanagawa Kotatsu Boat + Unagi → Dazaifu (Tenmangu, Komyozen-ji, Snacks, Kamado & Ichiran) → Yatai',
    transitPillZh: '西鐵福岡（天神）站窗口買「太宰府・柳川觀光套票」→ 柳川 → 二日市 → 太宰府 → 市區',
    transitPillEn: 'Nishitetsu Tenjin Counter: Buy Dazaifu & Yanagawa Sightseeing Ticket → Yanagawa → Dazaifu → City',
    stops: [
      {
        time: isSasha ? '08:15–09:40' : '07:40–09:20',
        titleZh: isSasha
          ? '🍖【多睡 35 分】博多 → 西鐵天神買套票 → 西鐵柳川 → 09:50 冬季暖桌船'
          : '博多 → 西鐵天神買套票 → 西鐵柳川 → 09:30 柳川冬季暖桌船',
        titleEn: 'Hakata → Nishitetsu Tenjin (Buy Pass) → Yanagawa Heated Kotatsu Boat',
        noteZh: '西鐵福岡（天神）站窗口買「太宰府・柳川觀光套票」；坐進冬季限定暖桌遊船聽船夫唱民謠 70 分鐘，完全不用走路超療癒！',
        noteEn: 'Buy the Dazaifu & Yanagawa Sightseeing Ticket at Tenjin counter, then cruise 70m in a heated kotatsu boat!',
      },
      {
        time: '11:00',
        titleZh: '午餐：元祖本吉屋 沖端店（11:00–15:00 ⚠️ 僅現金；隔壁若松屋 2/2 恐休）',
        titleEn: 'Lunch: Ganso Motoyoshiya Okinohata (11:00–15:00 ⚠️ Cash Only; Wakamatsuya likely closed 1st Tue)',
        noteZh: '下船步 1 分剛好 11:00 開門慢慢享用百年蒸籠鰻魚飯（官網 11:00–15:00 L.O. 14:30，週一休→週二開，⚠️ 僅收現金）！⚠️ 隔壁「若松屋」官網定休每週三＋第 1、3 週二（Google Maps 漏標週二），2/2 恐公休，出發前看 wakamatuya.com 月曆；吃完搭免費接駁車或計程車 8 分返柳川站。',
        noteEn: 'Official 11:00–15:00 (LO 14:30), closed Mon → OPEN Tue, ⚠️ CASH ONLY. Wakamatsuya closes 1st/3rd Tue (omitted on Google Maps!).',
        badge: '⚠️ 僅現金／若松屋恐休',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/iiVZ5gfTHnJr5udY8',
      },
      ...(isSasha
        ? [
            {
              time: '14:30–16:50',
              titleZh: '🍖【平地慢逛 2.5H】太宰府天滿宮 ＋ 表參道 4 大點心 ＋ 隈研吾星巴克休息！',
              titleEn: '🍖 Flat 2.5hr Dazaifu: Tenmangu + 4 Snacks + Kengo Kuma Starbucks Break!',
              noteZh: '砍掉竈門神社轉車＆光明禪寺！平緩逛完太宰府天滿宮，把梅枝餅、天山甘王草莓大福（⚠️ 17:00 關先買！）、YAMAYA BASE 明太子法棍、福太郎仙貝全吃一輪，再去隈研吾木構星巴克坐著休息 45 分！',
              noteEn: 'Skip Kamado uphill! Enjoy Tenmangu, all 4 Omotesando snacks (grab Tenzan before 17:00!) & a 45m rest at Kengo Kuma Starbucks!',
              badge: '平地不爬山・咖啡休',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/PquVei6hJeU3DHD1A',
            },
          ]
        : [
            {
              time: '14:00',
              titleZh: '太宰府天滿宮 ＆ 光明禪寺 ＋ 表參道 4 大點心（先買天山 17:00 關！）',
              titleEn: 'Dazaifu Tenmangu & Komyozen-ji + 4 Omotesando Snacks',
              noteZh: '13:00–14:00 西鐵柳川→二日市→太宰府！參拜天滿宮＆光明禪寺（枯山水庭園禁拍）＋ 梅枝餅、天山草莓大福（⚠️ 17:00 關先買！）、YAMAYA BASE、福太郎仙貝！',
              noteEn: 'Tenmangu, Komyozen-ji (no garden photos) + Umegae-mochi, Tenzan Amaou Daifuku (closes 17:00!), YAMAYA BASE & Fukutaro!',
              badge: '天山 17:00 關',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/PquVei6hJeU3DHD1A',
            },
            ...(isRain
              ? []
              : [
                  {
                    time: '15:50',
                    titleZh: '寶滿宮 竈門神社（3 人共乘計程車 5 分直上省 20 分！）',
                    titleEn: 'Homangu Kamado Shrine (5m Shared Taxi Saves 20m!)',
                    noteZh: '營業至 18:00；太宰府站前 3 人共乘計程車 5 分直達（每人約 ¥300，免等班距長的社區巴士！）。',
                    noteEn: 'Open till 18:00; 3-pax taxi (5m, ~¥300/pax) beats waiting for the local bus!',
                    badge: '計程車 5 分',
                    badgeTone: 'indigo' as const,
                    mapsUrl: 'https://maps.app.goo.gl/DMQdoDJt76P5djod7',
                  },
                ]),
          ]),
      {
        time: '17:00',
        titleZh: '太宰府一蘭拉麵（五角形合格碗）→ 18:00 搭西鐵返市區',
        titleEn: 'Ichiran Dazaifu Sando (Pentagonal Gokaku Bowl) → 18:00 Back to City',
        noteZh: '就在太宰府站前（營業至 19:00），吃碗限定五角合格拉麵暖身後直接上車！',
        noteEn: 'Right outside Dazaifu Station (open till 19:00) before the 18:00 Nishitetsu ride back.',
        mapsUrl: 'https://maps.app.goo.gl/VEbPWxiEuTuo5pm28',
      },
      {
        time: '19:00',
        titleZh: isErwin
          ? '⚔️ 彈性晚餐：中洲／天神屋台體驗（累了可直接回飯店周邊吃宵夜早休！）'
          : '晚餐：中洲屋台、天神屋台（烤串・關東煮・拉麵）',
        titleEn: isErwin
          ? '⚔️ Optional Dinner: Nakasu/Tenjin Yatai (Or Early Hotel Rest!)'
          : 'Dinner: Nakasu Yatai & Tenjin Yatai',
        noteZh: '吹著河風吃博多屋台烤串、關東煮、炒拉麵（⚠️ 務必準備日圓現金！若明天要 07:50 退房衝 08:30 Sabataro 記得別逛太晚）。',
        noteEn: 'Iconic Fukuoka street stalls (⚠️ bring JPY cash!).',
        badge: '⚠️ 備現金',
        badgeTone: 'amber',
      },
    ],
    optionsZh: [
      '若松屋出發前確認：可先看 wakamatuya.com 的 2027 年 2 月行事曆，但 2/2 預期照例公休，直接衝「元祖本吉屋 沖端店」最穩！',
    ],
    optionsEn: [
      'Wakamatsuya check: confirm Feb 2027 calendar on wakamatuya.com, otherwise go straight to Motoyoshiya Okinohata with cash!',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 7: 2/3 (三) Wed — Grand Finale Eats, Lopia Haul & Return Flights
  // ---------------------------------------------------------------------------
  const day7: SashaDayPlan = {
    dayId: 'day-7',
    dayLabel: 'Day 7',
    dateLabel: '2/3（三）Wed',
    themeZh: isSasha
      ? '🍖 睡飽退房 → 10:00 Full Full 預約外帶 → 11:00 海木預約外帶 → 12:00 武藏黑毛和牛 → Lopia 掃貨＆咖啡'
      : isErwin
        ? '⚔️ 07:50 先退房寄行李 → 08:30 Sabataro → 10:00 Full Full 預約外帶（跳住吉）→ 11:00 海木 → 12:00 武藏 → 3H 掃貨'
        : '🔥 07:50 先退房寄行李 → 08:30 Sabataro → 10:00 Full Full → 10:30 住吉神社 → 11:00 海木 → 12:00 武藏 → AMU/阪急＋Lopia',
    themeEn: isSasha
      ? '🍖 Sleep-In Check-Out → 10:00 Full Full → 11:00 Kaiboku → 12:00 Musashi Wagyu → Lopia & Cafe → Airport'
      : isErwin
        ? '⚔️ 07:50 Check-Out & Bag Drop → 08:30 Sabataro → 10:00 Full Full → 11:00 Kaiboku → 12:00 Musashi → 3hr Shopping'
        : '🔥 07:50 Check-Out & Bag Drop → 08:30 Sabataro → 10:00 Full Full → 10:30 Sumiyoshi → 11:00 Kaiboku → 12:00 Musashi → Lopia',
    transitPillZh: '⏰ 07:50 先退房＋筑紫口 2F 寄行李（¥1,000/件至 20:00）→ 08:30 Sabataro 吃完無縫接 10:00 Full Full！→ 17:00 往機場',
    transitPillEn: '⏰ 07:50 Check-Out & Chikushi 2F Bag Drop (¥1,000/pc till 20:00) → 08:30 Sabataro → 10:00 Full Full → 17:00 Airport',
    stops: [
      {
        time: isSasha ? '09:15' : '07:50',
        titleZh: isSasha
          ? '🍖 睡飽退房 → 博多站筑紫口 2F 寄行李（免早起衝 08:30＆跳住吉神社！）'
          : '退房整理行李 → 博多站筑紫口 2F 寄放行李（⏰ 務必先寄再去吃 08:30 Sabataro！）',
        titleEn: isSasha
          ? '🍖 Sleep-In Check-Out & Bag Drop at Hakata Chikushi 2F'
          : '07:50 Check-Out & Bag Drop at Hakata Chikushi 2F (Before 08:30 Sabataro!)',
        noteZh: isSasha
          ? '睡到自然醒慢慢收行李，10:00 前退房！行李放博多站筑紫口置物櫃（滿櫃上筑紫口樓梯 2F 左手邊人工寄放，¥1,000/件不看體積至 20:00！）。'
          : '⚠️ Sabataro 08:30 場次吃 60 分到 09:30，必須 07:50 先退房寄放行李再出發，吃完才能無縫搭地鐵接 10:00 Full Full！滿櫃直接上「筑紫口樓梯 2F 左手邊人工寄放 ¥1,000/件至 20:00」！',
        noteEn: 'Drop bags at Chikushi lockers or 2F top-of-stairs LEFT manned storage (¥1,000/pc till 20:00) BEFORE 08:30 Sabataro so you hit 10:00 Full Full seamlessly!',
        badge: isSasha ? '筑紫口 2F 寄行李' : '先寄行李不折返',
        badgeTone: 'indigo',
      },
      ...(!isSasha
        ? [
            {
              time: '08:30–09:30',
              titleZh: '✨ 早餐：Sabataro（鯖太郎・週三雙保險必開！）',
              titleEn: '✨ Breakfast: Sabataro (Guaranteed OPEN Wed!)',
              noteZh: '已同步最新表單從 Day 4 移至週三 08:30（週三 100% 營業！）。TableCheck 預約 08:30 場次（60 分至 09:30），吃完搭地鐵 15 分剛好 09:50 抵祇園取 10:00 Full Full！',
              noteEn: 'Moved from Sun to guaranteed-open Wed 08:30! 60m seating finishes 09:30 → 15m subway arrives ~09:50 right at Full Full!',
              badge: 'TableCheck 預約',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/mLPyAhJnvfgUrZBD8',
              bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
              bookingLabelZh: 'Sabataro 預約',
            },
          ]
        : []),
      {
        time: '10:00',
        titleZh: 'The Full Full Hakata（預約外帶！現烤明太子法國麵包）',
        titleEn: 'The Full Full Hakata (Pre-Order Takeout · Fresh Mentai France)',
        noteZh: '官網確認 10:00–19:00（❌週二休→週三有開！），先預約外帶 10:00 準時領取熱騰騰明太子法棍免現場苦排！',
        noteEn: 'Opens 10:00 (closed Tue → OPEN Wed!). Pre-order takeout so you grab crispy Mentai France right at 10:00 without waiting!',
        badge: '預約外帶',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/BwnZ8eap2V1u5h9AA',
      },
      ...(!isSasha && !isErwin
        ? [
            {
              time: '10:30',
              titleZh: '住吉神社（日本三大住吉・買限量相撲御守）',
              titleEn: 'Sumiyoshi Shrine (Historic Shrine & Sumo Charms)',
              noteZh: '取完 Full Full 順路散步 10 分參拜千年住吉神社，逛完直接往渡邊通海木（11:00 取餐）一路向西不走回頭路！',
              noteEn: '10m stroll from Full Full to Sumiyoshi Shrine, then continue west straight to Kaiboku for 11:00 pickup!',
              mapsUrl: 'https://maps.app.goo.gl/SaTtVKoJKyNZeDMY9',
            },
          ]
        : []),
      {
        time: '11:00',
        titleZh: 'だしいなり 海木（預約外帶！渡邊通爆汁高湯豆皮壽司）',
        titleEn: 'Dashi Inari Kaiboku (Pre-Order Takeout · Broth-Soaked Inari Sushi)',
        noteZh: '官網 kaiboku.jp 營業 11:00–15:00（當日預約 10:00 起受理、售完即收；❌週日＆假日休→週三有開！），11:00 準時預約外帶取餐！',
        noteEn: 'Official hours 11:00–15:00 (same-day pre-order from 10:00, closed Sun & holidays → OPEN Wed!). Pick up pre-order right at 11:00!',
        badge: '預約外帶',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/o7zwn4TgWcPzfY829',
      },
      {
        time: '12:00',
        titleZh: isSasha
          ? '🍖 壓軸吃肉肉：武藏黑毛和牛（天神店・距海木僅步 6 分！）'
          : '壓軸午餐：武藏黑毛和牛（天神店・官網預約）',
        titleEn: 'Finale Lunch: Musashi Kuroge Wagyu (Tenjin · Reserve Online)',
        noteZh: '11:30–15:00（L.O. 14:30，兩店皆週二休→週三有開！），天神店離海木步行僅 6 分且支援官網預約，吃完搭七隈線直返博多最順！',
        noteEn: 'Opens 11:30 (open Wed!). Tenjin branch is a 6m walk from Kaiboku & takes online booking!',
        badge: '務必預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/wTJZ78vbfkuHNzNC9',
        bookingUrl: 'https://tenjintanyamusashi.owst.jp/',
        bookingLabelZh: '武藏天神預約',
      },
      {
        time: isSasha || isErwin ? '13:30–16:30' : '13:45–16:30',
        titleZh: isSasha
          ? '🍖【整整 3H 不趕】博多阪急＆Lopia 輕鬆採買 ＋ 咖啡廳坐著整理行李！'
          : '博多車站周邊（AMU Plaza / 阪急 95 折）＋ Yodobashi 4F Lopia 超市掃貨',
        titleEn: 'Hakata AMU Plaza / Hankyu (5% OFF) + Yodobashi 4F Lopia Supermarket',
        noteZh: '博多阪急領外國人 95 折券＋筑紫口 Yodobashi 4F「Lopia 超市」（⚠️ 僅收日圓現金！買零食／草莓／伴手禮超便宜），時間超充裕還能坐下來喝杯咖啡再領行李！',
        noteEn: 'Hakata Hankyu (5% OFF guest coupon) + Yodobashi 4F Lopia Supermarket (⚠️ CASH ONLY!).',
        badge: '⚠️ Lopia 僅現金',
        badgeTone: 'rose',
      },
      {
        time: '17:00 → 19:55 / 20:55',
        titleZh: '前往福岡機場 → 返台（高雄 BR119 19:55／台北 BR101 20:55）',
        titleEn: 'Head to Fukuoka Airport → BR119 (KHH 19:55) & BR101 (TPE 20:55)',
        noteZh: '16:30 領行李、17:00 出發（三人共乘計程車 15 分直達國際線 3F 最輕鬆），託運前先辦 2026/11 新制退稅查驗！',
        noteEn: 'Collect bags 16:30 → depart 17:00 (15m taxi straight to Int’l 3F). Clear Tax-Free before bag drop!',
        badge: '退稅先查驗',
        badgeTone: 'emerald',
      },
    ],
    optionsZh: [
      isSasha
        ? '🍖 莎夏版最後提醒：若真的超想吃 Sabataro，記得 07:50 先退房寄行李再去吃 08:30 場次，09:30 吃完剛好接 10:00 Full Full 預約外帶！'
        : '⚠️ 最後一天提醒：① 務必 07:50 先退房寄行李再出發吃 08:30 Sabataro，才不會折返飯店趕不上 10:00 Full Full；② Lopia 超市不收海外信用卡，記得留足日圓現金！',
    ],
    optionsEn: [
      '⚠️ Final-day tips: Check out & drop bags at 07:50 BEFORE 08:30 Sabataro so you reach 10:00 Full Full on time; Lopia Hakata is CASH ONLY!',
    ],
  };

  return [day1, day2, day3, day4, day5, day6, day7];
}

function buildPlainTextExport(variant: PlanVariantMeta, days: SashaDayPlan[]): string {
  const lines: string[] = [
    `《無垢巨人遊福岡之旅》福岡・日田 7 天 6 夜 — ${variant.emoji} ${variant.nameZh}`,
    `📅 2027/1/28（四）– 2/3（三）｜🏨 FFFFFF HOTEL（博多站南 2-13-1，入住 16:00–22:00／退房 10:00）`,
    `🗺️ Google Maps 100 地標清單：${GROUP_GOOGLE_MAPS_LIST_URL}`,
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
  lines.push('• Day 4 🚨 &LOCALS 大濠公園店＆大濠日本庭園皆為官網 09:00 開門（別 08:00 去白等 1H！）');
  lines.push('• 搶票：1/1（五）09:00 台灣時間搶 2/1 由布院之森 6 號＆特急由布 1 號');
  lines.push('• Day 2 晚：帶護照去博多站 JR 西日本售票機領隔天山陽新幹線外國人單程票（¥1,600）');
  lines.push('• 現金店家：想夫戀、唐戶市場、由布釜飯心、元祖本吉屋沖端店（11:00–15:00）、屋台、Lopia 超市');
  lines.push('• Day 7 行李：07:50 先退房放筑紫口樓梯上 2F 左手邊人工寄放（¥1,000/件至 20:00），再出發吃 08:30 Sabataro！');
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
  const [variantId, setVariantId] = useState<PlanVariantId>('erwin-susume');
  const [copied, setCopied] = useState(false);

  const aotTiers = PLAN_VARIANTS.filter((v) => v.group === 'aot-tier');
  const utilityModes = PLAN_VARIANTS.filter((v) => v.group === 'utility');
  const activeVariant = PLAN_VARIANTS.find((v) => v.id === variantId) ?? aotTiers[1];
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

  const tierTheme = (id: PlanVariantId, selected: boolean) => {
    if (!selected) {
      return 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50';
    }
    if (id === 'sasha-meat') {
      return 'border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-400/50 shadow-xs';
    }
    if (id === 'erwin-susume') {
      return 'border-amber-500 bg-amber-50/90 ring-2 ring-amber-400/50 shadow-xs';
    }
    return 'border-rose-500 bg-rose-50/90 ring-2 ring-rose-400/50 shadow-xs';
  };

  const tierPillBadge = (id: PlanVariantId) => {
    if (id === 'sasha-meat') return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (id === 'erwin-susume') return 'bg-amber-100 text-amber-900 border-amber-300';
    return 'bg-rose-100 text-rose-900 border-rose-300';
  };

  const tierIcon = (id: PlanVariantId) => {
    if (id === 'sasha-meat') return <Coffee className="h-3.5 w-3.5 text-emerald-700" />;
    if (id === 'erwin-susume') return <Shield className="h-3.5 w-3.5 text-amber-700" />;
    return <Flame className="h-3.5 w-3.5 text-rose-700" />;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Refined Google-Doc-Style Paper Header */}
      <section className="rounded-3xl border border-stone-200 bg-gradient-to-br from-stone-50 via-white to-amber-50/40 p-5 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 border border-amber-300 px-3 py-0.5 text-[11px] font-extrabold text-amber-900 tracking-wide">
              <Utensils className="h-3.5 w-3.5" />
              {t(
                'PURE TITAN FUKUOKA TRIP · 3 ATTACK ON TITAN PACING TIERS',
                '無垢巨人遊福岡之旅 · 優化動線＋三種緊湊度版本任你切！',
                lang
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900">
              {t(
                'Pure Titan Fukuoka Trip — The Paths to Liberty',
                '《無垢巨人遊福岡之旅》福岡・日田 7 天 6 夜精華版',
                lang
              )}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
              {t(
                'Built on your official-verified, route-optimized itinerary — choose your exact pace from Sasha Meat-Lover (relaxed) to Erwin Susume (balanced) to Eren Rumbling (all-in)!',
                '以已官網核對＆零折返優化後的《Path to Liberty》為基礎，提供 🍖 莎夏吃肉肉版（最悠閒）→ ⚔️ 艾爾文速速咩版（均衡）→ 🔥 艾連地鳴版（全制霸）三種節奏一鍵切換！',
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
              {t('100-Pin Maps', '100 地標地圖', lang)}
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
              'Primary-Source Verified Catches (Already Fixed in All 3 Pacing Editions!):',
              '最新同步＋官網雙重核對後的關鍵防雷提醒（下方 3 大節奏版本皆已避開！）：',
              lang
            )}
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] sm:text-xs leading-relaxed">
            <li>
              <strong>🚨 最新抓到！Day 4（1/31 日）&LOCALS 大濠公園店：</strong>最新表單寫 08:00，但官網實查 <strong>09:00–18:30（週一休→週日開）</strong>，隔壁大濠日本庭園也是 <strong>09:00 開園</strong>，千萬別 08:00 去白等 1 小時！另<strong>今屋西公園本店</strong>為<strong>不定休</strong>，出發前看 IG（備案：六本松店／ShinShin）。
            </li>
            <li>
              <strong>Day 5（2/1 一）由布院：</strong>表單已移除冬季運休馬車並提前 COMICO（最終入場 16:00），超順！提醒 2/1 乘車之由布院之森搶票日為 <strong>2027/1/1（五）09:00 台灣時間</strong>！
            </li>
            <li>
              <strong>Day 6 柳川 ＆ Day 7 動線銜接：</strong>若松屋第 1/3 週二恐休 → 鎖定隔壁 <strong>元祖本吉屋 沖端店（11:00–15:00 ⚠️ 僅現金）</strong>；Day 7 既已改排 <strong>08:30 Sabataro</strong>（週三必開！），務必 <strong>07:50 先退房寄行李再去吃</strong>，09:30 吃完才能無縫銜接 <strong>10:00 Full Full 預約外帶 → 11:00 海木預約外帶 → 12:00 武藏天神</strong>！
            </li>
          </ul>
        </div>

        {/* Interactive 3-Tier Attack on Titan Pacing Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-stone-900">
              <Sparkles className="h-4 w-4 text-amber-600" />
              {t(
                'Choose Your Intensity Tier (Relaxed → Balanced → Full Rumbling):',
                '切換行程緊湊度（由悠閒 → 均衡 → 火力全開依序遞增）：',
                lang
              )}
            </span>
            <span className="text-[11px] font-bold text-stone-500">
              {t('All 3 use verified zero-backtrack routing', '三版皆為零折返優化＋零公休地雷', lang)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aotTiers.map((v) => {
              const selected = v.id === variantId;
              return (
                <button
                  key={v.id}
                  onClick={() => setVariantId(v.id)}
                  className={`text-left rounded-2xl border p-3.5 transition cursor-pointer space-y-2 flex flex-col justify-between ${tierTheme(v.id, selected)}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${tierPillBadge(v.id)}`}
                      >
                        {tierIcon(v.id)}
                        {t(v.intensityLabelEn ?? '', v.intensityLabelZh ?? '', lang)}
                      </span>
                      {v.stopsPerDayZh && (
                        <span className="text-[10px] font-bold text-stone-500">
                          {v.stopsPerDayZh}
                        </span>
                      )}
                    </div>
                    <div className="text-base font-black text-stone-900">
                      {v.emoji} {t(v.nameEn, v.nameZh, lang)}
                    </div>
                    <p className="text-[11px] leading-relaxed text-stone-700">
                      {t(v.taglineEn, v.taglineZh, lang)}
                    </p>
                  </div>
                  <div
                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold leading-snug ${
                      selected
                        ? 'bg-white/95 text-stone-800 border border-stone-200/80'
                        : 'bg-stone-100/90 text-stone-600'
                    }`}
                  >
                    {t(v.diffHighlightEn, v.diffHighlightZh, lang)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Secondary Utility Modes (Original Sheet Mirror & Rainy-Day Indoor) */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-stone-500">
              {t('Reference & Backup Modes:', '其他對照／備案模式：', lang)}
            </span>
            {utilityModes.map((u) => {
              const selected = u.id === variantId;
              return (
                <button
                  key={u.id}
                  onClick={() => setVariantId(u.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                    selected
                      ? 'border-stone-900 bg-stone-900 text-white shadow-xs'
                      : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50'
                  }`}
                >
                  <span>{u.emoji}</span>
                  <span>{t(u.nameEn, u.nameZh, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Mode Banner */}
      <div className="rounded-2xl border border-stone-200 bg-stone-900 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-black">
          <span className="text-base">{activeVariant.emoji}</span>
          <span>
            {t('Currently Viewing:', '目前檢視版本：', lang)}{' '}
            {t(activeVariant.nameEn, activeVariant.nameZh, lang)}
          </span>
        </div>
        <span className="text-stone-300 text-[11px] font-medium">
          {t(activeVariant.bestForEn, activeVariant.bestForZh, lang)}
        </span>
      </div>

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
              想夫戀炒麵、唐戶市場、由布釜飯心、元祖本吉屋沖端店（11:00–15:00）、屋台、<strong>Day 7 Lopia 超市</strong>皆以現金為主（巨人咖啡為完全無現金）。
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
