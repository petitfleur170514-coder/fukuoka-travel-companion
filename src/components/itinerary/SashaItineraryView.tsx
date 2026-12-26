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
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { t } from '../../logic/i18n';
import { GROUP_GOOGLE_MAPS_LIST_URL } from '../../logic/maps';

type PlanVariantId = 'plan-a-plus' | 'plan-b-west' | 'plan-c-relaxed';

interface SashaStop {
  time: string;
  titleZh: string;
  titleEn: string;
  noteZh: string;
  noteEn: string;
  badge?: string;
  badgeTone?: 'rose' | 'amber' | 'emerald' | 'indigo' | 'slate';
  mapsQuery?: string;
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
    id: 'plan-a-plus',
    emoji: '🥩',
    nameZh: '方案 A+（推薦・經典零折返全制霸）',
    nameEn: 'Plan A+ (Recommended · Zero-Zigzag Classic)',
    taglineZh: '97 地標精華全收、零公休衝突、前田屋總本店＋太宰府表參道＋博多舊市街最順路',
    taglineEn: 'Zero closed-day conflicts, full Dazaifu trail, Hakata Old Town & Maedaya Sohonten',
    bestForZh: '第一次去福岡＋想吃爆清單必吃名店（鳥田／前田屋／Sabataro／海木／橫政／武藏／由布院）',
    bestForEn: 'First-timers wanting every flagship food spot & shrine in one smooth flow',
    diffHighlightZh: 'Day 5 走「博多舊市街→川端／運河城→天神動漫＆Buly」，Day 7 住吉神社→武藏和牛→博多站掃貨',
    diffHighlightEn: 'Day 5: Hakata Old Town → Canal City → Tenjin; Day 7: Sumiyoshi → Musashi → Hakata',
  },
  {
    id: 'plan-b-west',
    emoji: '🌿',
    nameZh: '方案 B（東西分區・大濠＆西公園神社今屋漢堡線）',
    nameEn: 'Plan B (East/West Split · Ohori & Nishi Park Loop)',
    taglineZh: '把新加的「大濠公園＋福岡城跡＋護國神社＋光雲＆賽博神社＋今屋漢堡」完整排入主線！',
    taglineEn: 'Dedicated West loop (Ohori, Fukuoka Castle, Gokoku, Nishi Park & Imaya) + East Hakata Day 7',
    bestForZh: '想把大濠公園／西公園神社與 50 年老牌今屋漢堡一次走完、喜歡東西分區零折返',
    bestForEn: 'Travelers prioritizing Nishi Park shrines, Fukuoka Castle & Imaya Hamburger',
    diffHighlightZh: 'Day 5 專攻西線（Sabataro→大濠／西公園今屋漢堡→天神海木＆PARCO），Day 7 專攻東線（住吉→東長寺→櫛田→Full Full→武藏和牛）',
    diffHighlightEn: 'Day 5: West loop (Sabataro → Ohori/Nishi Park → Tenjin); Day 7: East Old Town → Musashi',
  },
  {
    id: 'plan-c-relaxed',
    emoji: '☔',
    nameZh: '方案 C（慢步悠閒・雨天＆少走路友善版）',
    nameEn: 'Plan C (Relaxed & Rain-Friendly Pacing)',
    taglineZh: '保留全部必吃美食，減少轉車與爬坡，把地下街／有頂商店街／百貨排滿最輕鬆！',
    taglineEn: 'All must-eat spots with fewer transfers, covered arcades & indoor malls',
    bestForZh: '遇雨天或不想走太多坡路、想多留時間逛街買伴手禮＆悠閒喝咖啡',
    bestForEn: 'Rainy weather or relaxed pace with maximum covered shopping & dining',
    diffHighlightZh: 'Day 4 太宰府免搭公車上竈門神社專心吃逛表參道；Day 5 全程川端通有頂棚＋運河城＋天神地下街／大丸／PARCO',
    diffHighlightEn: 'Day 4: Focus on Dazaifu Omotesando; Day 5: Covered Kawabata Arcade + Canal City + Tenjin Underground',
  },
];

