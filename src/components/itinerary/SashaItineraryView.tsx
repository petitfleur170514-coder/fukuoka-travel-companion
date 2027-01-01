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
  Flame,
  Coffee,
  Shield,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { t } from '../../logic/i18n';
import { GROUP_GOOGLE_MAPS_LIST_URL } from '../../logic/maps';

const HEALTH_CHECK_XLSX_URL = `${import.meta.env.BASE_URL}downloads/The_Paths_to_Liberty_行程健檢與優化版.xlsx?v=2.9.5-jr-card-rule`;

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
    taglineZh: '肉、釜飯、鰻魚、和牛、明太子與 MAPPA 巨人展全保留！直接精簡表單「灰底選配」項目，每天多留 1.5–2H 睡飽喝咖啡！',
    taglineEn: 'All flagship eats & MAPPA Expo kept! Trims gray optional items so every meal, exhibition, and coffee break is truly relaxed.',
    bestForZh: '美食＋巨人朝聖為王、想睡飽、絕不鐵腿、每站至少停留 90–120 分鐘',
    bestForEn: 'Food & AoT-first travelers who want sleep-ins, cafe breaks, and zero rushing',
    diffHighlightZh: 'Day 3 渡輪來回（跳選配館）；Day 4 柳川鰻魚＋平地太宰府（跳竈門）；Day 5 湯之坪慢吃（跳 COMICO／昭和館）；Day 6 睡飽跳大濠→今屋→MAPPA 15週年展→ShinShin 炒飯→椒房庵；Day 7 睡飽→舊市街＆領麵包海木→武藏和牛',
    diffHighlightEn: 'Day 3 ferry round-trip; Day 4 flat Dazaifu; Day 5 relaxed Yunotsubo; Day 6 sleep-in → Imaya → MAPPA Expo → ShinShin → Shobouan; Day 7 sleep-in → Old Town/Full Full/Kaiboku → Musashi Wagyu',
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
    taglineZh: '精準戰術推進！保留全部必吃＋MAPPA 15 週年展＋最高價值名景（小倉城／大濠庭園／COMICO／竈門／舊市街），自動避開武藏週二休＆椒房庵 15:30 L.O.！',
    taglineEn: 'Tactical balance: keeps every flagship meal, MAPPA Expo & top landmarks while fixing Musashi Tue closure & Shobouan 15:30 L.O.!',
    bestForZh: '想兼顧「巨人朝聖＋經典名景＋必吃名店」又不想鐵腿，每站穩留 60–90 分鐘',
    bestForEn: 'Best all-around balance of AoT/MAPPA, iconic sights, flagship meals, and comfortable pacing',
    diffHighlightZh: 'Day 3 渡輪返門司港省 1H；Day 4 柳川週日兩家鰻魚全開＋竈門計程車；Day 5 COMICO＋金鱗湖；Day 6 09:00 &LOCALS→今屋→13:00 MAPPA 展→16:30 ShinShin 炒飯→天神→19:45 椒房庵；Day 7 08:30 Sabataro→舊市街兵分兩路→12:30 武藏天神',
    diffHighlightEn: 'Day 3 ferry saves 1hr; Day 4 Sun unagi (both open!) + Kamado taxi; Day 6 09:00 &LOCALS → MAPPA → ShinShin → Shobouan; Day 7 Sabataro → Old Town split → Musashi Wagyu',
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
    taglineZh: '含所有「灰底選配」在內 100% 全部踏平！自動對調「Day 6 椒房庵 ↔ Day 7 武藏和牛」避開週二公休與 15:30 L.O.，零折返全制霸！',
    taglineEn: 'Conquer 100% of main + gray optional items with zero-backtrack routing and automatic closure/L.O. fixes!',
    bestForZh: '體力滿格、連灰底選配都不願放過，用最順動線與零公休攻略全清單',
    bestForEn: 'High-energy travelers who want 100% of every main + optional stop with zero closed-day traps',
    diffHighlightZh: 'Day 3 走 780m 海底隧道全收；Day 4 柳川＋太宰府＋竈門＋一蘭＋屋台；Day 6 09:00 &LOCALS→大濠→今屋→13:00 MAPPA 展→16:30 ShinShin 炒飯→天神→19:45 椒房庵；Day 7 Sabataro→舊市街兵分兩路→12:30 武藏天神→運河城→Lopia',
    diffHighlightEn: 'Day 3 full tunnel walk; Day 4 full Yanagawa+Dazaifu; Day 6 &LOCALS → MAPPA → ShinShin → Tenjin → Shobouan; Day 7 Sabataro → Old Town split → Musashi → Canal City → Lopia',
  },
  {
    id: 'ptl-official',
    group: 'utility',
    emoji: '📋',
    nameZh: 'Path to Liberty 原始對照版',
    nameEn: 'Original Sheet Mirror',
    taglineZh: '100% 呈現最新表單時間、灰底選配與順序，並在實查有週二公休／15:30 L.O.／09:00 開門處標註紅標警示',
    taglineEn: 'Exact mirror of your latest spreadsheet (incl. gray optionals) with verified red caveat badges inline',
    bestForZh: '直接核對最新 Google Sheet 差異與抓雷點',
    bestForEn: 'Direct 1-to-1 reference against your latest sheet',
    diffHighlightZh: '同步 12/29 最新表單：Day 4↔6 對調、新增 MAPPA 15 週年展，並紅標示警 Day 6 武藏週二休＆Day 7 15:30 椒房庵撞 L.O.！',
    diffHighlightEn: '12/29 sheet mirror: Day 4↔6 swap, MAPPA Expo added, plus red alerts for Musashi Tue closure & Shobouan 15:30 L.O.!',
  },
  {
    id: 'ptl-rain-relaxed',
    group: 'utility',
    emoji: '☔',
    nameZh: '雨天室內備案版',
    nameEn: 'Rainy-Day Indoor Plan',
    taglineZh: '遇雨或寒流直接切換：渡輪、中洲川端站直結 MAPPA 美術館、有頂川端商店街、運河城與天神地下街無縫銜接',
    taglineEn: 'Rain-proof flow: ferries, subway-linked MAPPA museum, covered Kawabata Arcade, Canal City & Tenjin Underground',
    bestForZh: '下雨天、強風或低溫備用',
    bestForEn: 'Rainy or freezing weather fallback',
    diffHighlightZh: 'Day 3 渡輪往返；Day 4 免上竈門山坡；Day 6 &LOCALS 室內湖景→地鐵直結 MAPPA 展→地下街＆椒房庵；Day 7 川端有頂棚→全室內運河城＆武藏和牛',
    diffHighlightEn: 'Day 3 ferry; Day 4 flat Dazaifu; Day 6 indoor &LOCALS → subway-linked MAPPA Expo → Tenjin Underground; Day 7 covered Kawabata & indoor Canal City',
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
    transitPillZh: '高速巴士「ひた号」（去程確認 06:31／07:46・回程時刻表 17:20／18:00・刷 IC 卡）＋ ⏳ 10:00–14:00 方案 ② 包車（已送出申請）',
    transitPillEn: 'Hita-go Bus (Out 06:31/07:46 · Back 17:20/18:00) + ⏳ 10:00–14:00 Course ② Taxi (Submitted)',
    stops: [
      {
        time: '07:46–09:30',
        titleZh: '博多巴士總站 3F 34 號月台 → 日田巴士總站（確認 06:31／07:46 時刻表・車上補眠！）',
        titleEn: 'Hakata Bus Terminal 3F Gate 34 → Hita Bus Terminal (Confirm 06:31/07:46 Schedule)',
        noteZh: '出發前先確認時刻表（06:31、07:46），刷交通 IC 卡（Suica / Nimoca）上車補眠！09:30 抵站從容拍里維兵長銅像＋案內所領集章冊，準備 10:00 上包車！',
        noteEn: 'Confirm 06:31/07:46 schedule, tap IC card & nap; at 09:30 snap Levi statue & grab Stamp Booklet before 10:00 taxi.',
        mapsUrl: 'https://maps.app.goo.gl/UpXp9Q94EcvAkpBE8',
      },
      {
        time: '10:00–14:00',
        titleZh: '⏳ 已送出申請：進擊的巨人 4H 包車方案 ②（3 人 ¥22,800・終點 ANNEX）',
        titleEn: '⏳ Submitted: 4-Hour AoT Sightseeing Taxi Course ② (3 pax ¥22,800 · Drop-off ANNEX)',
        noteZh: '已送出日田市觀光協會方案 ② 預約申請（待協會回信確認！）：① 大山水壩（EMA 銅像）→ ② 田來原美麗森林（「あの丘の木」）→ ③ HITA 博物館本館（門票 ¥500 另付）→ ④ 14:00 於 HITA 博物館 ANNEX（門票 ¥700 另付・可刷卡）下車，距想夫戀僅 0.6km！',
        noteEn: 'Course ② submitted via Hita Tourist Association (awaiting email confirmation): Oyama Dam → Tree on the Hill → HITA Museum Main (¥500) → finish 14:00 at ANNEX (¥700, 0.6km to Sofuren)!',
        badge: '⏳ 已送申請・待確認',
        badgeTone: 'indigo',
        mapsUrl: 'https://maps.app.goo.gl/6wxzmSp2SsCnDq25A',
        bookingUrl: 'https://oidehita.com/shingeki21',
        bookingLabelZh: '日田包車頁面',
      },
      {
        time: '14:15',
        titleZh: '午餐：日田炒麵（想夫戀 總本店）',
        titleEn: 'Lunch: Hita Yakisoba (Sofuren Flagship)',
        noteZh: '全日營業無午休（11:00–21:00）！諫山創高中打工聖地，酥脆焦香鐵板炒麵配冰水超爽，留足 70 分慢慢吃（⚠️ 官網確認僅收現金）。',
        noteEn: 'Open continuously 11:00–21:00! Crispy iron-griddle yakisoba where Hajime Isayama worked (⚠️ CASH ONLY).',
        badge: '⚠️ 僅現金',
        badgeTone: 'rose',
        mapsUrl: 'https://maps.app.goo.gl/L94j16mHXd8ynRAu6',
      },
      ...(isSasha
        ? [
            {
              time: '15:30–17:10',
              titleZh: '🍖【悠閒放空 1.5H】進擊的日田咖啡店吹暖氣喝咖啡（豆田町自由選逛）',
              titleEn: '🍖 Relaxed 1.5hr Cafe Break: Attack on Hita Cafe (Mamedamachi Optional)',
              noteZh: '不趕著逛豆田町＆大原八幡宮（需爬石階），吃完炒麵直接進站旁「進擊的日田咖啡店」（營業至 18:00，⚠️ 完全無現金店）整理戰利品！💡 若想買巨人聯名御守（全 5 款 ¥2,000 現金），吃完想夫戀步 7 分先順去大原八幡宮（🚨 授与所 16:00 關窗）！',
              noteEn: 'Skip rushing through Mamedamachi! Relax 1.5hr at Attack on Hita Cafe (⚠️ cashless only, closes 18:00), then catch the 17:20 (or 18:00) bus!',
              badge: '放空 1.5H・無現金',
              badgeTone: 'indigo' as const,
              mapsUrl: 'https://maps.app.goo.gl/no7TgMvg1yrwVHfK7',
            },
          ]
        : isErwin
          ? [
              {
                time: '15:10–15:30',
                titleZh: '⛩️【灰底選配】大原八幡宮（進擊的巨人聯名御守・全 5 款 ¥2,000！）',
                titleEn: '⛩️ [Optional] Ohara Hachimangu (AoT Collab Omamori · 5 Designs ¥2,000!)',
                noteZh: '距想夫戀本店步 7–8 分超順路！全 5 款巨人聯名御守（進擊的日田／艾連／里維／艾爾文／米卡莎，各 ¥2,000・⚠️ 僅收現金）。🚨 授与所 16:00 準時關窗（12:00–13:00 午休），吃完炒麵順去最穩！（參道需爬石階）',
                noteEn: '7–8m walk east of Sofuren! 5 AoT omamori designs (¥2,000 each, ⚠️ CASH ONLY). 🚨 Amulet office (授与所) closes 16:00 sharp (12–13 break)!',
                badge: '🚨 16:00 關・僅現金',
                badgeTone: 'rose' as const,
                mapsUrl: 'https://www.google.com/maps/place/Ohara+Hachimangu/@33.3203861,130.9453282,17z/data=!3m1!4b1!4m6!3m5!1s0x35416a1b809fa3a7:0x7e5a79bc5c8ad78c!8m2!3d33.3203861!4d130.9453282!16s%2Fg%2F120x0td1',
              },
              {
                time: '15:35–16:25',
                titleZh: '⚔️ 豆田町老街（精選主街 55 分散策）',
                titleEn: '⚔️ Mamedamachi Historic Street (Curated 55m Stroll)',
                noteZh: '只逛最精華的江戶白牆老街主幹道買伴手禮，不貪多走深巷，16:25 輕鬆轉進咖啡廳！',
                noteEn: 'Focus on the scenic Edo main street for souvenirs, then head to the cafe at 16:25.',
                mapsUrl: 'https://maps.app.goo.gl/yjjDCmr5C1f8RGBb9',
              },
              {
                time: '16:30–17:10',
                titleZh: '進擊的日田咖啡店（坐下喘氣！）→ 17:20–19:00 巴士返博多（備用 18:00）',
                titleEn: 'Attack on Hita Cafe (Rest!) → 17:20–19:00 Bus Back (Alt 18:00)',
                noteZh: '就在日田站旁（營業至 18:00，⚠️ 完全無現金店），喝飲料整理集章戰利品，零折返搭 17:20 巴士（想多留 40 分也可改搭 18:00 班次！）！',
                noteEn: 'Right by Hita Station (⚠️ cashless only, closes 18:00) — rest before the 17:20 (or 18:00) bus back!',
                badge: '時刻表 17:20／18:00',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/no7TgMvg1yrwVHfK7',
              },
            ]
          : [
              {
                time: '15:10–15:30',
                titleZh: '⛩️【灰底選配】大原八幡宮（進擊的巨人聯名御守・全 5 款 ¥2,000！）',
                titleEn: '⛩️ [Optional] Ohara Hachimangu (AoT Collab Omamori · 5 Designs ¥2,000!)',
                noteZh: '12/30 新表灰底選配！距想夫戀本店步 7–8 分超順路！全 5 款巨人聯名御守（各 ¥2,000・⚠️ 僅收現金）。🚨 社務所／授与所 16:00 準時關窗（12:00–13:00 午休），排 15:10 最保險！',
                noteEn: 'NEW 12/30 Sheet gray optional! 7–8m walk from Sofuren; 5 AoT omamori (¥2,000 each, ⚠️ CASH ONLY). 🚨 Amulet office closes 16:00 sharp (12–13 break)!',
                badge: '🚨 16:00 關・僅現金',
                badgeTone: 'rose' as const,
                mapsUrl: 'https://www.google.com/maps/place/Ohara+Hachimangu/@33.3203861,130.9453282,17z/data=!3m1!4b1!4m6!3m5!1s0x35416a1b809fa3a7:0x7e5a79bc5c8ad78c!8m2!3d33.3203861!4d130.9453282!16s%2Fg%2F120x0td1',
              },
              {
                time: '15:35–17:10',
                titleZh: '豆田町老街 ＆ 進擊的日田咖啡店 → 17:20–19:00 返博多（時刻表 17:20、18:00）',
                titleEn: 'Mamedamachi Historic Street & Attack on Hita Cafe → 17:20–19:00 Bus Back',
                noteZh: '漫步九州小京都江戶老街＋站旁「進擊的日田咖啡店」（營業至 18:00，⚠️ 完全無現金店），接著搭 17:20–19:00（備用 18:00）高速巴士返博多！',
                noteEn: 'Mamedamachi stroll + Attack on Hita Cafe (⚠️ cashless only, closes 18:00) → 17:20–19:00 (or 18:00) bus back.',
                badge: '時刻表 17:20／18:00',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/yjjDCmr5C1f8RGBb9',
              },
            ]),
      {
        time: '19:05',
        titleZh: '博多車站一次領好明天「山陽新幹線」來回實體票',
        titleEn: 'Pick Up Tomorrow’s Round-Trip Sanyo Shinkansen Tickets',
        noteZh: '19:00 抵博多站後立刻去「JR 西日本綠色售票機」領外國人單程車票（¥1,600，⚠️ 務必攜帶護照！來回一次領好免隔天排隊）。',
        noteEn: 'JR West Green Machine at Hakata Station — ¥1,600 foreigner one-way ticket (⚠️ BRING PASSPORT!).',
        badge: '⚠️ 帶護照領票',
        badgeTone: 'amber',
      },
      {
        time: '19:30',
        titleZh: isSasha
          ? '🍖 肉肉晚餐：橫政烤牛舌（大名厚切炭烤牛舌！）'
          : '晚餐：橫政烤牛舌（牛たん焼専門店 橫政 Yokomasa）',
        titleEn: 'Dinner: GyutanYaki Senmonten Yokomasa (Thick-Cut Beef Tongue)',
        noteZh: '大名區人氣厚切烤牛舌（週五營業至 22:00，即使搭 18:00 巴士 19:40 抵博多也完全吃得到！），圓滿結束熱血巨人日！',
        noteEn: 'Thick-cut charcoal beef tongue in Daimyo (open Fri till 22:00)!',
        mapsUrl: 'https://maps.app.goo.gl/yHdxxKfXeKfnwH586',
      },
    ],
    optionsZh: [
      '必帶裝備：調查兵團披風、拍照娃娃、L 型資料夾（裝貼紙／明信片）、日圓現金（想夫戀／大原八幡宮巨人御守 ¥2,000）＋ 信用卡（ANNEX／巨人咖啡）＋ 護照（晚上領山陽新幹線票）。',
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
  // DAY 4: 1/31 (日) Sun — Yanagawa Kotatsu Boat (+Ninja Boatman) + Dazaifu + Yatai
  // ---------------------------------------------------------------------------
  const day4: SashaDayPlan = {
    dayId: 'day-4',
    dayLabel: 'Day 4',
    dateLabel: '1/31（日）Sun',
    themeZh: isSasha
      ? '🍖 睡飽搭柳川暖桌船（或忍者船夫）→ 週日兩家鰻魚全開！→ 平地太宰府＋星巴克休息 → 屋台'
      : isErwin
        ? '⚔️ 柳川暖桌船（含忍者船夫攻略）＋ 鰻魚飯 → 太宰府天滿宮＆點心 → 竈門計程車（選配）→ 屋台'
        : isRain
          ? '☔ 柳川暖桌船＋沖端鰻魚飯 → 太宰府表參道 4 大點心＆一蘭 → 中洲／天神屋台'
          : '🔥 柳川暖桌船（含忍者船夫）＋ 週日全開鰻魚飯 → 太宰府全制霸（含選配竈門／一蘭）→ 屋台',
    themeEn: isSasha
      ? '🍖 Sleep-In Yanagawa Boat + Sunday Unagi (Both Open!) → Flat Dazaifu Snacks & Cafe → Yatai'
      : isErwin
        ? '⚔️ Yanagawa Boat (+Ninja Boatman Guide) & Unagi → Dazaifu + Optional Kamado Taxi → Yatai'
        : 'Yanagawa Kotatsu Boat (+Ninja Guide) & Unagi → Dazaifu (Tenmangu, Komyozen-ji, Snacks · Opt Kamado/Ichiran) → Yatai',
    transitPillZh: '西鐵福岡（天神）→ 西鐵柳川 → 二日市 → 太宰府（⚠️ 西鐵 ¥3,620 套票不含忍者船夫伯舟観光！）',
    transitPillEn: 'Nishitetsu Tenjin → Yanagawa → Futsukaichi → Dazaifu (⚠️ Nishitetsu Pass does NOT include Ninja Boatman Hakushu Kanko!)',
    stops: [
      {
        time: isSasha ? '08:15–09:45' : '07:40–09:20',
        titleZh: isSasha
          ? '🍖【多睡 35 分】博多 → 西鐵柳川 → 冬季暖桌船（含 🥷 忍者船夫預約攻略！）'
          : '博多 → 西鐵天神 → 西鐵柳川 → 09:30 柳川冬季暖桌遊船（含 🥷 忍者船夫攻略！）',
        titleEn: 'Hakata → Nishitetsu Yanagawa → Winter Kotatsu Boat (+🥷 Ninja Boatman Guide)',
        noteZh:
          '🥷 忍者船夫解答：網路爆紅跳橋表演為「伯舟観光」獨有（40 分周遊＋無煙電熱暖桌船，龜之井飯店柳川 1F 報到，可於官網／Klook／KKday 預約約 ¥1,600–¥2,200）——⚠️ 西鐵「太宰府・柳川觀光套票（¥3,620）」不含伯舟観光！要看忍者船夫請刷 IC 卡＋另訂伯舟；買西鐵套票則搭套票內含的 70 分傳統暖桌船直抵沖端！',
        noteEn:
          '🥷 Ninja Boatman Guide: Run EXCLUSIVELY by Hakushu Kanko (40m loop + electric kotatsu at Kamenoi Hotel Yanagawa 1F; book via hakusyukankou.com / Klook / KKday ~¥1,600–¥2,200) — NOT included in the ¥3,620 Nishitetsu Pass! Use IC card + Hakushu for Ninja, OR Nishitetsu Pass for the 70m one-way boat.',
        badge: '🥷 忍者船夫＝伯舟観光',
        badgeTone: 'indigo',
        bookingUrl: 'https://hakusyukankou.com/zh-tw/top_zh_tw/',
        bookingLabelZh: '伯舟観光官網',
      },
      {
        time: '11:00',
        titleZh: '🎉 午餐：元祖本吉屋 沖端店 ／ 若松屋（調到週日兩家全開！）',
        titleEn: '🎉 Lunch: Ganso Motoyoshiya Okinohata / Wakamatsuya (BOTH OPEN Sunday!)',
        noteZh:
          '把柳川調來 1/31（週日）大成功！「元祖本吉屋 沖端店」（官網 11:00–15:00 L.O. 14:30，週一休，⚠️ 僅收現金）與「若松屋」（週三＋第 1、3 週二休）週日兩家都正常營業任選！吃完搭接駁車或計程車 8 分返柳川站。',
        noteEn:
          'Swapping to Sun 1/31 solves the Tuesday closure! Both Motoyoshiya Okinohata (11:00–15:00 LO 14:30, ⚠️ CASH ONLY) & Wakamatsuya are OPEN Sun!',
        badge: '週日兩家全開・備現金',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/iiVZ5gfTHnJr5udY8',
      },
      ...(isSasha
        ? [
            {
              time: '14:30–17:15',
              titleZh: '🍖【平地慢逛 2.5H】太宰府天滿宮 ＋ 表參道 4 大點心 ＋ 隈研吾星巴克休息！',
              titleEn: '🍖 Flat 2.5hr Dazaifu: Tenmangu + 4 Snacks + Kengo Kuma Starbucks Break!',
              noteZh:
                '直接精簡灰底選配的竈門神社＆一蘭（不爬山不趕車）！平地吃齊梅枝餅、天山甘王草莓大福（⚠️ 17:00 關先買！）、YAMAYA BASE 明太子法棍、福太郎仙貝，再坐隈研吾星巴克休息 45 分，17:30 輕鬆返市區！',
              noteEn:
                'Skips gray optional Kamado uphill & Ichiran! Enjoy Tenmangu, all 4 Omotesando snacks (Tenzan before 17:00!) & a 45m Starbucks break.',
              badge: '精簡選配・不爬山',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/PquVei6hJeU3DHD1A',
            },
          ]
        : [
            {
              time: '14:00',
              titleZh: '太宰府天滿宮 ＆ 光明禪寺 ＋ 表參道 4 大點心（先買天山 17:00 關！）',
              titleEn: 'Dazaifu Tenmangu & Komyozen-ji + 4 Omotesando Snacks',
              noteZh:
                '13:00–14:00 西鐵柳川→二日市→太宰府！參拜天滿宮＆光明禪寺（庭園禁拍）＋ 梅枝餅、天山草莓大福（⚠️ 17:00 關先買！）、YAMAYA BASE、福太郎仙貝／烤飯糰！',
              noteEn:
                'Tenmangu, Komyozen-ji (no garden photos) + Umegae-mochi, Tenzan Amaou Daifuku (closes 17:00!), YAMAYA BASE & Fukutaro!',
              badge: '天山 17:00 關',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/PquVei6hJeU3DHD1A',
            },
            ...(isRain
              ? []
              : [
                  {
                    time: '16:00',
                    titleZh: '【灰底選配】寶滿宮 竈門神社（3 人共乘計程車 5 分直上省 20 分！）',
                    titleEn: '[Optional] Homangu Kamado Shrine (5m Shared Taxi Saves 20m!)',
                    noteZh:
                      '表單標為灰底選配，若體力充裕直接從太宰府站前 3 人共乘計程車 5 分直達（每人約 ¥300，營業至 18:00）；累了可直接略過！',
                    noteEn:
                      'Marked gray optional on sheet — hop a 5m shared taxi (~¥300/pax, open till 18:00) or skip if tired!',
                    badge: '灰底選配・計程車 5 分',
                    badgeTone: 'slate' as const,
                    mapsUrl: 'https://maps.app.goo.gl/DMQdoDJt76P5djod7',
                  },
                ]),
            {
              time: '17:00',
              titleZh: '【灰底選配】太宰府一蘭拉麵（五角形合格碗）→ 18:00 西鐵返市區',
              titleEn: '[Optional] Ichiran Dazaifu Sando (Pentagonal Bowl) → 18:00 Back to City',
              noteZh:
                '表單標為灰底選配，就在太宰府站前（開至 19:00），想留胃口給屋台可直接略過提早搭西鐵返博多／天神！',
              noteEn:
                'Marked gray optional right outside Dazaifu Station (open till 19:00) — skip to save room for Yatai!',
              badge: '灰底選配',
              badgeTone: 'slate' as const,
              mapsUrl: 'https://maps.app.goo.gl/VEbPWxiEuTuo5pm28',
            },
          ]),
      {
        time: '19:00',
        titleZh: '晚餐：中洲屋台、天神屋台（未選攤・烤串／關東煮／拉麵）',
        titleEn: 'Dinner: Nakasu Yatai & Tenjin Yatai (Stall TBD)',
        noteZh:
          '體驗福岡靈魂屋台（⚠️ 務必準備日圓現金！明天 Day 5 早上 07:45 搭特急由布號去由布院，記得別逛太晚早點回飯店補眠）。',
        noteEn:
          'Iconic Fukuoka street stalls (⚠️ bring JPY cash! Early 07:45 train to Yufuin tomorrow).',
        badge: '⚠️ 備現金',
        badgeTone: 'amber',
      },
    ],
    optionsZh: [
      '🥷 忍者船夫決策：想看跳橋表演選「伯舟観光」（Klook／KKday 預售約 ¥1,600，40 分無煙電熱暖桌船，西鐵柳川站轉公車或計程車 8 分至龜之井飯店 1F）；想一票到底走 70 分長程選「西鐵太宰府・柳川套票 ¥3,620」。',
    ],
    optionsEn: [
      '🥷 Ninja Boatman choice: Book Hakushu Kanko (~¥1,600 Klook/KKday, 40m electric kotatsu at Kamenoi Hotel 1F) + IC card, OR buy Nishitetsu ¥3,620 Pass for the standard 70m boat.',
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
      ? '🍖 由布院慢活：由布釜飯心（豐後牛！）→ 湯之坪慢吃＋足湯發呆（跳選配館）→ 由布院之森 → 前田屋'
      : isErwin
        ? '⚔️ 由布院精選：釜飯心頭香 → 湯之坪精選 5 攤＆喝茶 → 15:00 COMICO（選配）→ 金鱗湖 → 前田屋'
        : '🔥 由布院全制霸：釜飯心 → 湯之坪 10 攤＋花卉村 → COMICO（選配）→ 金鱗湖＆昭和館（選配）→ 前田屋',
    themeEn: isSasha
      ? '🍖 Slow Yufuin: Bungo Beef Pot Rice → Relaxed Yunotsubo Cafe & Footbath → Yufuin no Mori → Maedaya'
      : isErwin
        ? '⚔️ Curated Yufuin: Yufu Mabushi → 5 Yunotsubo Treats & Tea → 15:00 COMICO → Lake Kinrin → Maedaya'
        : '🔥 Full Yufuin: Yufu Mabushi → 10 Yunotsubo Spots → COMICO → Lake Kinrin & Showa-kan → Maedaya',
    transitPillZh: '✅ 車票已訂！去：特急由布 1 號 07:45–10:04｜回：由布院之森（BOX）6 號 17:17–19:27（編號 68106・3車2番ABC・🚨 帶 Costco 實體卡！）',
    transitPillEn: '✅ BOOKED! Out: Yufu No.1 (07:45–10:04) | Back: Yufuin no Mori (BOX) No.6 (17:17–19:27 · Ref 68106 · Car 3 Seat 2ABC · 🚨 Costco Physical Card!)',
    stops: [
      {
        time: '07:45–10:04',
        titleZh: '博多 → 由布院（特急由布 1 號，車上看風景補眠 2hr19）',
        titleEn: 'Hakata → Yufuin (Limited Express Yufu No.1)',
        noteZh:
          '✅ 車票已訂！10:04 抵達由布院避開人潮！🚨 領票限會員本人，備妥本人「Costco 實體信用卡」＋預約編號＋註冊電話末 4 碼「6509」（092-753-6509），至博多站認明「JR 九州（紅色標誌・在來線）」指定席售票機（04:30–23:20）或綠色窗口（04:30–23:30）取票！',
        noteEn: '✅ BOOKED! Arrives 10:04 ahead of crowds! Pick up at Hakata JR KYUSHU (RED logo) machine (04:30–23:20) or counter (04:30–23:30) with member-named physical Costco card + phone last 4: 6509!',
        badge: '✅ 已訂・帶 Costco 卡',
        badgeTone: 'emerald',
        bookingUrl: 'https://www.jrkyushu.co.jp/railway/netyoyaku/receive/',
        bookingLabelZh: 'JR 九州領票說明',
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
        noteZh:
          '10:15 抽完第一輪號碼牌、拍由布岳並順買站前 B-speak＆Carandonel 可麗露，10:45 免排 1 小時舒服吃大分豐後牛／鰻魚／地雞釜飯三吃（⚠️ 僅收現金）。',
        noteEn:
          'Pull 1st-seating ticket, snap Mt. Yufu, grab B-speak & enjoy Bungo beef claypot rice (⚠️ CASH ONLY).',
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
              noteZh:
                '直接精簡灰底選配的 COMICO＆昭和館，也不用趕路奔遠端！挑最愛的 Milch 半熟起司、金賞可樂餅、柚子胡椒炸雞、5toku 抹茶、橡子共和國，留 1.5 小時坐咖啡廳或回月台泡 ¥200 足湯發呆！',
              noteEn:
                'Skips gray optional COMICO & Showa-kan! Savor 4–5 favorite snacks + 1.5hr at a cozy cafe or Yufuin Station footbath!',
              badge: '放空 1.5H・精簡選配',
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
                noteZh:
                  '精選 Carandonel 可麗露、Milch 半熟起司、金賞可樂餅、柚子胡椒炸雞、5toku 抹茶／橡子共和國，留出 40 分坐下喝熱茶！',
                noteEn: 'Pick your top 5 treats & leave 40m to sit down with hot tea before COMICO.',
                badge: '喝茶休 40 分',
                badgeTone: 'indigo' as const,
                mapsUrl: 'https://maps.app.goo.gl/Yo273t6ZMWW8jQvR9',
              },
              {
                time: '15:00–16:40',
                titleZh: '⚔️【灰底選配】先進 COMICO（⚠️ 16:00 截止）→ 金鱗湖散步（跳過昭和館）',
                titleEn: '⚔️ [Optional] COMICO ART MUSEUM FIRST (⚠️ 16:00 Last Entry) → Lake Kinrin',
                noteZh:
                  '隈研吾建築＋奈良美智＆草間彌生（隔週三休→週一開，15:00 入場最穩，自備耳機聽免費導覽）→ 16:00 散步金鱗湖，16:40 走大馬路返車站快 5 分！',
                noteEn:
                  'Kengo Kuma architecture + Nara & Kusama (16:00 last entry!) → 16:00 Lake Kinrin → main road back to station.',
                badge: '灰底選配・16:00 截止',
                badgeTone: 'slate' as const,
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
                noteZh:
                  'B-speak → Carandonel → Milch 起司蛋糕布丁 → 金賞可樂餅 → 鞠智銅鑼燒 → 咖哩麵包 → 香菇廚房 → 柚子胡椒炸雞 → 5toku 抹茶 → 橡子共和國！',
                noteEn:
                  'B-speak → Carandonel → Milch → Kinsho Croquette → CUCUCHI → Curry Bread → Shiitake → Karaage → 5toku → Ghibli!',
                mapsUrl: 'https://maps.app.goo.gl/Yo273t6ZMWW8jQvR9',
              },
              {
                time: '15:00–16:45',
                titleZh: '🔥【灰底選配】COMICO（⚠️ 16:00 截止！）→ 金鱗湖 ＆ 湯布院昭和館【灰底選配】',
                titleEn: '🔥 [Optional] COMICO (⚠️ 16:00 Last Entry) → Lake Kinrin & [Optional] Showa-kan',
                noteZh:
                  '先逛 COMICO（隈研吾＋奈良美智＆草間彌生，自備耳機聽免費導覽）→ 15:50 逛金鱗湖＆昭和館 → 16:45 走站前大馬路返車站省 5 分！',
                noteEn: 'Museum first before 16:00 cutoff → Lake Kinrin & Showa-kan → main road walk back.',
                badge: '灰底選配・16:00 截止',
                badgeTone: 'slate' as const,
                mapsUrl: 'https://maps.app.goo.gl/5FCisREC2vivV5Ha7',
                bookingUrl: 'https://reserva.be/comicoartmuseumyufuin',
                bookingLabelZh: 'COMICO 預約',
              },
            ]),
      {
        time: '17:17–19:27',
        titleZh: '✅ 已訂：由布院 → 博多「特急ゆふいんの森（BOX）6号」3号車 2番ABC！',
        titleEn: '✅ CONFIRMED: Yufuin → Hakata Yufuin no Mori (BOX) No.6 · Car 3 Seat 2ABC!',
        noteZh:
          '✅ 予約番号：68106｜2027/02/01 17:17 発→19:27 着｜禁煙指定席（BOX 包廂座：3号車 2番ABC）｜大人 3 人 ¥16,800（168pt・Costco 實體卡・1/1 10:01 預約）！🚨 取票 3 重點（限會員本人）：① 售票機插本人 Costco 實體卡＋編號 68106＋電話末 4 碼「6509」（092-753-6509）；② 博多站認明「JR 九州（紅色標誌）」售票機（04:30–23:20）／綠窗（04:30–23:30）；③ 領票前可線上無限改，領出後僅能改「同日同區間」1 次，確認 2/1 定案再提早領！',
        noteEn: '✅ Ref 68106 · 2027/02/01 17:17→19:27 · Non-smoking BOX Car 3 Seat 2ABC · 3 Adults ¥16,800 (168pt, Costco Card)! 🚨 Pickup (member-only): (1) Physical Costco card + Ref 68106 + phone last 4: 6509; (2) Hakata JR KYUSHU RED logo (Machine 04:30–23:20 / Counter 04:30–23:30); (3) Only 1 same-day/same-route edit once printed — print early only after plans are locked!',
        badge: '✅ 編號 68106・BOX 3車2ABC',
        badgeTone: 'emerald',
        bookingUrl: 'https://www.jrkyushu.co.jp/railway/netyoyaku/receive/',
        bookingLabelZh: '領票詳細說明',
      },
      {
        time: '20:00',
        titleZh: '晚餐：前田屋牛腸鍋 總本店（離飯店走 8 分！）',
        titleEn: 'Dinner: Hakata Motsunabe Maedaya Sohonten (8m walk from hotel)',
        noteZh:
          '19:27 抵博多後從筑紫口步 6 分直達！4.7★ 味噌牛腸鍋（平日 17:00–00:00 LO 23:00，無公休），吃完步 8 分直接回飯店躺平！',
        noteEn: '6m walk from Chikushi Exit! Open till 24:00 (LO 23:00); 8m walk back to FFFFFF HOTEL.',
        badge: '務必預約',
        badgeTone: 'amber',
        mapsUrl: 'https://maps.app.goo.gl/cdH7nsrmsiLyRrnv8',
        bookingUrl: 'https://motsunabe-maedaya.com/',
        bookingLabelZh: '前田屋官網預約',
      },
    ],
    optionsZh: [
      '✅ 由布院之森（BOX）6 號（予約番号 68106｜3号車 2番ABC｜17:17→19:27｜¥16,800）取票 3 細節：① 機台插本人名義 Costco 實體卡＋編號 68106＋註冊電話末 4 碼 6509（092-753-6509）；② 博多站認明「JR 九州（紅色標誌・在來線）」售票機（04:30–23:20）／綠窗（04:30–23:30）；③ 領票前可線上無限改，領出後僅能改「同日同區間」1 次，確認 2/1 行程人數定案再提早領！',
    ],
    optionsEn: [
      '✅ Yufuin no Mori (BOX) 6 (Ref 68106 · Car 3 Seat 2ABC · 17:17→19:27 · ¥16,800): (1) Machine needs member-named physical Costco card + Ref 68106 + phone last 4: 6509; (2) Use Hakata JR KYUSHU RED logo (04:30–23:20 machine / 04:30–23:30 counter); (3) Only 1 same-day/same-route edit once printed — collect early only once plans are finalized!',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 6: 2/2 (二) Tue — Ohori & Nishi Park + MAPPA 15th Anniversary Expo + ShinShin + Shobouan Dinner!
  // ---------------------------------------------------------------------------
  const day6: SashaDayPlan = {
    dayId: 'day-6',
    dayLabel: 'Day 6',
    dateLabel: '2/2（二）Tue',
    themeZh: isSasha
      ? '🍖 睡飽跳大濠選配 → 11:00 今屋 → 13:00 MAPPA 15 週年展（巨人地鳴！）→ 16:30 ShinShin 炒飯 → 回飯店歇 → 椒房庵'
      : isErwin
        ? '⚔️ 09:00 &LOCALS＆庭園 → 西公園今屋 → 13:00 MAPPA 15 週年展 → 16:30 ShinShin 炒飯 → 天神 → 19:45 椒房庵（避武藏週二休！）'
        : isRain
          ? '☔ 09:00 &LOCALS 室內湖景 → 地鐵直結 MAPPA 15 週年展 → ShinShin 炒飯 → 天神地下街 → 椒房庵'
          : variant === 'ptl-official'
            ? '📋 原表對照：08:00 &LOCALS（🚨 09:00 開！）→ 今屋 → MAPPA 展 → ShinShin 炒飯 → 天神 → 🚨 20:00 武藏（週二公休！）'
            : '🔥 09:00 &LOCALS＆大濠全收 → 西公園今屋 → 13:00 MAPPA 15 週年展 → 16:30 ShinShin 炒飯 → 天神 → 19:45 椒房庵（對調避公休！）',
    themeEn: isSasha
      ? '🍖 Sleep-In → Imaya → 13:00 MAPPA 15th Expo (AoT Rumbling!) → 16:30 ShinShin Fried Rice → Rest → Shobouan'
      : variant === 'ptl-official'
        ? '📋 Sheet Mirror: 08:00 &LOCALS (🚨 opens 09:00) → Imaya → MAPPA Expo → ShinShin → Tenjin → 🚨 20:00 Musashi (CLOSED TUE!)'
        : 'Ohori & Nishi Park Imaya → 13:00 MAPPA 15th Expo! → 16:30 ShinShin (Fried Rice) → Tenjin → 19:45 Shobouan Dinner',
    transitPillZh: '福岡地下鐵空港線（🎨 MAPPA 展於中洲川端 6 號出口直結！🚨 武藏週二公休→優化三版已改吃無公休的椒房庵！）',
    transitPillEn: 'Fukuoka Subway Kuko Line (🎨 MAPPA Expo at Nakasu-Kawabata Exit 6! 🚨 Musashi closed Tue → swapped to Shobouan!)',
    stops: [
      ...(isSasha
        ? [
            {
              time: '10:15–11:55',
              titleZh: '🍖【睡飽跳過大濠灰底選配！】西公園（光雲／稻荷神社）→ 11:00 今屋漢堡',
              titleEn: '🍖 Sleep-In (Skip Optional Ohori) → Nishi Park Shrines → 11:00 Imaya Hamburger',
              noteZh:
                '直接略過表單灰底選配的 &LOCALS＆大濠公園，多睡 1.5 小時充飽電！11:00 開門第一輪搶吃今屋漢堡（⚠️ 本店不定休，出發前看 IG；若休直接提早去吃 ShinShin！）。',
              noteEn:
                'Skips gray optional Ohori stops so you sleep in 1.5h! Eat right at 11:00 Imaya opening (⚠️ irregular closures — check IG!).',
              badge: '多睡 1.5H・精簡選配',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
            },
          ]
        : variant === 'ptl-official'
          ? [
              {
                time: '08:00',
                titleZh: '【灰底選配】早餐：&LOCALS 大濠公園店 🚨 官網 09:00 才開門！',
                titleEn: '[Optional] Breakfast: &LOCALS Ohori Park 🚨 Official Hours Open 09:00!',
                noteZh:
                  '🚨 表單填 08:00，但官網（andlocals.jp）實際 09:00–18:30（週一休→2/2 週二有開！），08:00 到會白等 1 小時！玉子燒三明治、八女抹茶拿鐵、八女焙茶、最中餅或香菇豆皮壽司。',
                noteEn: '🚨 Sheet writes 08:00, but official site opens at 09:00 (closed Mon → OPEN Tue!).',
                badge: '🚨 官網 09:00 開！',
                badgeTone: 'rose' as const,
                mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
              },
              {
                time: '09:00',
                titleZh: '【灰底選配】大濠公園 / 大濠公園日本庭園（09:00 開・¥250）/ 福岡城遺跡 / 護國神社',
                titleEn: '[Optional] Ohori Park / Japanese Garden (09:00 · ¥250) / Fukuoka Castle / Gokoku',
                noteZh: '日本庭園官網 09:00–17:00（週一休→週二有開，¥250），距 &LOCALS 步 2 分。',
                noteEn: 'Ohori Japanese Garden opens 09:00–17:00 (closed Mon → OPEN Tue, ¥250).',
                badge: '灰底選配',
                badgeTone: 'slate' as const,
                mapsUrl: 'https://maps.app.goo.gl/H2nJG1RFTicEKKgP6',
              },
              {
                time: '10:00',
                titleZh: '西公園 / 光雲神社 / 中司孫太郎稻荷神社 → 11:00 今屋漢堡（西公園本店）',
                titleEn: 'Nishi Park Shrines → 11:00 Imaya Hamburger (Nishi Park)',
                noteZh: '⚠️ 今屋本店為不定休（宇宙人の気まぐれ），出發前務必看官方 IG！',
                noteEn: '⚠️ Imaya Nishi Park has irregular closures — check IG!',
                badge: '⚠️ 本店不定休',
                badgeTone: 'amber' as const,
                mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
              },
            ]
          : isRain
            ? [
                {
                  time: '09:00–10:15',
                  titleZh: '☔ &LOCALS 大濠公園店（室內湖景吃玉子燒三明治＆八女抹茶！🚨 09:00 開）',
                  titleEn: '☔ &LOCALS Ohori Park (Cozy Indoor Lakefront Breakfast — Opens 09:00!)',
                  noteZh: '🚨 官網 09:00–18:30（週一休→週二有開！），雨天在室內落地窗賞湖景超舒服，跳過戶外爬坡！',
                  noteEn: '🚨 Official 09:00–18:30 (open Tue!). Cozy indoor lake views, skipping outdoor climbs!',
                  badge: '🚨 09:00 開・室內',
                  badgeTone: 'indigo' as const,
                  mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
                },
                {
                  time: '11:00–12:15',
                  titleZh: '今屋漢堡（若大雨或不定休，改直奔中洲 Riverain 室內吃早午餐！）',
                  titleEn: 'Imaya Hamburger (Rain/Closure Backup: Riverain Indoor Brunch!)',
                  noteZh: '天氣允許搶 11:00 今屋；若豪雨或公休，直接搭地鐵至中洲川端 6 號出口直結博多 Riverain 吹暖氣吃飯！',
                  noteEn: 'If raining hard or Imaya closed, ride straight to Nakasu-Kawabata Exit 6 (Riverain indoor mall)!',
                  badge: '⚠️ 不定休／雨備',
                  badgeTone: 'amber' as const,
                  mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
                },
              ]
            : [
                {
                  time: '09:00–09:45',
                  titleZh: '【🚨 修正 08:00→09:00・灰底選配】&LOCALS 大濠公園店（玉子燒三明治＆八女茶）',
                  titleEn: '[Fixed 09:00 · Optional] &LOCALS Ohori Park (Tamagoyaki Sandwich & Yame Tea)',
                  noteZh:
                    '🚨 官網確認 09:00–18:30（週一休→2/2 週二有開！別 08:00 去白等 1H）。不想早起可直接略過睡到 09:30！',
                  noteEn:
                    '🚨 Official opening is 09:00 (closed Mon → OPEN Tue!). Optional stop — skip if you prefer sleeping in!',
                  badge: '🚨 官網 09:00 開',
                  badgeTone: 'amber' as const,
                  mapsUrl: 'https://maps.app.goo.gl/XQQHcJcE5k1mLtB26',
                },
                {
                  time: '09:50–10:30',
                  titleZh: isErwin
                    ? '⚔️【灰底選配】大濠公園日本庭園（步 2 分・¥250・跳過福岡城爬坡）'
                    : '🔥【灰底選配】大濠公園日本庭園（¥250）＆ 大濠公園／福岡城遺跡／護國神社',
                  titleEn: isErwin
                    ? '⚔️ [Optional] Ohori Japanese Garden (2m Walk · ¥250 · Skip Castle Climb)'
                    : '🔥 [Optional] Ohori Japanese Garden (¥250) + Ohori Park / Castle / Gokoku',
                  noteZh:
                    '官網 09:00–17:00（週一休→週二有開，¥250），就在 &LOCALS 旁走 2 分！',
                  noteEn: 'Official 09:00–17:00 (closed Mon → OPEN Tue, ¥250), 2m from &LOCALS!',
                  badge: '灰底選配・週二開',
                  badgeTone: 'slate' as const,
                  mapsUrl: 'https://maps.app.goo.gl/H2nJG1RFTicEKKgP6',
                },
                {
                  time: '10:35–11:55',
                  titleZh: '西公園（光雲／稻荷神社）→ 11:00 今屋漢堡（西公園本店）',
                  titleEn: 'Nishi Park Shrines → 11:00 Imaya Hamburger (Nishi Park)',
                  noteZh:
                    '11:00 開門第一輪搶吃免排隊！⚠️ 官網標示本店不定休（宇宙人の気まぐれ），出門前看 IG；若公休提早往中洲／天神用餐！',
                  noteEn: 'Eat at 11:00 opening! ⚠️ Irregular closures — check IG that morning.',
                  badge: '⚠️ 本店不定休',
                  badgeTone: 'amber' as const,
                  mapsUrl: 'https://maps.app.goo.gl/EftbKgXHdjcGPzJv5',
                },
              ]),
      {
        time: '13:00–16:00',
        titleZh: '🎨【103 地標重頭戲！】MAPPA 15 週年展（福岡亞洲美術館 7–8F・進擊的巨人「地鳴」！）',
        titleEn: '🎨 #103-PIN CENTERPIECE: MAPPA 15th Anniversary Exhibition (Fukuoka Asian Art Museum 7–8F!)',
        noteZh:
          '排在 Day 6 週二超神！① ❌每週三休館→2/2 週二 09:30–18:00 正常開館（最終入場 17:30），平日人潮少；② 2/1 起為「期間中有効券」免搶日時指定券！直接上 ARTNE Ticket Online 切英文→Guest Checkout 免註冊刷海外卡買 ¥2,000 預售 QR 票（1/29 23:59 前，¥0 手續費），或現場 ¥2,200；③ 🎧 務必自備耳機聽三笠聲優石川由依「免費語音導覽」，看巨人地鳴 3D 裝置＆領入場特典明信片！（中洲川端站 6 號出口直結！）',
        noteEn:
          'Brilliant Tue placement! Open 09:30–18:00 (closed Wed!), NO timed-entry slot needed (Feb 1–Mar 28 Open-Date Ticket: ¥2,000 advance via ARTNE Guest Checkout with English UI, overseas card & ¥0 fee before Jan 29 23:59!). 🎧 BRING EARPHONES for FREE Mikasa (Yui Ishikawa) voice guide! (Nakasu-Kawabata Exit 6 direct!)',
        badge: '🎧 帶耳機・免指定時段',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/8B3aoh9xrm2qb47Q8',
        bookingUrl: 'https://exhibition06.ticket.artne.jp/#/',
        bookingLabelZh: 'ARTNE 購票',
      },
      {
        time: '16:30–17:20',
        titleZh: '點心／早晚餐：ShinShin 拉麵 天神本店（必點「炒飯」＋豚骨拉麵！）',
        titleEn: '16:30 Off-Peak Feast: Hakata Ramen ShinShin Tenjin (Order Fried Rice + Ramen!)',
        noteZh:
          '官網確認全日通し営業 11:00–03:00 無午休（定休週三＆第 3 週二 → 2/2 為第 1 週二有開！），16:30 錯峰幾乎免排長隊，招牌細麵拉麵配人氣「炒飯」超讚！',
        noteEn:
          'Open continuously 11:00–03:00 (closed Wed & 3rd Tue → OPEN Tue Feb 2!). Beat peak lines for silky tonkotsu ramen + famous Fried Rice (炒飯)!',
        badge: '無午休・必吃炒飯',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/afS2UeiG7GcKgEyQ6',
      },
      ...(isSasha
        ? [
            {
              time: '17:30–19:15',
              titleZh: '🍖【跳過天神逛街】順買芋屋金次郎地瓜條＆鳴門鯛燒 → 回飯店放戰利品休息！',
              titleEn: '🍖 Skip Optional Tenjin Rush → Naruto Taiyaki → Hotel Rest & Drop MAPPA Merch!',
              noteZh:
                '天神地下街東 11 番街順買 103 地標「芋屋金次郎」現炸地瓜條（⚠️ 20:00 打烊）＆鳴門鯛燒，回飯店放 MAPPA 周邊歇腳，19:20 空手去博多站吃大餐！',
              noteEn:
                'Drop heavy MAPPA merch at hotel & recharge before walking hands-free to Hakata AMU 9F dinner!',
              badge: '放戰利品休息',
              badgeTone: 'indigo' as const,
              mapsUrl: 'https://maps.app.goo.gl/z7KVQFscrYGciKwC8',
            },
          ]
        : [
            {
              time: '17:30–19:15',
              titleZh: '【灰底選配】天神地下街（🆕 芋屋金次郎）・PARCO・Animate・Mandarake・大丸 Buly ＋ 鳴門鯛燒',
              titleEn: '[Optional] Tenjin Chikagai (Imoya Kinjiro · 20:00!), PARCO, Animate, Mandarake, Buly + Naruto Taiyaki',
              noteZh:
                '🆕 103 地標「芋屋金次郎 天神地下街店（東 11 番街）」現炸橄欖油地瓜條＆紫薯霜淇淋（⚠️ 10:00–20:00 打烊！）＋ 大丸 1F Buly（20:00 關）＋ 鳴門鯛燒本舖（10:00–23:00），逛完搭地鐵 5 分直返博多！',
              noteEn:
                'Marked gray optional! Daimaru 1F Buly closes 20:00; grab Naruto Taiyaki (10:00–23:00), then 5m subway to Hakata!',
              badge: '灰底選配・Buly 20:00 關',
              badgeTone: 'slate' as const,
              mapsUrl: 'https://maps.app.goo.gl/cAjjFiyD5aJFZNqu5',
            },
          ]),
      ...(variant === 'ptl-official'
        ? [
            {
              time: '20:00',
              titleZh: '晚餐：武藏黑毛和牛（天神店）🚨 官網確認「每週二公休」會撲空！！',
              titleEn: 'Dinner: Musashi Wagyu Tenjin 🚨 CLOSED TUESDAYS (Feb 2 Is Closed!!)',
              noteZh:
                '🚨 重大防雷！官網（tenjintanyamusashi.owst.jp）確認天神店與博多店皆為「火曜定休（每週二公休）」，2/2 週二確定不開！請切到上方「莎夏／艾爾文／艾連版」看一鍵對調方案：Day 6 改吃無公休的「博多 椒房庵（晚餐 17:00–22:00）」、Day 7 週三午餐再吃「武藏天神」！',
              noteEn:
                '🚨 CRITICAL CATCH! Official site confirms BOTH Musashi Tenjin & Hakata are CLOSED TUESDAYS! Swap with Hakata Shobouan (Day 6 dinner ↔ Day 7 Wed lunch)!',
              badge: '🚨 週二公休！必對調',
              badgeTone: 'rose' as const,
              mapsUrl: 'https://maps.app.goo.gl/wTJZ78vbfkuHNzNC9',
              bookingUrl: 'https://tenjintanyamusashi.owst.jp/',
              bookingLabelZh: '武藏官網核對',
            },
          ]
        : [
            {
              time: '19:45',
              titleZh: '🚨【與 Day 7 對調避週二公休！】晚餐：博多 椒房庵（AMU Plaza 9F 明太子羽釜飯）',
              titleEn: '🚨 [Swapped to Beat Tue Closure!] Dinner: Hakata Shobouan (AMU Plaza 9F)',
              noteZh:
                '原表 Day 6 排武藏天神會撞「週二公休」、原表 Day 7 15:30 排椒房庵又會撞「午間 L.O. 15:30」！一鍵對調讓週二吃無公休的「博多 椒房庵」（晚餐 17:00–22:00 L.O. 21:00，務必預約！），明天週三再爽吃武藏和牛，完美雙解！',
              noteEn:
                'Swapping Shobouan (open daily 17:00–22:00 LO 21:00!) to Day 6 dinner & Musashi to Day 7 Wed lunch solves BOTH Musashi’s Tuesday closure and Shobouan’s 15:30 lunch L.O.!',
              badge: '🚨 對調避公休・務必預約',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/m1yRoEUngLQZgZfi7',
              bookingUrl: 'https://www.kayanoya.com/shop/gohanya-syoubouan/',
              bookingLabelZh: '椒房庵官網',
            },
          ]),
    ],
    optionsZh: [
      '🎨 MAPPA 15 週年展（2/2 週二）：免搶日時指定券！建議 1/29 前上 ARTNE（exhibition06.ticket.artne.jp）切英文→Guest Checkout 刷海外卡買 ¥2,000 預售 QR 票（¥0 手續費），並自備耳機聽免費三笠語音導覽！',
      '🚨 雙解雷重點：武藏黑毛和牛週二公休，務必與 Day 7 博多椒房庵對調（Day 6 晚吃椒房庵 ↔ Day 7 午吃武藏）！',
    ],
    optionsEn: [
      '🎨 MAPPA Expo (Tue 2/2): Buy ¥2,000 open-date QR ticket on ARTNE (English Guest Checkout, ¥0 fee) before Jan 29 & bring earphones for FREE Mikasa voice guide!',
      '🚨 Critical Fix: Musashi Wagyu is CLOSED Tuesdays — swap with Hakata Shobouan (Day 6 dinner ↔ Day 7 Wed lunch)!',
    ],
  };

  // ---------------------------------------------------------------------------
  // DAY 7: 2/3 (三) Wed — Sabataro + Old Town & 2-Group Split + Musashi Wagyu Lunch + Canal City + Airport
  // ---------------------------------------------------------------------------
  const day7: SashaDayPlan = {
    dayId: 'day-7',
    dayLabel: 'Day 7',
    dateLabel: '2/3（三）Wed',
    themeZh: isSasha
      ? '🍖 睡飽退房 → 10:30 博多舊市街＋分兩組領 Full Full／海木 → 12:30 武藏和牛天神店 → 博多阪急/Lopia＆咖啡'
      : isErwin
        ? '⚔️ 07:50 先寄行李 → 08:30 Sabataro → 10:15 舊市街＋兵分兩路領 Full Full／海木 → 12:30 武藏天神 → 2.5H 掃貨'
        : variant === 'ptl-official'
          ? '📋 原表對照：退房 → 08:30 Sabataro → 10:30 舊市街＆兵分兩路 → 13:00 運河城 → 🚨 15:30 椒房庵（撞 L.O.！）'
          : '🔥 07:50 寄行李 → 08:30 Sabataro → 10:15 舊市街＋兵分兩路領 Full Full／海木 → 12:30 武藏天神 → 運河城 → Lopia',
    themeEn: isSasha
      ? '🍖 Sleep-In Check-Out → Old Town + 2-Group Split (Full Full & Kaiboku) → Musashi Wagyu Lunch → Shopping & Airport'
      : variant === 'ptl-official'
        ? '📋 Sheet Mirror: Bag Drop → 08:30 Sabataro → Old Town + Split → Canal City → 🚨 15:30 Shobouan (Hits Lunch L.O.!)'
        : '07:50 Bag Drop → 08:30 Sabataro → Old Town + 2-Group Split (Full Full & Kaiboku) → Musashi Wagyu → Canal City/Lopia',
    transitPillZh: '⏰ 07:50 先退房寄筑紫口 2F（¥1,000/件至 20:00）→ 兵分兩路領 Full Full／海木 → 17:00 往機場',
    transitPillEn: '⏰ 07:50 Check-Out & Chikushi 2F Bag Drop (¥1,000/pc till 20:00) → 2-Group Pickup → 17:00 Airport',
    stops: [
      {
        time: isSasha ? '09:15' : '07:50',
        titleZh: isSasha
          ? '🍖 睡飽退房 → 博多站筑紫口 2F 寄行李（免早起衝 08:30 Sabataro！）'
          : '退房整理行李 → 博多站筑紫口 2F 寄放行李（⏰ 務必先寄再去吃 08:30 Sabataro！）',
        titleEn: isSasha
          ? '🍖 Sleep-In Check-Out & Bag Drop at Hakata Chikushi 2F'
          : '07:50 Check-Out & Bag Drop at Hakata Chikushi 2F (Before 08:30 Sabataro!)',
        noteZh:
          'FFFFFF HOTEL 10:00 前退房；行李放博多站筑紫口置物櫃（滿櫃直接上「筑紫口樓梯 2F 左手邊人工寄放 ¥1,000/件不看體積至 20:00」！）。',
        noteEn:
          'Check out & drop bags at Chikushi lockers or 2F top-of-stairs LEFT manned storage (¥1,000/pc till 20:00) BEFORE heading out!',
        badge: isSasha ? '筑紫口 2F 寄行李' : '先寄行李不折返',
        badgeTone: 'indigo',
      },
      ...(!isSasha
        ? [
            {
              time: '08:30–09:30',
              titleZh: '✨ 早餐：Sabataro（鯖太郎・週三雙保險必開！）',
              titleEn: '✨ Breakfast: Sabataro (Guaranteed OPEN Wed!)',
              noteZh:
                'TableCheck 預約 08:30 場次（固定 60 分至 09:30，週三 100% 營業！），吃完搭地鐵往祇園無縫開逛博多舊市街！',
              noteEn:
                'TableCheck 08:30 seating (60m till 09:30, guaranteed OPEN Wed!), then subway to Gion for Hakata Old Town!',
              badge: 'TableCheck 預約',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/mLPyAhJnvfgUrZBD8',
              bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
              bookingLabelZh: 'Sabataro 預約',
            },
          ]
        : []),
      {
        time: isSasha ? '10:30–11:20' : '10:15–11:10',
        titleZh: '博多舊市街區：東長寺 → 川端商店街（有頂棚）→ 櫛田神社',
        titleEn: 'Hakata Old Town: Tochoji Temple → Covered Kawabata Arcade → Kushida Shrine',
        noteZh:
          '已同步新表單移至 Day 7 上午（完全不怕東長寺 16:45 閉館！）：先看 2F 木造大佛（¥50）→ 逛有頂棚川端商店街 → 參拜櫛田神社！逛完立刻兵分兩路領預約外帶！',
        noteEn:
          'Moved to Day 7 morning (zero 16:45 cutoff stress!): Tochoji Great Buddha (¥50) → covered Kawabata Arcade → Kushida Shrine, then split into 2 takeout groups!',
        badge: '上午逛免趕關門',
        badgeTone: 'emerald',
        mapsUrl: 'https://maps.app.goo.gl/pAvisCtpuWVABdn1A',
      },
      {
        time: '11:15–12:15',
        titleZh: '🚀【兵分兩路超省時！】A 組領 The Full Full Hakata ＆ B 組領 だしいなり 海木（皆預約外帶！）',
        titleEn: '🚀 [2-Group Split!] Group A: The Full Full Hakata & Group B: Kaiboku Inari (Pre-Order Takeout)',
        noteZh:
          '① A 組從櫛田神社步 4 分即達「The Full Full Hakata」（10:00–19:00，週二休→週三有開！）領現烤明太子法棍；② B 組搭一站／步往渡邊通「だしいなり 海木」（官網 11:00–15:00，當日 10:00 起預約，週日＆假日休→週三開！）領爆汁豆皮壽司！兩組直接於海木步 6 分處「武藏天神」或運河城會合！',
        noteEn:
          'Group A walks 4m from Kushida to Full Full Hakata (open Wed 10:00–19:00); Group B heads to Watanabe-dori for Kaiboku (open Wed 11:00–15:00, same-day booking from 10:00). Reunite 6m away at Musashi Tenjin / Canal City!',
        badge: '兵分兩路・預約外帶',
        badgeTone: 'indigo',
        mapsUrl: 'https://maps.app.goo.gl/o7zwn4TgWcPzfY829',
      },
      ...(variant === 'ptl-official'
        ? [
            {
              time: '13:00–15:00',
              titleZh: '【灰底選配】博多運河城（兩組集合點・鋼彈基地／Jump Shop／免稅採買）',
              titleEn: '[Optional] Canal City Hakata (2-Group Meetup & Shopping)',
              noteZh: '表單標為灰底選配，兩組領完 Full Full 與海木於運河城集合逛街。',
              noteEn: 'Gray optional stop where both takeout groups reunite.',
              badge: '灰底選配',
              badgeTone: 'slate' as const,
              mapsUrl: 'https://maps.app.goo.gl/DoPk5uQu8hbWKZMJ8',
            },
            {
              time: '15:30',
              titleZh: '午餐：博多 椒房庵（AMU 9F）🚨 剛好撞上午餐最後點餐 L.O. 15:30 ＋ 16:00 中休！！',
              titleEn: 'Lunch: Hakata Shobouan 🚨 Hits Exact 15:30 Lunch L.O. & 16:00–17:00 Break!!',
              noteZh:
                '🚨 重大防雷！官網確認椒房庵午餐為「11:00–16:00（L.O. 15:30）」且 16:00–17:00 中休！排 15:30 只要稍有排隊就會吃不到（且原表 F76 超連結還誤連到武藏官網）！強烈建議切「莎夏／艾爾文／艾連版」與 Day 6 對調（Day 6 晚吃椒房庵 ↔ Day 7 12:30 吃武藏天神）；若仍留 Day 7 吃椒房庵，務必提前至 14:30 前入座！',
              noteEn:
                '🚨 CRITICAL CATCH! Official lunch hours are 11:00–16:00 (L.O. 15:30!) with a 16:00–17:00 break! Swap with Day 6 Musashi, or arrive by 14:30 latest!',
              badge: '🚨 撞 L.O. 15:30！',
              badgeTone: 'rose' as const,
              mapsUrl: 'https://maps.app.goo.gl/m1yRoEUngLQZgZfi7',
              bookingUrl: 'https://www.kayanoya.com/shop/gohanya-syoubouan/',
              bookingLabelZh: '椒房庵官網',
            },
            {
              time: '16:15–16:45',
              titleZh: '博多車站周邊（PRESS BUTTER SAND 福岡限定甘王草莓口味）＋ 取行李',
              titleEn: 'Hakata Station Area (PRESS BUTTER SAND Amaou Strawberry) + Bag Pickup',
              noteZh: '對應原表第 78 列：順買福岡限定甘王草莓焦糖奶油夾心餅（09:00–21:00），筑紫口取行李往機場！',
              noteEn: 'Matches Sheet Row 78: grab Amaou Strawberry PRESS BUTTER SAND (09:00–21:00) & pick up bags!',
              badge: '原表第 78 列',
              badgeTone: 'slate' as const,
              mapsUrl: 'https://maps.app.goo.gl/qjGFFnAhiei4PNRx9',
            },
          ]
        : [
            {
              time: '12:30–13:40',
              titleZh: isSasha
                ? '🍖【與 Day 6 對調雙解雷！】壓軸吃肉肉：武藏黑毛和牛（天神店・距海木僅步 6 分！）'
                : '🚨【與 Day 6 對調雙解雷！】壓軸午餐：武藏黑毛和牛（天神店・週三正常營業！）',
              titleEn: '🚨 [Swapped from Day 6!] Finale Lunch: Musashi Kuroge Wagyu Tenjin (OPEN Wed!)',
              noteZh:
                '官網 11:30–15:00（L.O. 14:30，週二休→週三有開！），距 B 組領海木步行僅 6 分且支援官網預約！一次避開 Day 6 武藏週二公休＋原表 Day 7 15:30 椒房庵撞午間 L.O.！',
              noteEn:
                'Official Wed lunch 11:30–15:00 (LO 14:30) — 6m walk from Kaiboku! Solves both Day 6 Tuesday closure & Day 7 Shobouan 15:30 L.O.!',
              badge: '🚨 週三開・務必預約',
              badgeTone: 'emerald' as const,
              mapsUrl: 'https://maps.app.goo.gl/wTJZ78vbfkuHNzNC9',
              bookingUrl: 'https://tenjintanyamusashi.owst.jp/',
              bookingLabelZh: '武藏天神預約',
            },
            ...(!isSasha && !isErwin
              ? [
                  {
                    time: '13:55–15:25',
                    titleZh: '【灰底選配】博多運河城（鋼彈基地／Jump Shop／水舞秀＆免稅補貨）',
                    titleEn: '[Optional] Canal City Hakata (Gundam Base, Jump Shop & Duty-Free)',
                    noteZh: '吃完武藏散步 10 分進室內逛運河城，逛完搭七隈線 1 站直返博多站！',
                    noteEn: '10m walk from Tenjin-Minami; 1 subway stop back to Hakata Station!',
                    badge: '灰底選配・全室內',
                    badgeTone: 'slate' as const,
                    mapsUrl: 'https://maps.app.goo.gl/DoPk5uQu8hbWKZMJ8',
                  },
                ]
              : []),
            {
              time: isSasha || isErwin ? '14:00–16:30' : '15:40–16:35',
              titleZh: isSasha
                ? '🍖【跳運河城留 2.5H！】PRESS BUTTER SAND＋博多阪急（95 折）＋ Lopia 超市 ＋ 咖啡廳放空！'
                : '博多車站採買：PRESS BUTTER SAND（甘王草莓）＋ AMU／阪急（95 折）＋ Lopia 超市',
              titleEn: 'PRESS BUTTER SAND (Amaou Strawberry) + Hakata AMU / Hankyu (5% OFF) + Lopia Haul',
              noteZh:
                '順買福岡限定「PRESS BUTTER SAND 甘王草莓口味」（09:00–21:00）＋ 博多阪急 95 折 ＋ Yodobashi 4F「Lopia 超市」（⚠️ 僅收日圓現金！），16:35 領行李從容出發！',
              noteEn: 'Hakata Hankyu (5% OFF) + Yodobashi 4F Lopia Supermarket (⚠️ CASH ONLY!).',
              badge: '⚠️ Lopia 僅現金',
              badgeTone: 'rose' as const,
            },
          ]),
      {
        time: '17:00 → 19:55 / 20:55',
        titleZh: '前往福岡機場 → 返台（高雄 BR119 19:55／台北 BR101 20:55）',
        titleEn: 'Head to Fukuoka Airport → BR119 (KHH 19:55) & BR101 (TPE 20:55)',
        noteZh:
          '16:35 領行李、17:00 出發（三人共乘計程車 15 分直達國際線 3F 最輕鬆），託運前先辦 2026/11 新制退稅查驗！',
        noteEn:
          'Collect bags 16:35 → depart 17:00 (15m taxi straight to Int’l 3F). Clear Tax-Free before bag drop!',
        badge: '退稅先查驗',
        badgeTone: 'emerald',
      },
    ],
    optionsZh: [
      '🚨 若仍想把「博多 椒房庵」留在 Day 7 吃午餐，務必改訂 14:00–14:30 入座（絕對不要排 15:30，那是最後點餐時間且 16:00–17:00 中休！）；且 Day 6 晚餐不可排週二公休的武藏和牛！',
    ],
    optionsEn: [
      '🚨 If keeping Shobouan on Day 7, seat by 14:00–14:30 latest (15:30 is exact lunch L.O. before 16:00–17:00 break!), and pick a Tuesday-open restaurant for Day 6 instead of Musashi!',
    ],
  };

  return [day1, day2, day3, day4, day5, day6, day7];
}

function buildPlainTextExport(variant: PlanVariantMeta, days: SashaDayPlan[]): string {
  const lines: string[] = [
    `《無垢巨人遊福岡之旅》福岡・日田 7 天 6 夜 — ${variant.emoji} ${variant.nameZh}`,
    `📅 2027/1/28（四）– 2/3（三）｜🏨 FFFFFF HOTEL（博多站南 2-13-1，入住 16:00–22:00／退房 10:00）`,
    `🗺️ Google Maps 103 地標清單（＋大原八幡宮巨人御守＆芋屋金次郎！）：${GROUP_GOOGLE_MAPS_LIST_URL}`,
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
  lines.push('【超精簡核心備忘（12/30 同步＋JR 單買官網修正版）】');
  lines.push('• 🎨 Day 6（2/2 二）MAPPA 15 週年展：週二開館（週三休）、免指定時段！上 ARTNE（exhibition06.ticket.artne.jp）免註冊買 ¥2,000 預售 QR 票（1/29 前）＋ 🎧 自備耳機聽免費三笠語音導覽！');
  lines.push('• 🚨 重大防雷雙解：武藏黑毛和牛「週二公休」＋博多 椒房庵午間 L.O. 15:30（16:00–17:00 中休）→ 建議對調：Day 6 晚吃椒房庵 ↔ Day 7 午吃武藏天神！');
  lines.push('• 🥷 Day 4 柳川忍者船夫：為「伯舟観光」獨有（40 分電熱暖桌船），不含在西鐵 ¥3,620 套票內！週日 1/31 本吉屋＆若松屋兩家鰻魚飯全開！');
  lines.push('• ✅ 由布院之森（BOX）6 號已訂：2/1 17:17→19:27｜予約番号 68106｜3号車 2番ABC｜大人 3 人 ¥16,800（168pt・Costco 實體卡）！🚨 取票 3 細節（限會員本人）：① 插本人 Costco 實體卡＋編號 68106＋註冊電話末 4 碼 6509（092-753-6509）；② 博多站認明「JR 九州（紅色標誌）」機台（04:30–23:20）／綠窗（04:30–23:30）；③ 領票前可無限改、領出後限同日同區間改 1 次（確認定案再早領）；另 Day 2 晚帶護照於藍色 JR 西日本機台領 Day 3 山陽新幹線票（¥1,600）');
  lines.push('• ⛩️ Day 2 大原八幡宮巨人御守（全 5 款 ¥2,000 僅現金）：授与所 16:00 準時關窗（12–13 午休），15:10 想夫戀後步 7 分順去最穩！');
  lines.push('• 現金店家：想夫戀、大原八幡宮巨人御守(¥2,000)、唐戶市場、由布釜飯心、元祖本吉屋沖端店、大濠日本庭園(¥250)、屋台、Lopia 超市');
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
              href={HEALTH_CHECK_XLSX_URL}
              download="The_Paths_to_Liberty_行程健檢與優化版_0101.xlsx"
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-900 hover:bg-indigo-100 transition"
            >
              <Download className="h-3.5 w-3.5" />
              {t('Download 1/1 .xlsx', '下載 1/1 最新健檢 Excel', lang)}
            </a>
            <a
              href={GROUP_GOOGLE_MAPS_LIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-900 hover:bg-amber-100 transition"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t('103-Pin Maps', '103 地標地圖', lang)}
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
              {t('Yufuin JR Tickets', '由布院車票狀態', lang)}
            </div>
            <div className="font-extrabold text-emerald-700 mt-0.5">✅ 編號 68106（BOX 3車2ABC）</div>
          </div>
        </div>

        {/* Verified Real-World Audit Alert Strip */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs text-rose-950 space-y-1">
          <div className="font-black flex items-center gap-1.5 text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {t(
              '12/30 Primary-Source Verified Catches (Auto-Fixed in All 3 Pacing Editions!):',
              '12/30 最新同步＋官網雙重核對關鍵防雷（含 103 地標＆JR 單買官網修正！）：',
              lang
            )}
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] sm:text-xs leading-relaxed">
            <li>
              <strong>🚨 新抓兩大雷（一鍵對調雙解！）：</strong>① <strong>武藏黑毛和牛（天神＆博多店）</strong>官網確認「<strong>每週二公休</strong>」，原表排 Day 6（2/2 二）20:00 會直接撲空！② <strong>博多 椒房庵（AMU 9F）</strong>午餐為 <strong>11:00–16:00（L.O. 15:30）</strong>且 <strong>16:00–17:00 中休</strong>，原表 Day 7 排 15:30 剛好壓線！👉 三優化版已自動改為 <strong>Day 6 晚吃椒房庵 ↔ Day 7 午吃武藏天神</strong>！
            </li>
            <li>
              <strong>✅ Day 5（2/1 一）由布院之森（BOX）6 號已訂（編號 68106・17:17→19:27・3号車 2番ABC・¥16,800）！</strong>🚨 <strong>取票 3 重點（限會員本人）：</strong>① 機台插本人「<strong>Costco 實體信用卡</strong>」＋編號 <strong>68106</strong> ＋註冊電話末 4 碼 <strong>6509</strong>（092-753-6509）；② 博多站認明「<strong>JR 九州（紅色標誌・在來線）</strong>」售票機（04:30–23:20）／綠窗（04:30–23:30），別去藍色 JR 西日本；③ 領票前可線上無限改，領出後僅能改同日同區間 1 次，確認 2/1 定案再提早領！<span className="inline-block mt-1 rounded bg-amber-200 px-1.5 py-0.5 font-black text-amber-950">⭐ 實體卡官方重點：即使卡片破損、補發停用或過期，只要原結帳實體卡帶在身上且「能辨識確認卡號」即可發券！（換號須帶舊卡；遺失或忘帶無法發券）</span></li>
            <li>
              <strong>⛩️ Day 2（1/29 五）大原八幡宮巨人御守（103 地標新加！）：</strong>距想夫戀步 7 分超順路，全 5 款各 ¥2,000（<strong>⚠️ 僅收現金</strong>），<strong>🚨 授与所 16:00 準時關窗（12–13 午休）</strong>，排 15:10 最穩！同批新增 Day 6 <strong>芋屋金次郎 天神地下街店（20:00 打烊）</strong>與 Day 7 <strong>PRESS BUTTER SAND（甘王草莓）</strong>！</li>
            <li>
              <strong>🎨 Day 6（2/2 二）MAPPA 15 週年展：</strong>排在週二超級神（週三休館→週二 09:30–18:00 開館、<strong>2/1 起免搶日時指定券</strong>）！直接上 <strong>ARTNE</strong>（免註冊・海外刷卡・¥0 手續費）買 ¥2,000 預售 QR 票（1/29 前）＋ <strong>🎧 必帶耳機</strong>聽免費三笠語音導覽！另同日 <strong>&LOCALS</strong> 官網 <strong>09:00 才開</strong>（別 08:00 去），<strong>ShinShin</strong> 16:30 無午休必吃炒飯！
            </li>
            <li>
              <strong>🥷 Day 4（1/31 日）柳川忍者船夫 ＆ 週日全開鰻魚飯：</strong>跳橋忍者船夫為「<strong>伯舟観光</strong>」獨有（40 分電熱暖桌船），<strong>⚠️ 西鐵 ¥3,620 套票不含伯舟</strong>，想看忍者需刷 IC 卡＋另訂伯舟（Klook／KKday／官網）；另調至週日後<strong>元祖本吉屋沖端店＆若松屋兩家全開</strong>！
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
          <div className="rounded-xl bg-white border-2 border-emerald-200 p-3 space-y-2 sm:col-span-2">
            <div className="font-extrabold text-emerald-800">✅ 由布院之森（BOX）6 號｜編號 68106・3車2番ABC（2/1 17:17→19:27・大人 3 人 ¥16,800・168pt）</div>
            <p className="leading-relaxed">
              🚨 <strong>限會員本人領取</strong>：備本人 <strong>Costco 實體卡</strong>＋編號 <strong>68106</strong>＋註冊電話末 4 碼 <strong>6509</strong>（092-753-6509），至博多站<strong>「JR 九州（紅色標誌・在來線）」</strong>售票機（04:30–23:20）／綠窗（04:30–23:30）；領票前可線上無限改，領出後僅能改「同日同區間」1 次，確認定案再早領！（Day 3 山陽新幹線票則去藍色 JR 西日本機台帶護照領）
            </p>
            <div className="rounded-lg border-2 border-amber-400 bg-amber-100/90 px-3 py-2 text-amber-950 font-extrabold leading-relaxed">
              ⭐ 重點標記（JR 九州官方規定）：即使原結帳實體卡已補發停用、過期、解除會員綁定、甚至有破損，
              <mark className="rounded bg-yellow-300 px-1 py-0.5 font-black text-stone-950">
                只要攜帶原結帳實體卡且「能辨識確認卡號」即可發券！
              </mark>
              （若因補發導致卡號變更，須帶「舊卡」不可用新卡；卡片遺失或忘帶則無法發券；QR チケレス不受卡號變更或遺失影響。）
            </div>
            <details className="rounded-lg border border-stone-200 bg-stone-50/90 p-2.5 text-[11px] leading-relaxed text-stone-700">
              <summary className="cursor-pointer font-extrabold text-stone-900 select-none">
                📄 點此展開 JR 九州官方「實體卡補發／破損／取票規定」完整中、日全文（可現場出示給站務員）
              </summary>
              <div className="mt-2.5 space-y-2.5 border-t border-stone-200 pt-2.5">
                <div className="space-y-1">
                  <div className="font-black text-stone-900">【中文完整說明】</div>
                  <p><strong>Q：若結帳使用的信用卡因補發（換發）而變更卡號，可以使用新卡領取車票嗎？</strong><br />
                  ・若換發後信用卡卡號<strong>沒有變更</strong>，新舊兩張卡皆可領取車票。<br />
                  ・若信用卡卡號<strong>已變更</strong>，<strong>僅限使用當初結帳的卡片（舊卡）</strong>領取車票（※即使舊卡目前已處於無法進行新消費〔停用〕的狀態也沒關係；有效期限不影響領取車票；取票時該卡片不需要維持在 JR 九州 Web 會員的整合登錄狀態）。</p>
                  <p><strong>【售票機】</strong>透過 JR 九州網路列車預約服務以信用卡結帳預約的車票，領取時必須出示「結帳時使用的信用卡」實體卡。<br />
                  ・※即使卡片正在補發中或已補發完成、導致舊卡目前無法刷卡使用，仍可持舊卡於售票機取票。<br />
                  ・※若因補發導致卡號變更，則無法使用新卡領取。<br />
                  ・※由於須出示實體卡，因此無法使用虛擬卡（無實體卡片、專供網路付款用）、預付卡、簽帳金融卡（Debit Card）及 VANDLE CARD（バンドルカード，日本預付卡）。</p>
                  <p><strong>【綠色窗口】</strong>即使已辦理信用卡補發且舊卡無法刷卡使用，只要攜帶舊卡的實體卡至 JR 九州車站的綠色窗口，仍可領取車票。<br />
                  ・<mark className="rounded bg-yellow-200 px-1 font-extrabold text-stone-950">※即使卡片有破損，只要能辨識確認卡號即可發券。</mark><br />
                  ・但若因結帳用信用卡遺失或忘記攜帶而不在手邊，則無法發券。</p>
                  <p><strong>【使用 QR 無票乘車（QR チケレス）】</strong>在預約結帳後至使用 QR 無票乘車的期間內，即使信用卡號變更或卡片遺失，仍可正常使用該筆預約。</p>
                </div>
                <div className="space-y-1 border-t border-stone-200 pt-2 text-stone-600">
                  <div className="font-black text-stone-800">【日本語原文（JR九州公式）】</div>
                  <p><strong>【券売機】</strong>JR九州インターネット列車予約サービスにてクレジットカード決済でご予約いただいたきっぷについては、お受取り時に「決済にご利用されたクレジットカード」の実物※が必要です。<br />
                  ※再発行中・再発行済で現在使用できない場合でも旧カードで券売機で発券可能です。<br />
                  ※再発行して番号が変わった場合、新カードではお受け取りいただけません。<br />
                  ※実物が必要であることからバーチャルカード（物理的なカードの無いインターネット決済専用のもの）、プリペイドカード、デビットカード、バンドルカードのご利用いただけません。</p>
                  <p><strong>【みどりの窓口】</strong>クレジットカードの再発行をされ、旧カードで使用できない場合であってもJR九州の駅のみどりの窓口に旧カードの実物をお持ちいただければ、きっぷのお受取りが可能です。<br />
                  <mark className="rounded bg-yellow-200 px-1 font-bold text-stone-900">※カードの破損がありました場合でも、カード番号の確認ができれば発券可能です。</mark><br />
                  なお、決済カードを紛失またはお忘れにより手元に無い場合は発券いただけません。</p>
                  <p><strong>【QRチケレス利用】</strong>予約決済後からQRチケレス利用までの間にカード番号の変更または紛失があっても予約をご利用可能です。</p>
                </div>
              </div>
            </details>
          </div>
          <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-1">
            <div className="font-extrabold text-amber-800">💴 必備現金店家清單</div>
            <p className="leading-relaxed">
              想夫戀炒麵、<strong>大原八幡宮巨人御守(¥2,000・16:00 關)</strong>、唐戶市場、由布釜飯心、元祖本吉屋沖端店、屋台、<strong>Day 7 Lopia 超市</strong>皆以現金為主（巨人咖啡為完全無現金）。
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