function buildSashaDays(variant: PlanVariantId): SashaDayPlan[] {
  const day1: SashaDayPlan = {
    dayId: 'day-1',
    dayLabel: 'Day 1',
    dateLabel: '1/28（四）Thu',
    themeZh: '傍晚抵福岡會合 → FFFFFF HOTEL 自助入住 → 博多第一晚大餐',
    themeEn: 'Evening Arrival Rendezvous → FFFFFF HOTEL Self Check-In → First Hakata Feast',
    transitPillZh: '機場 1F 計程車直達飯店約 12–15 分（3 人均分約 ¥400–600）',
    transitPillEn: 'JPN Taxi from FUK 1F to Hotel (~12–15 min, ~¥400–600/pax)',
    stops: [
      {
        time: '18:55 / 19:55',
        titleZh: '高雄 BR120（18:55）＆ 台北 BR102（19:55）抵福岡國際線',
        titleEn: 'KHH BR120 (18:55) & TPE BR102 (19:55) arrive FUK Int’l',
        noteZh: '高雄組先出關在 1F 唯一出口旁「Tully’s Coffee」等台北組（約 20:40 合體）。',
        noteEn: 'KHH lands first & waits at 1F Tully’s Coffee right by the single exit (~20:40 meetup).',
        badge: '三人同進',
        badgeTone: 'indigo',
        mapsQuery: 'Tullys Coffee Fukuoka Airport International Terminal',
      },
      {
        time: '21:05',
        titleZh: 'FFFFFF HOTEL（エフホテル）無人自助入住',
        titleEn: 'FFFFFF HOTEL Unmanned Self Check-In',
        noteZh: '博多站南 2-13-1。⚠️ 自助入住至 22:00！登機前存好 Email 門禁密碼，延誤電聯 092-753-6509。',
        noteEn: '2-13-1 Hakataeki Minami. ⚠️ Cutoff 22:00! Save emailed entry code before flying (092-753-6509).',
        badge: '⚠️ 22:00 截止',
        badgeTone: 'rose',
        mapsQuery: 'FFFFFF HOTEL Fukuoka 2-13-1 Hakataekiminami',
      },
      {
        time: '21:40',
        titleZh: '晚餐：水炊き名店 鳥田 博多本店',
        titleEn: 'Dinner: Hakata Mizutaki Toriden Main Store',
        noteZh: '米其林推薦濃郁雞白湯水炊鍋（營業至 23:00，L.O. 22:00，務必提前預約）。',
        noteEn: 'Rich chicken hotpot (LO 22:00 — reserve ahead; swap to Maedaya/Yamato if delayed).',
        badge: '預約必備',
        badgeTone: 'amber',
        mapsQuery: '博多水炊き とり田 博多本店',
      },
      {
        time: '23:10',
        titleZh: '宵夜：博多純情拉麵 ShinShin',
        titleEn: 'Supper: Hakata Ramen ShinShin',
        noteZh: '營業至 03:00，完全不怕晚到沒得吃！',
        noteEn: 'Open until 03:00 — zero rush for late-night ramen.',
        badge: '開至 03:00',
        badgeTone: 'emerald',
        mapsQuery: '博多純情らーめん ShinShin 天神本店',
      },
    ],
    optionsZh: [
      '若班機延誤趕不上鳥田 22:00 L.O. → 改吃離飯店步行 8 分鐘「前田屋總本店牛腸鍋（L.O. 23:00）」或祇園「やまと 本館居酒屋（至 24:00）」！',
    ],
    optionsEn: [
      'Flight delay backup: Maedaya Motsunabe Sohonten (8 min walk from hotel, LO 23:00) or Yamato Honkan izakaya (till 24:00).',
    ],
  };

  const day2: SashaDayPlan = {
    dayId: 'day-2',
    dayLabel: 'Day 2',
    dateLabel: '1/29（五）Fri',
    themeZh: '日田《進擊的巨人》朝聖全路線 ＋ 豆田町小京都老街',
    themeEn: 'Hita Attack on Titan Full Pilgrimage + Optional Mamedamachi Old Street',
    transitPillZh: 'JR 北九州 5 日券 Day 1（博多→日田）＋ 預約日田巨人觀光計程車',
    transitPillEn: 'JR Northern Kyushu 5-Day Pass Day 1 + Pre-booked AoT Sightseeing Taxi',
    stops: [
      {
        time: '09:15',
        titleZh: 'JR 日田站「里維兵長銅像」＆ 觀光案內所（領集章冊）',
        titleEn: 'JR Hita Station Levi Statue & Tourist Info (Stamp Rally)',
        noteZh: '拍完兵長像、開啟手機 App 集章＆領優惠券，搭預約好的巨人計程車出發。',
        noteEn: 'Photo w/ Levi, grab stamp book & meet pre-booked AoT sightseeing taxi.',
        badge: '預約計程車',
        badgeTone: 'amber',
        mapsQuery: '日田市観光案内所',
        bookingUrl: 'https://oidehita.com/shingeki21',
        bookingLabelZh: '計程車預約',
      },
      {
        time: '10:15',
        titleZh: '大山水壩「幼年艾連・米卡莎・阿爾敏銅像」→ 巨人博物館本館',
        titleEn: 'Oyama Dam EMA Statues → AoT in HITA Main Museum',
        noteZh: '記得帶調查兵團披風＆娃娃！博物館建議買 ¥1,000 雙館聯票。',
        noteEn: 'Bring Survey Corps cloaks! Buy the ¥1,000 combined museum ticket.',
        badge: '必帶披風',
        badgeTone: 'emerald',
        mapsQuery: '進撃の巨人 in HITA ミュージアム',
      },
      {
        time: '12:45',
        titleZh: '午餐：想夫戀 日田炒麵總本店',
        titleEn: 'Lunch: Sofuren Hita Yakisoba Flagship',
        noteZh: '諫山創高中打工聖地！焦脆鐵板日田炒麵。',
        noteEn: 'Hajime Isayama’s high-school workplace — crispy iron-plate yakisoba.',
        badge: '⚠️ 僅現金',
        badgeTone: 'rose',
        mapsQuery: '想夫恋 総本店 日田',
      },
      {
        time: '14:00',
        titleZh: '田來原「山丘上的樹」→ 巨人博物館 ANNEX（札幌啤酒廠內）',
        titleEn: 'Tree on the Hill → AoT Museum ANNEX (Sapporo Beer Hita)',
        noteZh: '動畫 10 週年紀念植樹＋ANNEX 刷卡買限定周邊！',
        noteEn: '10th anniversary tree & ANNEX exclusive merch (cards OK).',
        mapsQuery: '進撃の巨人 in HITA ミュージアム ANNEX',
      },
      {
        time: '16:50',
        titleZh: 'Attack on Hita Cafe 進擊的日田咖啡（日田站旁 3 分）',
        titleEn: 'Attack on Hita Cafe (3 min from JR Hita Station)',
        noteZh: '營業至 18:00，喝巨人拉花咖啡收尾搭車回博多。',
        noteEn: 'Open till 18:00 — character latte art before JR back to Hakata.',
        badge: '⚠️ 無現金店',
        badgeTone: 'indigo',
        mapsQuery: 'Attack on Hita Cafe',
      },
    ],
    optionsZh: [
      '若行程順暢多出 45–60 分（10:00–17:00）→ 可順遊清單新增的「豆田町商店街（九州小京都江戶老街，距日田站計程車 5 分）」！',
      '交通選項：若想這天也搭由布院之森（12/29 09:00 開搶）或改搭高速巴士日田號／JR 特急由布皆可。',
    ],
    optionsEn: [
      'Bonus add-on if ahead of schedule (10:00–17:00): Mamedamachi Historic Shopping Street (5 min taxi from Hita Station).',
    ],
  };

  const day3: SashaDayPlan = {
    dayId: 'day-3',
    dayLabel: 'Day 3',
    dateLabel: '1/30（六）Sat',
    themeZh: '小倉城＋下關唐戶市場（週六限定）＋ 門司港懷舊夜景',
    themeEn: 'Kokura Castle + Saturday Karato Market + Mojiko Retro Night View',
    transitPillZh: 'JR 北九州 5 日券 Day 2（⚠️搭 JR 音速號 Sonic，不可搭小倉新幹線！）',
    transitPillEn: 'JR Pass Day 2 (⚠️ Take JR Sonic — Pass excludes Hakata–Kokura Shinkansen!)',
    stops: [
      {
        time: '09:00',
        titleZh: '小倉城 ＆ 正旁「八坂神社」（可順吃 24H 資さんうどん 魚町店）',
        titleEn: 'Kokura Castle & Yasaka Shrine (+ 24H Sukesan Udon Uomachi)',
        noteZh: '博多搭音速號 45 分抵小倉！逛完搭 JR 13 分往門司港。',
        noteEn: '45m JR Sonic from Hakata; try Kitakyushu soul food goboten udon & botamochi.',
        badge: '⚠️ 禁新幹線',
        badgeTone: 'rose',
        mapsQuery: '小倉城',
      },
      {
        time: '10:45',
        titleZh: '關門汽船（5 分 ¥400）→ 唐戶市場活跳跳馬關街＆「まぐろとかめ」鮪魚三昧丼',
        titleEn: 'Kanmon Ferry (5m) → Saturday Karato Market & Maguro to Kame',
        noteZh: '限五六日！河豚壽司＆鮪魚三昧丼（07:00–14:00），去或回可改免費走 780m「關門海底人行隧道」！',
        noteEn: 'Sat sushi stalls + Tuna Trio Bowl (07:00–14:00); walk FREE 780m Kanmon Undersea Tunnel one way!',
        badge: '⚠️ 備現金',
        badgeTone: 'amber',
        mapsQuery: '市場食堂 まぐろとかめ 唐戸市場',
      },
      {
        time: '12:15',
        titleZh: '赤間神宮 ＆ 日清和談紀念館（馬關條約簽署處）',
        titleEn: 'Akama Shrine & Nisshin Kowa Hall (1895 Treaty Site)',
        noteZh: '唐戶市場步行 8 分！紅白龍宮水天門＋免費參觀歷史現場。',
        noteEn: '8 min walk from Karato; crimson water gate + free treaty hall.',
        mapsQuery: '赤間神宮',
      },
      {
        time: '13:45',
        titleZh: '門司港燒咖哩午餐（三家名店任選）',
        titleEn: 'Mojiko Baked Curry Lunch (3 Saved Picks)',
        noteZh: 'Princess Phi Phi（滿 ¥5,000 刷卡）／伽哩本舖 RETRO 店／BEAR FRUITS 本店（可刷卡）。',
        noteEn: 'Pick among Princess Phi Phi, Curry Honpo Retro, or BEAR FRUITS Main (card OK).',
        mapsQuery: '焼きカレー専門店 BEAR FRUITS 門司港',
      },
      {
        time: '15:00',
        titleZh: '藍翼吊橋 15:00 開橋秀 ＆ 香蕉人雕像 → 懷舊洋館群 → 九州鐵道紀念館',
        titleEn: '15:00 Blue Wing Drawbridge & Bananaman → Retro Buildings → Railway Museum',
        noteZh: '拍香蕉人、舊門司三井俱樂部＆關門海峽博物館；鐵道館 ⚠️ 最後入館 16:30！',
        noteEn: '15:00 drawbridge, Bananaman, Old Mitsui Club; Railway Museum last entry 16:30!',
        badge: '15:00 開橋',
        badgeTone: 'indigo',
        mapsQuery: 'ブルーウィングもじ',
      },
      {
        time: '17:30',
        titleZh: '門司港懷舊展望室 31F 夕陽夜景 → 回小倉轉車返博多',
        titleEn: 'Mojiko Retro Observation Room 31F Night View → Return to Hakata',
        noteZh: '開至 22:00；回小倉轉車時可順吃「小倉燒鳥 33」或 24H「資さん烏龍麵」！',
        noteEn: 'Open till 22:00; optional Kokura Yakitori 33 or 24H Sukesan Udon stopover before Sonic.',
        mapsQuery: '門司港レトロ展望室',
      },
    ],
    optionsZh: [
      '跨海交通組合：最推「去程搭關門汽船 5 分直達唐戶吃壽司 → 逛完赤間神宮走免費 780m 關門海底人行隧道（06:00–22:00）回九州側」，海陸雙體驗一次解鎖！',
    ],
    optionsEn: [
      'Best cross-strait combo: Ferry out to Karato Market (5m) → walk back beneath the sea via FREE Kanmon Tunnel (06:00–22:00)!',
    ],
  };

  const day4: SashaDayPlan = {
    dayId: 'day-4',
    dayLabel: 'Day 4',
    dateLabel: '1/31（日）Sun',
    themeZh:
      variant === 'plan-c-relaxed'
        ? '柳川暖桌遊船＋百年鰻魚飯 → 太宰府表參道美食 4 連發（悠閒版）→ 回市區晚餐'
        : '柳川暖桌遊船＋沖端鰻魚飯 → 太宰府表參道美食 4 連發＆竈門神社 → 回市區晚餐',
    themeEn:
      variant === 'plan-c-relaxed'
        ? 'Yanagawa Kotatsu Boat + Unagi → Relaxed Dazaifu Omotesando Food Trail → City Dinner'
        : 'Yanagawa Kotatsu Boat + Unagi → Dazaifu Omotesando 4-Spot Trail & Kamado Shrine → Dinner',
    transitPillZh: '西鐵「柳川＋太宰府觀光套票 ¥3,620」（天神出發，週日零公休！）',
    transitPillEn: 'Nishitetsu Yanagawa + Dazaifu Sightseeing Ticket ¥3,620 (All open Sun!)',
    stops: [
      {
        time: '09:30',
        titleZh: '西鐵柳川：冬季限定「暖桌遊船（こたつ舟）」',
        titleEn: 'Yanagawa Winter Heated Kotatsu Canal Boat',
        noteZh: '天神搭西鐵特急約 50 分，暖暖坐船直抵「沖端」下船處！',
        noteEn: '50m Nishitetsu Ltd Exp from Tenjin; scenic winter kotatsu punt straight to Okinohata Pier.',
        mapsQuery: '柳川川下り',
      },
      {
        time: '10:55',
        titleZh: '午餐：元祖本吉屋 沖端店 OR 隔壁 90m「うなぎ若松屋」',
        titleEn: 'Lunch: Ganso Motoyoshiya Okinohata OR Unagi Wakamatsuya (90m apart)',
        noteZh: '下船走 1 分鐘！元祖本吉屋沖端店（❌週一休→週日開、⚠️僅現金）或 4.4★ 若松屋（❌週三休→週日開、可刷卡）二選一！',
        noteEn: 'Steps from boat pier! Motoyoshiya Okinohata (⚠️ cash only) or 4.4★ Wakamatsuya (cards OK) — pick shorter line!',
        badge: '⚠️ 沖端店僅現金',
        badgeTone: 'rose',
        mapsQuery: '元祖 本吉屋 沖端店',
      },
      {
        time: '13:00',
        titleZh: '太宰府天滿宮 ＆ 表參道 5 大名店邊走邊吃',
        titleEn: 'Dazaifu Tenmangu & 5-Spot Omotesando Grazing Trail',
        noteZh: '① 一蘭太宰府參道（五角形合格拉麵）→ ② 福太郎（明太子烤飯糰）→ ③ 天山（冬季甘王草莓大福，17:00 關！）→ ④ YAMAYA BASE（明太子法棍）→ ⑤ かさの家（梅枝餅）＆隈研吾星巴克！',
        noteEn: 'Ichiran Gokaku Ramen → Fukutaro Mentai Onigiri → Tenzan Winter Amaou Strawberry Daifuku (closes 17:00!) → YAMAYA BASE → Kasanoya Umegae-mochi!',
        badge: '冬季必吃草莓',
        badgeTone: 'emerald',
        mapsQuery: '太宰府参道 天山 本店',
      },
      ...(variant === 'plan-c-relaxed'
        ? []
        : [
            {
              time: '15:10',
              titleZh: '寶滿宮 竈門神社（鬼滅之刃聖地＆絕美玻璃御守所）',
              titleEn: 'Homangu Kamado Shrine (Matchmaking & Demon Slayer Spot)',
              noteZh: '太宰府站前搭 ¥100 社區巴士まほろば号（10 分）或 3 人共乘計程車 5 分上山（每人約 ¥300 最省時！），08:30–18:00。',
              noteEn: '¥100 Mahoroba bus (10m) or 3-pax taxi (5m, ~¥300/pax) from Dazaifu Station; open till 18:00.',
              badge: '計程車 5 分',
              badgeTone: 'indigo' as const,
              mapsQuery: '宝満宮 竈門神社',
            },
          ]),
      {
        time: '17:45',
        titleZh: '晚餐：とりまぶし 博多本店（或今泉「博多天ぷら ながおか」）',
        titleEn: 'Dinner: Torimabushi Hakata Main (or Hakata Tempura NAGAOKA)',
        noteZh: '博多名物炭烤雞肉四吃；或改預約週日有開的「博多天ぷら ながおか」（❌週二三休）！',
        noteEn: '4-way grilled chicken rice bowl, OR reserve Sunday-open Hakata Tempura NAGAOKA (closed Tue/Wed)!',
        badge: '週日全開',
        badgeTone: 'amber',
        mapsQuery: 'とりまぶし 博多本店',
        bookingUrl: 'https://www.tablecheck.com/en/shops/tempura-nagaoka/reserve',
        bookingLabelZh: 'ながおか預約',
      },
    ],
    optionsZh: [
      '柳川鰻魚飯兩家就在沖端下船處隔壁 90m：想刷卡或怕排隊可直接選「うなぎ若松屋（4.4★）」！',
      '這天完美錯開週日公休的 Sabataro 與だしいなり海木，把兩家留給明天週一！',
    ],
    optionsEn: [
      'Motoyoshiya Okinohata & Wakamatsuya are 90m apart at the boat pier — pick whichever has the shorter wait!',
      'Cleanly avoids Sunday closures of Sabataro & Kaiboku (both scheduled on Monday Day 5).',
    ],
  };

  let day5: SashaDayPlan;
  if (variant === 'plan-b-west') {
    day5 = {
      dayId: 'day-5',
      dayLabel: 'Day 5',
      dateLabel: '2/1（一）Mon',
      themeZh: '【方案 B 西線】Sabataro → 大濠公園／福岡城跡／護國神社／西公園今屋漢堡 → 天神海木＆動漫血拼',
      themeEn: '[Plan B West Loop] Sabataro → Ohori / Castle / Gokoku / Nishi Park Imaya → Tenjin Anime & Dinner',
      transitPillZh: '地鐵感應信用卡（當日上限 ¥640！赤坂→大濠公園僅 1 站零折返）',
      transitPillEn: 'Contactless Subway (¥640 daily cap! Akasaka → Ohorikoen is just 1 stop!)',
      stops: [
        {
          time: '08:30',
          titleZh: '早餐：Sabataro さばたろう（極致九州鯖魚土鍋飯）',
          titleEn: 'Breakfast: Sabataro Claypot Rice & Mackerel',
          noteZh: '❌週日休→週一開！100% 須於 TableCheck 事前預約 08:30。',
          noteEn: 'Closed Sun → OPEN Mon! 100% reservation-only via TableCheck.',
          badge: '⚠️ 必預約',
          badgeTone: 'rose',
          mapsQuery: 'Sabataro Fukuoka',
          bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
          bookingLabelZh: 'TableCheck',
        },
        {
          time: '09:45',
          titleZh: '大濠公園 → 福岡城跡（舞鶴公園）→ 福岡縣護國神社',
          titleEn: 'Ohori Park → Fukuoka Castle Ruins → Gokoku Shrine',
          noteZh: '從赤坂搭地鐵往西 1 站即達！散步湖畔、登天守台石垣、看 13m 原木大鳥居。',
          noteEn: '1 subway stop west from Sabataro: lakeside walk, Tenshudai lookout & giant cypress torii.',
          mapsQuery: '福岡城跡 舞鶴公園',
        },
        {
          time: '11:15',
          titleZh: '西公園：光雲神社 → 中司孫太郎稻荷（賽博神社）→ 今屋のハンバーガー 西公園本店',
          titleEn: 'Nishi Park: Terumo Shrine → Nakatsukasa Cyber Shrine → Imaya Hamburger',
          noteZh: '吃傳奇 50 年炭烤熱狗麵包漢堡（暫移西公園東側駐車場，11:00 開賣！⚠️ 不定休，當天早上務必查 IG！）。',
          noteEn: '50-yr burger at Nishi Park East Parking (opens 11:00; ⚠️ irregular closures — check IG that morning!).',
          badge: '⚠️ 出發查 IG',
          badgeTone: 'amber',
          mapsQuery: '今屋のハンバーガー 西公園本店',
        },
        {
          time: '13:45',
          titleZh: '渡邊通領「だしいなり 海木」爆汁豆皮壽司（外帶預約）',
          titleEn: 'Watanabe-dori Pickup: Dashi Inari Kaiboku (Pre-Reserved)',
          noteZh: '❌週日休→週一開！外帶限定，帶回飯店當點心或宵夜超讚。',
          noteEn: 'Closed Sun → OPEN Mon! Pre-ordered dashi inari takeout.',
          badge: '⚠️ 先預約',
          badgeTone: 'amber',
          mapsQuery: 'だしいなり 海木 福岡本店',
        },
        {
          time: '14:30',
          titleZh: '天神・大名血拼：大丸 1F「BULY」→ 天神地下街 → PARCO 本館 8F「animate」＆新館 → 大名「MANDARAKE」',
          titleEn: 'Tenjin–Daimyo Haul: Daimaru BULY → Underground Mall → PARCO animate → MANDARAKE',
          noteZh: '巴黎香氛刻字梳、進擊的巨人周邊＆中古動漫一網打盡（PARCO 樂天卡折 ¥1,000）。',
          noteEn: 'Parisian apothecary + AoT goods + vintage anime all in one walkable block.',
          badge: '動漫＆香氛',
          badgeTone: 'indigo',
          mapsQuery: 'OFFICINE UNIVERSELLE BULY FUKUOKA',
        },
        {
          time: '17:30',
          titleZh: '晚餐：牛舌燒專門店 橫政 Yokomasa（或今泉「博多天ぷら ながおか」／武藏天神店）',
          titleEn: 'Dinner: Yokomasa Beef Tongue (or Tempura NAGAOKA / Musashi Tenjin)',
          noteZh: '《幫他吃牛舌》17:00 開門！週一這三家全都有開，可依想吃牛舌／天婦羅／和牛自由選。',
          noteEn: 'All 3 open Mondays! Pick thick beef tongue, counter tempura (TableCheck), or Wagyu.',
          mapsQuery: '牛たん焼専門店 横政 大名',
        },
      ],
      optionsZh: [
        '若今屋漢堡西公園本店當日臨時公休 → 直接改吃附近的「今屋漢堡 六本松店（11:00–15:00，週二休→週一有開！就在護國神社旁）」！',
        '原博多舊市街（住吉神社→東長寺→櫛田→Full Full）順移至 Day 7 早上，東西完全零折返！',
      ],
      optionsEn: [
        'If Imaya Nishi Park is closed (irregular), swap straight to Imaya Ropponmatsu right beside Gokoku Shrine (open Mon)!',
      ],
    };
  } else if (variant === 'plan-c-relaxed') {
    day5 = {
      dayId: 'day-5',
      dayLabel: 'Day 5',
      dateLabel: '2/1（一）Mon',
      themeZh: '【方案 C 室內友善】Sabataro → 櫛田＆川端有頂商店街 → 運河城 → 海木 → 天神地下街＆大丸＆PARCO',
      themeEn: '[Plan C Rain-Friendly] Sabataro → Kushida & Covered Kawabata → Canal City → Kaiboku → Tenjin Malls',
      transitPillZh: '地鐵感應信用卡（當日上限 ¥640！全線幾乎有遮雨頂棚／地下連通）',
      transitPillEn: 'Contactless Subway (¥640 cap · 90% covered arcades & underground malls)',
      stops: [
        {
          time: '08:30',
          titleZh: '早餐：Sabataro さばたろう（TableCheck 預約）',
          titleEn: 'Breakfast: Sabataro (TableCheck)',
          noteZh: '❌週日休→週一開！慢悠悠吃完再搭地鐵。',
          noteEn: 'Closed Sun → OPEN Mon! Unhurried claypot mackerel breakfast.',
          badge: '⚠️ 必預約',
          badgeTone: 'rose',
          mapsQuery: 'Sabataro Fukuoka',
          bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
          bookingLabelZh: 'TableCheck',
        },
        {
          time: '10:30',
          titleZh: '櫛田神社 → Full Full 明太子法棍 → 川端通有頂商店街 → 博多運河城 Zone8',
          titleEn: 'Kushida Shrine → Full Full → Covered Kawabata Arcade → Canal City Zone8',
          noteZh: '走路距離最短！搶現烤明太子麵包、逛 400m 免淋雨商店街、看兵長複製像＆水舞。',
          noteEn: 'Minimal walking! Warm Mentai France, 400m covered arcade & Canal City AoT Zone8.',
          badge: '雨天無阻',
          badgeTone: 'emerald',
          mapsQuery: '川端通商店街 福岡',
        },
        {
          time: '13:45',
          titleZh: '渡邊通領「だしいなり 海木」→ 大丸 1F「BULY」→ 天神地下街＆PARCO animate',
          titleEn: 'Kaiboku Pickup → Daimaru BULY → Tenjin Underground Mall & PARCO animate',
          noteZh: '七隈線 1 站直達！天神地下街直結大丸與 PARCO，逛街喝咖啡全程吹暖氣免吹風。',
          noteEn: '1 stop on Nanakuma Line; seamless indoor shopping across Daimaru, Chikagai & PARCO.',
          mapsQuery: '天神地下街',
        },
        {
          time: '17:30',
          titleZh: '晚餐：橫政牛舌 OR 武藏黑毛和牛天神店 OR 博多天ぷら ながおか',
          titleEn: 'Dinner: Yokomasa Beef Tongue OR Musashi Tenjin OR Tempura NAGAOKA',
          noteZh: '三家都在天神／大名／今泉步行圈且週一皆營業！',
          noteEn: 'All 3 within easy Tenjin walk & open Monday evening!',
          mapsQuery: '博多天ぷら ながおか',
        },
      ],
      optionsZh: [
        '想加碼中古動漫可步行 4 分至大名「MANDARAKE」；晚間想續攤可回祇園「やまと 本館（至 24:00）」。',
      ],
      optionsEn: [
        'Optional 4m walk to MANDARAKE Daimyo or late drinks at Yamato Honkan (open till 24:00).',
      ],
    };
  } else {
    day5 = {
      dayId: 'day-5',
      dayLabel: 'Day 5',
      dateLabel: '2/1（一）Mon',
      themeZh: '福岡市區零折返大滿貫：Sabataro → 博多舊市街／東長寺／Full Full／運河城 → 海木 → 天神動漫＆Buly → 橫政',
      themeEn: 'Fukuoka Zero-Zigzag Grand Slam: Sabataro → Hakata Old Town / Full Full / Canal City → Kaiboku → Tenjin → Yokomasa',
      transitPillZh: '地鐵感應信用卡（當日上限 ¥640！東→西單向一直線零回頭）',
      transitPillEn: 'Contactless Subway (¥640 daily cap · Smooth East → West corridor)',
      stops: [
        {
          time: '08:30',
          titleZh: '早餐：Sabataro さばたろう（九州鯖魚土鍋飯）',
          titleEn: 'Breakfast: Sabataro Claypot Rice & Mackerel',
          noteZh: '❌週日休→週一開！務必事前於 TableCheck 訂 08:30。',
          noteEn: 'Closed Sun → OPEN Mon! Reserve 08:30 via TableCheck.',
          badge: '⚠️ 必預約',
          badgeTone: 'rose',
          mapsQuery: 'Sabataro Fukuoka',
          bookingUrl: 'https://www.tablecheck.com/zh-TW/shops/sabataro/reserve',
          bookingLabelZh: 'TableCheck',
        },
        {
          time: '10:00',
          titleZh: '博多舊市街一直線：東長寺（福岡大佛）→ 町家故鄉館 → 櫛田神社',
          titleEn: 'Hakata Old Town Walk: Tochoji Great Buddha → Machiya → Kushida Shrine',
          noteZh: '祇園站 1 號出口 1 分抵東長寺（2F 大佛殿 ¥50＋地獄極樂通道），一路散步到櫛田神社零回頭！',
          noteEn: 'Gion Exit 1 → Tochoji 10.8m wooden Buddha (¥50) → straight stroll to Kushida Shrine!',
          mapsQuery: '東長寺 福岡大仏',
        },
        {
          time: '11:00',
          titleZh: 'The Full Full Hakata（明太子法棍）→ 川端通商店街 → 博多運河城 Zone8',
          titleEn: 'Full Full Mentai France → Kawabata Arcade → Canal City Zone8',
          noteZh: '❌週二休→週一必吃！買完熱呼呼明太子麵包，穿過川端通逛運河城兵長複製像＆Alpen 95 折。',
          noteEn: 'Closed Tue → OPEN Mon! Grab warm Mentai France then stroll Kawabata Arcade to Canal City.',
          badge: '建議先預訂',
          badgeTone: 'emerald',
          mapsQuery: 'The Full Full Hakata',
        },
        {
          time: '13:45',
          titleZh: '渡邊通領「だしいなり 海木」爆汁高湯豆皮壽司',
          titleEn: 'Watanabe-dori Pickup: Dashi Inari Kaiboku',
          noteZh: '❌週日休→週一開！七隈線 1 站直達，外帶限定務必先預約。',
          noteEn: 'Closed Sun → OPEN Mon! 1 stop on Nanakuma Line (pre-order takeout).',
          badge: '⚠️ 先預約',
          badgeTone: 'amber',
          mapsQuery: 'だしいなり 海木 福岡本店',
        },
        {
          time: '14:40',
          titleZh: '天神・大名血拼：大丸 1F「BULY」→ 天神地下街 → PARCO「animate ANNEX」＆新館 → 大名「MANDARAKE」',
          titleEn: 'Tenjin–Daimyo Loop: Daimaru BULY → Underground Mall → PARCO animate → MANDARAKE',
          noteZh: '巴黎香氛刻字梳＋進擊的巨人周邊＋中古動漫一網打盡（PARCO 樂天卡折 ¥1,000）。',
          noteEn: 'Daimaru Buly + Underground Mall + PARCO 8F animate + MANDARAKE Daimyo.',
          badge: '動漫＆香氛',
          badgeTone: 'indigo',
          mapsQuery: 'animate Fukuoka ANNEX PARCO',
        },
        {
          time: '17:30',
          titleZh: '晚餐：牛舌燒專門店 橫政 Yokomasa（大名）',
          titleEn: 'Dinner: Gyutan-Yaki Yokomasa (Daimyo)',
          noteZh: '《幫他吃牛舌》17:00 開門！厚切炭烤牛舌完美收尾。',
          noteEn: 'Thick-cut charcoal-grilled beef tongue in Daimyo (opens 17:00).',
          mapsQuery: '牛たん焼専門店 横政 大名',
        },
      ],
      optionsZh: [
        '晚餐同區三選一（週一全開）：橫政牛舌 ／ 今泉「博多天ぷら ながおか（TableCheck 預約）」／ 天神南「武藏黑毛和牛天神店（可預約）」；續攤可去祇園「やまと 本館（至 24:00）」！',
        '若更想去大濠公園＆西公園神社／今屋漢堡 → 可點上方切換「方案 B」直接看東西分區排法！',
      ],
      optionsEn: [
        'Monday dinner swaps: Yokomasa Beef Tongue / Hakata Tempura NAGAOKA (TableCheck) / Musashi Tenjin; late drinks at Yamato Honkan.',
      ],
    };
  }

  const day6: SashaDayPlan = {
    dayId: 'day-6',
    dayLabel: 'Day 6',
    dateLabel: '2/2（二）Tue',
    themeZh: '由布院之森（1 號＆6 號）＋ 12 家美食一條龍 → 回博多吃前田屋總本店牛腸鍋',
    themeEn: 'Yufuin no Mori (No. 1 & No. 6) + 12-Spot Food Trail → Maedaya Motsunabe Sohonten',
    transitPillZh: 'JR 北九州 5 日券 Day 5（⏰ 1/2 09:00 台灣時間準時開搶由布院之森！）',
    transitPillEn: 'JR Pass Day 5 (⏰ Book Jan 2 at 09:00 TST for No. 1 & No. 6!)',
    stops: [
      {
        time: '09:17 → 11:31',
        titleZh: '🚂 由布院之森 1 號（博多→由布院）→ 站前「由布まぶし 心」釜飯三吃',
        titleEn: '🚂 Yufuin no Mori No. 1 → Yufu Mabushi “Shin” Ekimae Lunch',
        noteZh: '已確認 2/2 全 6 班正常行駛！出站左前走 1 分吃豐後牛／鰻魚／地雞釜飯（⚠️ 備現金）。',
        noteEn: 'Confirmed operating Feb 2! Walk 1m to Bungo Beef / Eel pot rice (⚠️ cash).',
        badge: '⏰ 1/2 09:00 搶票',
        badgeTone: 'rose',
        mapsQuery: '由布まぶし 心 駅前支店',
        bookingUrl: 'https://kyushurailpass.jrkyushu.co.jp/reserve/',
        bookingLabelZh: 'JR 搶票入口',
      },
      {
        time: '12:45',
        titleZh: 'Carandonel 可麗露（❌週三四休→週二開）→ B-speak 生乳捲',
        titleEn: 'CARANDONEL Canelé (Open Tue!) → B-speak P-Roll',
        noteZh: '沿站前順走進湯之坪入口！B-speak 小條易秒殺建議先預約或買整條加保冷袋。',
        noteEn: 'Station-front sweets heading straight into Yunotsubo Street.',
        mapsQuery: 'B-speak 由布院',
      },
      {
        time: '13:40',
        titleZh: '湯之坪街道前半（甜鹹交錯）：揚げ日和咖哩麵包 → Milch 熱起司蛋糕 → 日本茶 5toku 解膩 → CUCUCHI 銅鑼燒',
        titleEn: 'Yunotsubo Part 1: Agebiyori Curry Bread → Milch Hot Cheesecake → 5toku Tea → CUCUCHI',
        noteZh: '邊逛邊吃、用現沖日本茶解膩再歇腳喝咖啡！',
        noteEn: 'Balanced warm/sweet grazing with freshly brewed Japanese tea break.',
        mapsQuery: 'Milch 由布院',
      },
      {
        time: '14:45',
        titleZh: '湯之坪街道後半（炸物熱食）：NaGoMi → 金賞可樂餅 → 吉吾中津炸雞 → 香菇廚房 → Floral Village＆橡子共和國',
        titleEn: 'Yunotsubo Part 2: NaGoMi → Kinsho Croquette → Kichigo Karaage → Shiitake Kitchen → Floral Village',
        noteZh: '建議備日圓零錢買小吃超快！',
        noteEn: 'Bring JPY coins for quick street-food stalls.',
        mapsQuery: '中津からあげ 吉吾 湯布院店',
      },
      {
        time: '15:50',
        titleZh: '金鱗湖散步 → 16:55 折返買「ひなしん菓子店」→ 搭 17:17 🚂 由布院之森 6 號返博多（19:28 抵）',
        titleEn: 'Lake Kinrin → Hina Shin Sweets → 17:17 🚂 Yufuin no Mori No. 6 (arr 19:28 Hakata)',
        noteZh: '剛好把週二公休的 Full Full、武藏、ながおか全錯開！',
        noteEn: 'Perfect Tuesday day trip while Full Full, Musashi & NAGAOKA are closed!',
        mapsQuery: '金鱗湖 由布院',
      },
      {
        time: '19:50',
        titleZh: '晚餐：博多牛腸鍋 前田屋 總本店（4.7★・離飯店走 8 分！）',
        titleEn: 'Dinner: Hakata Motsunabe Maedaya Sohonten (4.7★ · 8m from Hotel!)',
        noteZh: '由布院之森 19:28 抵博多，筑紫口走 6 分直接開吃濃郁味噌牛腸鍋（無公休至 24:00），吃完走 8 分回 FFFFFF HOTEL！',
        noteEn: '6 min walk from Chikushi Exit right after train arrives! Open daily till 24:00 — book 20:00 ahead!',
        badge: '預約 20:00',
        badgeTone: 'emerald',
        mapsQuery: '博多もつ鍋 前田屋 総本店',
        bookingUrl: 'https://maedayasouhonten.owst.jp/',
        bookingLabelZh: '官網訂位',
      },
    ],
    optionsZh: [
      '若由布院之森未搶到理想班次 → 備案「特急由布 1 號（07:43→10:02，10:30 搶心頭香）」或「高速巴士ゆふいん号（¥2,880–3,250）」。',
    ],
    optionsEn: [
      'Backup if Yufuin no Mori sells out: Ltd Exp Yufu 1 (07:43→10:02) or Yufuin-go Highway Bus.',
    ],
  };

  const day7: SashaDayPlan = {
    dayId: 'day-7',
    dayLabel: 'Day 7',
    dateLabel: '2/3（三）Wed',
    themeZh:
      variant === 'plan-b-west'
        ? '【方案 B 東線】10:00 退房寄博多站 → 住吉／東長寺／櫛田／Full Full → 武藏和牛 → 博多掃貨返台'
        : '10:00 退房寄博多站 → 住吉神社／Full Full → 武藏黑毛和牛 → PRESS BUTTER SAND＆博多掃貨返台',
    themeEn:
      variant === 'plan-b-west'
        ? '[Plan B East] 10:00 Checkout & Bags → Sumiyoshi / Tochoji / Kushida / Full Full → Musashi → Airport'
        : '10:00 Checkout & Bags → Sumiyoshi Shrine / Full Full → Musashi Wagyu → PRESS BUTTER SAND & Airport',
    transitPillZh: '15:45 領行李 → 16:15 搭計程車往機場 3F（先辦新制退稅再託運！）',
    transitPillEn: '15:45 Bags → 16:15 JPN Taxi to FUK 3F (Clear Post-Nov 2026 Tax-Free BEFORE bag drop!)',
    stops: [
      {
        time: '09:40 – 10:00',
        titleZh: 'FFFFFF HOTEL 10:00 退房 → 博多站筑紫口寄放行李',
        titleEn: 'FFFFFF HOTEL 10:00 Checkout → Hakata Chikushi Bag Drop',
        noteZh: '優先放筑紫口大型置物櫃（¥1,000）；若滿櫃上「筑紫口樓梯 2F 左手邊」人工寄放（佐川急便），不看體積每件 ¥1,000（2 件 ¥2,000），開放 10:00–20:00！',
        noteEn: 'Chikushi Exit lockers (¥1,000) OR up Chikushi stairs to 2F LEFT Manned Counter (¥1,000/pc any size, 10:00–20:00!).',
        badge: '2F 人工 ¥1,000/件',
        badgeTone: 'indigo',
        mapsQuery: '博多駅 筑紫口',
      },
      variant === 'plan-b-west'
        ? {
            time: '10:15',
            titleZh: '博多舊市街精華：住吉神社 → 東長寺福岡大佛 → 櫛田神社 → Full Full 明太子法棍',
            titleEn: 'East Hakata Heritage: Sumiyoshi Shrine → Tochoji Buddha → Kushida → Full Full',
            noteZh: '週三全部有開！離飯店＆博多站最近的一條龍，順路買現烤明太子法棍。',
            noteEn: 'All open Wednesdays! Closest loop to Hakata Station & hotel.',
            mapsQuery: '筑前國一之宮 住吉神社',
          }
        : {
            time: '10:15',
            titleZh: '筑前國一之宮 住吉神社（或 Full Full 明太子麵包安可場）',
            titleEn: 'Sumiyoshi Shrine Morning Walk (or Full Full Encore)',
            noteZh: '日本三大住吉神社，離飯店／博多站步行僅 10 分！週三 Full Full 也有開可補買現烤法棍。',
            noteEn: 'Serene cedar shrine 10 min walk from hotel/station (or Wed Full Full encore!).',
            mapsQuery: '筑前國一之宮 住吉神社',
          },
      {
        time: '11:30',
        titleZh: '壓軸午餐：武藏黑毛和牛 博多牛まぶし 武蔵（博多筑紫口本店）',
        titleEn: 'Finale Lunch: Musashi Kuroge Wagyu Hakata Main Store',
        noteZh: '博多筑紫口走 2 分鐘！❌週二休→週三完美收官，11:30 第一輪入座（備日圓現金）。',
        noteEn: '2 min from Chikushi Exit! Closed Tue → OPEN Wed! Arrive 11:30 opening (JPY cash).',
        badge: '⚠️ 備現金',
        badgeTone: 'amber',
        mapsQuery: '黒毛和牛 博多牛まぶし 武蔵 博多',
      },
      {
        time: '13:00',
        titleZh: '博多站一站式掃貨：PRESS BUTTER SAND（甘王草莓限定）＋ 博多站地下街 ＋ AMU／博多阪急（95 折）',
        titleEn: 'Hakata Station Haul: PRESS BUTTER SAND (Amaou Exclusive!) + Underground Mall + AMU / Hankyu',
        noteZh: 'JR 博多站 1F 買九州限定甘王草莓夾心餅、地下街＆阪急 B1 買齊伴手禮免淋雨！',
        noteEn: 'Grab Kyushu-exclusive Amaou Strawberry Press Butter Sand & final souvenirs indoors.',
        badge: '九州限定甘王',
        badgeTone: 'emerald',
        mapsQuery: 'PRESS BUTTER SAND 博多駅店',
      },
      {
        time: '15:45 → 16:15',
        titleZh: '博多站領行李 → 16:15 三人同出往福岡機場國際線 3F（BR119 19:55 / BR101 20:55）',
        titleEn: 'Collect Bags → 16:15 Depart Together for FUK Int’l 3F (BR119 / BR101)',
        noteZh: '16:40 抵 3F（避開 17:00 塞車！），⚠️ 託運前先辦 2026/11 新制退稅查驗，再一起出關吃晚餐逛免稅店！',
        noteEn: 'Arrive 16:40; ⚠️ clear Post-Nov 2026 Tax-Free BEFORE airline bag drop, then dine airside!',
        badge: '先退稅再託運',
        badgeTone: 'rose',
        mapsQuery: '福岡空港 国際線旅客ターミナル',
      },
    ],
    optionsZh: [
      '回程長榮 BR119（高雄）含 2 件 23kg 託運，伴手禮可放心掃貨！消耗品免稅商品切勿在日本境內拆封。',
    ],
    optionsEn: [
      'BR119 (KHH) has 2×23kg checked luggage; keep tax-free consumables unopened until departure.',
    ],
  };

  return [day1, day2, day3, day4, day5, day6, day7];
}

function buildPlainTextExport(variant: PlanVariantMeta, days: SashaDayPlan[]): string {
  const lines: string[] = [
    `《The Paths to Liberty》福岡・日田 7 天 6 夜 — 行程莎夏版（${variant.nameZh}）`,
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
      lines.push(`💡 彈性選項：${d.optionsZh.join(' / ')}`);
    }
    lines.push('');
  }
  lines.push('【超實用備忘】');
  lines.push('• 搶票：1/2（六）09:00 台灣時間搶 2/2 由布院之森 1 號 & 6 號（JR 北九州 5 日券 1/29–2/2）');
  lines.push('• Day 7 行李：博多站筑紫口置物櫃；滿櫃上筑紫口樓梯 2F 左手邊人工寄放（¥1,000/件至 20:00）');
  lines.push('• 緊急就醫：JNTO 24H 中文熱線 050-3816-2787（救護車 119），帶護照＋現金，留收據正本＆診斷書 6 個月內健保核退');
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
  const [variantId, setVariantId] = useState<PlanVariantId>('plan-a-plus');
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
              {t('SASHA EDITION · STREAMLINED DOC VIEW', '行程莎夏版 · 精簡質感手冊（同步 Google Maps 97 地標）', lang)}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900">
              {t(
                'The Paths to Liberty — Fukuoka & Hita',
                '《The Paths to Liberty》福岡・日田 7 天 6 夜精華版',
                lang
              )}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
              {t(
                'Designed like a clean Google Doc: optimized zero-backtrack order, closed-day verified, with flexible dining/route options at a glance. Switch between 3 route plans below!',
                '像精裝版 Google Doc 一樣乾淨好讀：全部 97 個 Google Maps 地標已依地理順路與公休日優化排序，保留最實用的順序與彈性選項，點下方即可切換 3 種路線組合！',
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
                ? t('Copied to Clipboard!', '已複製文字版（可貼 LINE / Doc）', lang)
                : t('Copy Clean Doc', '一鍵複製文字版', lang)}
            </button>
            <button
              onClick={onOpenPrintView}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {t('Print', '列印', lang)}
            </button>
            <a
              href={GROUP_GOOGLE_MAPS_LIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t('97 Maps Pins', '97 地標清單', lang)}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Minimal 4-Cell Trip Fact Sheet */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl bg-white/90 border border-stone-200/80 px-3.5 py-2.5">
            <span className="font-extrabold text-stone-900">📅 {t('Dates & Group:', '日期與旅伴：', lang)}</span>{' '}
            <span className="text-stone-700">2027/1/28（四）– 2/3（三）· 建亨・又瑄・軒旻（3 人）</span>
          </div>
          <div className="rounded-2xl bg-white/90 border border-stone-200/80 px-3.5 py-2.5">
            <span className="font-extrabold text-stone-900">🏨 {t('Hotel:', '住宿：', lang)}</span>{' '}
            <span className="text-stone-700">
              {activeHotel ? activeHotel.name.zh : 'FFFFFF HOTEL（エフホテル）'} · 博多站南 2-13-1（16:00–22:00 入住／10:00 退房）
            </span>
          </div>
          <div className="rounded-2xl bg-white/90 border border-stone-200/80 px-3.5 py-2.5">
            <span className="font-extrabold text-stone-900">✈️ {t('Flights:', '航班會合：', lang)}</span>{' '}
            <span className="text-stone-700">
              去 BR120(18:55)＋BR102(19:55) 1F Tully’s 會合｜回 BR119(19:55)＋BR101(20:55) 16:15 同出
            </span>
          </div>
          <div className="rounded-2xl bg-white/90 border border-stone-200/80 px-3.5 py-2.5">
            <span className="font-extrabold text-stone-900">🚂 {t('Rail Pass & Alarm:', '周遊券＆搶票：', lang)}</span>{' '}
            <span className="text-stone-700">
              JR 北九州 5 日券（1/29–2/2）｜⏰ <strong className="text-rose-700">1/2 09:00 搶由布院之森 1 號＆6 號</strong>
            </span>
          </div>
        </div>

        {/* 3 Optimized Route Plan Options Switcher */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-500">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            {t('Choose Route Combination (3 Zero-Conflict Options)', '選擇路線組合方案（3 種零公休衝突優化版，即時切換對照）', lang)}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {PLAN_VARIANTS.map((v) => {
              const selected = v.id === variantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`text-left rounded-2xl border p-3.5 transition cursor-pointer space-y-1.5 ${
                    selected
                      ? 'border-2 border-amber-500 bg-amber-50/80 shadow-xs ring-2 ring-amber-100'
                      : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-stone-900">
                      {v.emoji} {lang === 'en' ? v.nameEn : v.nameZh}
                    </span>
                    {selected && (
                      <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-extrabold text-white shrink-0">
                        {t('Active', '檢視中', lang)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {lang === 'en' ? v.diffHighlightEn : v.diffHighlightZh}
                  </p>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-amber-900 bg-amber-50/70 border border-amber-200/80 rounded-xl px-3 py-2">
            <strong>{t('Best for:', '適合情境：', lang)}</strong>{' '}
            {lang === 'en' ? activeVariant.bestForEn : activeVariant.bestForZh}
          </p>
        </div>
      </section>

      {/* Clean Day-by-Day Document Pages */}
      <div className="space-y-4">
        {days.map((day) => (
          <article
            key={day.dayId}
            className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
          >
            {/* Day Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-3.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-stone-900 px-2.5 py-0.5 text-xs font-black text-white">
                    {day.dayLabel}
                  </span>
                  <span className="text-xs font-extrabold text-amber-800">{day.dateLabel}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                    <Train className="h-3 w-3 text-stone-500" />
                    {lang === 'en' ? day.transitPillEn : day.transitPillZh}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-stone-900 leading-snug">
                  {lang === 'en' ? day.themeEn : day.themeZh}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToItinerary(day.dayId)}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-bold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer shrink-0"
              >
                <Calendar className="h-3 w-3" />
                {t('Open Detailed Day', '切換詳細版編輯', lang)}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {/* Streamlined Ordered Sequence */}
            <ol className="divide-y divide-stone-100">
              {day.stops.map((stop, idx) => (
                <li key={`${day.dayId}-${idx}`} className="py-2.5 first:pt-0 last:pb-0 flex gap-3 sm:gap-4 items-start">
                  <div className="w-20 sm:w-24 shrink-0 pt-0.5">
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-stone-800">
                      <Clock className="h-3 w-3 text-amber-600 shrink-0" />
                      {stop.time}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {stop.mapsQuery ? (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.mapsQuery)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1 text-sm font-extrabold text-stone-900 hover:text-emerald-700 transition"
                        >
                          <span className="group-hover:underline">
                            {lang === 'en' ? stop.titleEn : stop.titleZh}
                          </span>
                          <MapPin className="h-3.5 w-3.5 text-emerald-600/80 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-sm font-extrabold text-stone-900">
                          {lang === 'en' ? stop.titleEn : stop.titleZh}
                        </span>
                      )}

                      {stop.badge && (
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold ${badgeClasses(stop.badgeTone)}`}
                        >
                          {stop.badge}
                        </span>
                      )}

                      {stop.bookingUrl && (
                        <a
                          href={stop.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 rounded-md bg-orange-600 px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-orange-500 transition"
                        >
                          {stop.bookingLabelZh || '預約'}
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed">
                      {lang === 'en' ? stop.noteEn : stop.noteZh}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Flexible Options Box */}
            {day.optionsZh.length > 0 && (
              <div className="rounded-2xl bg-stone-50 border border-stone-200/80 px-3.5 py-2.5 text-xs text-stone-700 space-y-1">
                <p className="font-extrabold text-stone-800 text-[11px]">
                  💡 {t('Flexible Options & Swaps', '當天彈性選項／替代方案', lang)}
                </p>
                {(lang === 'en' ? day.optionsEn : day.optionsZh).map((opt, i) => (
                  <p key={i} className="leading-relaxed">
                    • {opt}
                  </p>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Compact 4-Pillar Pocket Reference Card */}
      <section className="rounded-3xl border border-stone-200 bg-stone-900 text-stone-100 p-5 sm:p-6 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-black text-amber-300">
          <AlertCircle className="h-4 w-4" />
          {t('Pocket Essentials — 4 Things Not to Forget', '莎夏口袋重點備忘（出門前掃一眼就好）', lang)}
        </div>
        <div className="grid sm:grid-cols-2 gap-3 text-xs leading-relaxed">
          <div className="rounded-2xl bg-white/10 p-3 space-y-1">
            <p className="font-extrabold text-amber-200">🔥 必搶＆必預約清單</p>
            <p className="text-stone-200">
              1/2（六）09:00 台灣時間搶由布院之森（1 號＆6 號）｜預約：水炊き鳥田、前田屋總本店、Sabataro 08:30、だしいなり海木、博多天ぷら ながおか（❌週二三休）、日田巨人計程車。
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 space-y-1">
            <p className="font-extrabold text-amber-200">🧳 最後一天博多行李寄放</p>
            <p className="text-stone-200">
              FFFFFF HOTEL 10:00 退房 → 放筑紫口大型置物櫃（¥1,000）；若滿櫃上「筑紫口樓梯 2F 左手邊」人工寄放（佐川急便），算件不看體積 ¥1,000/件（2 件 ¥2,000），可放到 20:00！
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 space-y-1">
            <p className="font-extrabold text-amber-200">📱 網路＆機場交通避雷</p>
            <p className="text-stone-200">
              iPhone 相簿裝 eSIM：開「相機」→ 左下相片簿 → 長按 QR → 加入 eSIM；出國前開 VoLTE＋Wi-Fi Calling。機場地鐵只在國內線、博多直達巴士原則無現金、JR 九州 Pass 不能搭小倉新幹線！
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 space-y-1">
            <p className="font-extrabold text-rose-300">🏥 日本生病就醫＆健保核退</p>
            <p className="text-stone-200">
              JNTO 24H 中文熱線 <strong>050-3816-2787</strong>（救護車 119）。診所多僅收現金、看診須出示護照；留妥「收據正本＋明細＋診斷書」，6 個月內可申請台灣健保核退（有上限）。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
