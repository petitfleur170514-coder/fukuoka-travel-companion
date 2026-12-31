import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Swords,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  CheckCircle2,
  Circle,
  MapPin,
  Train,
  CarTaxiFront,
  ExternalLink,
  Camera,
  Plus,
  Trash2,
  ShoppingBag,
  Compass,
  BookOpen,
  Smartphone,
} from 'lucide-react';
import type { AppDataset, LanguageMode, LocalizedText, TimeSlot } from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import { externalSourceService } from '../../services/externalSourceService';
import { buildPlaceGoogleMapsUrl } from '../../logic/maps';
import type { JapaneseCardData } from '../common/JapaneseCardModal';
import { AddToItineraryPicker } from '../common/AddToItineraryPicker';

interface AotCharacterSlide {
  id: string;
  name: LocalizedText;
  title: LocalizedText;
  quoteJa: string;
  quoteZh: string;
  quoteEn: string;
  imageUrl: string;
  isWidescreen?: boolean;
  accentGradient: string;
  badgeColor: string;
  pilgrimageNote: LocalizedText;
  isCustom?: boolean;
}

const BANNER_URL =
  'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg';

const OFFICIAL_SLIDES: AotCharacterSlide[] = [
  {
    id: 'char-eren-freedom',
    name: { en: 'Eren Yeager — “Freedom!” Above the Clouds', zh: '艾連・葉卡 — 雲端上的「自由だ…！」', ja: 'エレン・イェーガー（第131話「自由だ…」名場面）' },
    title: {
      en: 'Iconic Chapter 131 / Final Chapters Scene · The Paths to Liberty',
      zh: '完結篇／漫畫第 131 話傳奇名場面・張開雙臂擁抱雲端自由',
    },
    quoteJa: '「自由だ……！」',
    quoteZh: '「這就是……自由啊……！」',
    quoteEn: '“This is… FREEDOM!!”',
    imageUrl:
      'https://static.wikia.nocookie.net/shingekinokyojin/images/5/5a/Eren_attains_freedom.png/revision/latest/scale-to-width-down/1000',
    isWidescreen: true,
    accentGradient: 'from-sky-950 via-slate-900 to-indigo-950',
    badgeColor: '#0284C7',
    pilgrimageNote: {
      en: 'Relive Eren’s unforgettable journey—from Oyama Dam (Wall Maria) to the 10th-Anniversary Tree on the Hill at Taira-baru & ANNEX original manuscripts!',
      zh: '重溫艾連從大山大壩仰望高牆、田來原「山丘上的那棵樹」，到 ANNEX 原畫展與雲端「自由！」的震撼旅程！',
    },
  },
  {
    id: 'char-levi',
    name: { en: 'Levi Ackerman', zh: '里維・阿卡曼（兵長）', ja: 'リヴァイ・アッカーマン' },
    title: {
      en: "Humanity's Strongest Soldier · Survey Corps Captain",
      zh: '人類最強士兵・調查兵團兵長',
    },
    quoteJa: '「悔いが残らない方を自分で選べ」',
    quoteZh: '「選擇不會讓自己後悔的路吧。」',
    quoteEn: '“Make the choice you will regret the least.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b45627-CR68RyZmddGG.png',
    accentGradient: 'from-emerald-950 via-slate-900 to-teal-950',
    badgeColor: '#059669',
    pilgrimageNote: {
      en: '1:1 Captain Levi bronze statue greets you right outside JR Hita Station South Exit!',
      zh: 'JR 日田站南口一出站，1:1 里維兵長銅像即刻迎接！運河城 Zone8 也曾展售縮小複製像。',
    },
  },
  {
    id: 'char-eren',
    name: { en: 'Eren Yeager (Final Season)', zh: '艾連・葉卡（最終季）', ja: 'エレン・イェーガー' },
    title: {
      en: 'The Attack Titan · Founding & War Hammer Titan',
      zh: '進擊的巨人・始祖與戰錘巨人繼承者',
    },
    quoteJa: '「戦わなければ勝てない…戦え！」',
    quoteZh: '「如果不戰鬥，就贏不了。戰鬥吧！」',
    quoteEn: '“If you don’t fight, you can’t win. Tatakae!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b40882-dsj7IP943WFF.jpg',
    accentGradient: 'from-stone-950 via-red-950 to-slate-900',
    badgeColor: '#DC2626',
    pilgrimageNote: {
      en: 'Visit young Eren’s statue at Oyama Dam & the 10th-Anniversary Tree on the Hill at Taira-baru!',
      zh: '朝聖大山大壩幼年艾連銅像與田來原「山丘上的那棵樹」！',
    },
  },
  {
    id: 'char-mikasa',
    name: { en: 'Mikasa Ackerman', zh: '米卡莎・阿卡曼', ja: 'ミカサ・アッカーマン' },
    title: {
      en: '104th Cadet Corps #1 · Ackerman Prodigy',
      zh: '第 104 期訓練兵首席・紅圍巾的守護者',
    },
    quoteJa: '「この世界は残酷だ…そしてとても美しい」',
    quoteZh: '「這個世界很殘酷，但也非常美麗。」',
    quoteEn: '“This world is cruel… yet so beautiful.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b40881-F3gr1PkreDvj.png',
    accentGradient: 'from-rose-950 via-slate-900 to-zinc-950',
    badgeColor: '#E11D48',
    pilgrimageNote: {
      en: 'Admire Mikasa’s iconic manga manuscripts & digital displays at AoT Museum ANNEX!',
      zh: '在博物館 ANNEX 欣賞諫山創老師手繪原畫，以及大山大壩 EMA 幼年銅像！',
    },
  },
  {
    id: 'char-armin',
    name: { en: 'Armin Arlert', zh: '阿爾敏・亞魯雷特', ja: 'アルミン・アルレルト' },
    title: {
      en: '15th Survey Corps Commander · Colossal Titan',
      zh: '調查兵團第十五代團長・夢想看見大海的智將',
    },
    quoteJa: '「何も捨てることができない人には、何も変えることはできない」',
    quoteZh: '「什麼都無法捨棄的人，什麼也改變不了。」',
    quoteEn: '“Someone who can’t sacrifice anything can’t change anything.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46494-g7xYYuBtYPnO.png',
    accentGradient: 'from-sky-950 via-slate-900 to-indigo-950',
    badgeColor: '#0284C7',
    pilgrimageNote: {
      en: 'See young Armin beside Eren & Mikasa at Oyama Dam + use the official AR app to summon the Colossal Titan over the dam!',
      zh: '大山大壩除了 EMA 銅像外，打開《進撃の日田》AR App 還能拍到超大型巨人從水壩後探頭！',
    },
  },
  {
    id: 'char-erwin',
    name: { en: 'Erwin Smith', zh: '艾爾文・史密斯（團長）', ja: 'エルヴィン・スミス' },
    title: {
      en: '13th Survey Corps Commander · Strategist',
      zh: '調查兵團第十三代團長・永遠的精神領袖',
    },
    quoteJa: '「心臓を捧げよ！」',
    quoteZh: '「獻出你們的心臟吧！」',
    quoteEn: '“Dedicate your hearts! Shinzou wo Sasageyo!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46496-Mu86MENd5wNB.png',
    accentGradient: 'from-amber-950 via-slate-900 to-emerald-950',
    badgeColor: '#D97706',
    pilgrimageNote: {
      en: 'Explore Hajime Isayama’s storyboards of the Shiganshina Charge at HITA Museum & ANNEX!',
      zh: '在日田雙館近距離欣賞瑪利亞之牆奪還戰與團長衝鋒的震撼分鏡原畫！',
    },
  },
  {
    id: 'char-hange',
    name: { en: 'Hange Zoë', zh: '漢吉・佐耶', ja: 'ハンジ・ゾエ' },
    title: {
      en: '14th Survey Corps Commander · Titan Researcher',
      zh: '調查兵團第十四代團長・巨人狂熱研究者',
    },
    quoteJa: '「やっぱり巨人って素晴らしいな！」',
    quoteZh: '「巨人果然太迷人了！」',
    quoteEn: '“Titans really are incredible!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b71121-7R7CnQd3lHgt.png',
    accentGradient: 'from-violet-950 via-slate-900 to-indigo-950',
    badgeColor: '#7C3AED',
    pilgrimageNote: {
      en: 'Collect every digital & paper stamp across Hita with the official Stamp Rally & Coupons!',
      zh: '像漢吉一樣發揮研究精神，用官方手機 App 集章＋觀光案內所集章冊跑遍日田！',
    },
  },
  {
    id: 'char-jean',
    name: { en: 'Jean Kirstein', zh: '約翰・基爾休坦', ja: 'ジャン・キルシュタイン' },
    title: {
      en: '104th Cadet Corps #6 · Survey Corps Officer',
      zh: '第 104 期訓練兵第 6 名・最有擔當的實戰指揮官',
    },
    quoteJa: '「もう灰になった骨が…俺を許してくれねえんだよ」',
    quoteZh: '「那些化為灰燼的同伴遺骨……是不會原諒我的。」',
    quoteEn: '“Those charred bones wouldn’t forgive me if I looked away.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46498-ritqAj9FW6jX.png',
    accentGradient: 'from-amber-950 via-stone-900 to-slate-950',
    badgeColor: '#B45309',
    pilgrimageNote: {
      en: 'Hunt Jean & 104th Corps acrylic stands and vintage badges at Animate PARCO & Hakata Surugaya!',
      zh: '約翰與 104 期成員周邊可在日田博物館商店、天神 animate 與博多丸井駿河屋／指南針挖寶！',
    },
  },
  {
    id: 'char-connie',
    name: { en: 'Connie Springer', zh: '科尼・史普林格', ja: 'コニー・スプリンガー' },
    title: {
      en: '104th Cadet Corps #8 · Survey Corps Veteran',
      zh: '第 104 期訓練兵第 8 名・熱血重情義的戰友',
    },
    quoteJa: '「母ちゃんが誇れる兵士になるんだ！」',
    quoteZh: '「我要成為能讓媽媽感到驕傲的士兵！」',
    quoteEn: '“I’m going to become a soldier my mom can be proud of!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/n46486-izhPjzut6WCZ.png',
    accentGradient: 'from-teal-950 via-slate-900 to-zinc-950',
    badgeColor: '#0F766E',
    pilgrimageNote: {
      en: 'Look for 104th trio (Jean, Connie & Sasha) art displays & limited badges in Hita & Mandarake Fukuoka!',
      zh: '在日田博物館與天神 Mandarake 尋找約翰、科尼與莎夏 104 期活寶組的絕版周邊與畫冊！',
    },
  },
  {
    id: 'char-sasha',
    name: { en: 'Sasha Blouse', zh: '莎夏・布勞斯', ja: 'サシャ・ブラウス' },
    title: {
      en: '104th Cadet Corps #9 · Marksman & Foodie Legend',
      zh: '第 104 期訓練兵第 9 名・神射手與永遠的美食靈魂',
    },
    quoteJa: '「肉…！！！」',
    quoteZh: '「肉……！！！」',
    quoteEn: '“MEAT…!!!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b45887-QPtJH0KwqthW.jpg',
    accentGradient: 'from-orange-950 via-slate-900 to-amber-950',
    badgeColor: '#EA580C',
    pilgrimageNote: {
      en: 'Eat Sofuren Hita Yakisoba (Hajime Isayama’s high-school workplace) & Kyushu Kuroge Wagyu in Fukuoka!',
      zh: '必吃諫山創高中打工的「想夫戀日田炒麵」，回福岡再大吃黑毛和牛武藏與橫政厚切牛舌！',
    },
  },
  {
    id: 'char-reiner',
    name: { en: 'Reiner Braun', zh: '萊納・布朗', ja: 'ライナー・ブラウン' },
    title: {
      en: 'Armored Titan · 104th Cadet Corps #2 · Marley Warrior',
      zh: '鎧甲巨人・第 104 期第 2 名・瑪雷戰士副長',
    },
    quoteJa: '「俺が鎧の巨人で、こいつが超大型巨人ってやつだ」',
    quoteZh: '「我就是鎧甲巨人，而他就是超大型巨人。」',
    quoteEn: '“I’m the Armored Titan, and he’s the Colossal Titan.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46484-P6A2GjNQn49F.png',
    accentGradient: 'from-yellow-950 via-stone-900 to-slate-950',
    badgeColor: '#CA8A04',
    pilgrimageNote: {
      en: 'Spot Marley Warrior arc exhibits & iconic Wall Rose confession manuscripts inside ANNEX!',
      zh: '在 ANNEX 展區重溫牆上世紀大自白與瑪雷篇震撼劇情分鏡！',
    },
  },
  {
    id: 'char-annie',
    name: { en: 'Annie Leonhart', zh: '亞妮・雷恩哈特', ja: 'アニ・レオンハート' },
    title: {
      en: 'Female Titan · 104th Cadet Corps #4 · Martial Arts Master',
      zh: '女巨人・第 104 期第 4 名・格鬥術天才',
    },
    quoteJa: '「頼むから…父さんの元へ帰らせてくれ」',
    quoteZh: '「拜託了……讓我回到爸爸身邊吧。」',
    quoteEn: '“Please… just let me go back to my father.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46490-tan274Ifc1Jf.jpg',
    accentGradient: 'from-cyan-950 via-slate-900 to-indigo-950',
    badgeColor: '#0891B2',
    pilgrimageNote: {
      en: 'Search Female Titan figures & rare Annie character goods at Surugaya (Hakata Marui 6F) & Mandarake!',
      zh: '想收女巨人模型或亞妮稀有立牌，推薦衝博多丸井 6F 駿河屋、7F 指南針與大名 Mandarake！',
    },
  },
  {
    id: 'char-bertholdt',
    name: { en: 'Bertholdt Hoover', zh: '貝爾托特・胡佛', ja: 'ベルトルト・フーバー' },
    title: {
      en: 'Colossal Titan · 104th Cadet Corps #3 · Marley Warrior',
      zh: '超大型巨人・第 104 期第 3 名・故事開端的象徵',
    },
    quoteJa: '「誰も悪くないんだ…ただ、この世界が残酷なだけなんだ」',
    quoteZh: '「誰也沒有錯……只是這個世界實在太殘酷了。」',
    quoteEn: '“Nobody’s in the wrong… this world is just that cruel.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46488-wm6HvkdkHoZu.jpg',
    accentGradient: 'from-red-950 via-stone-900 to-zinc-950',
    badgeColor: '#991B1B',
    pilgrimageNote: {
      en: 'At Oyama Dam, use the Attack on Hita AR App to see the Colossal Titan peering right over the 94m dam wall!',
      zh: '在大山大壩使用官方 AR App，重現第 1 話超大型巨人從 94 公尺高牆探出頭的經典畫面！',
    },
  },
  {
    id: 'char-pieck',
    name: { en: 'Pieck Finger', zh: '皮克・芬格爾', ja: 'ピーク・フィンガー' },
    title: {
      en: 'Cart Titan · Marley Warrior Tactician',
      zh: '車力巨人・冷靜機敏的瑪雷戰士智將',
    },
    quoteJa: '「私はマーレを信じてない。信じてるのは、一緒に戦ってきた仲間だけだ」',
    quoteZh: '「我不相信瑪雷，我只相信一路並肩作戰的夥伴。」',
    quoteEn: '“I don’t trust Marley. I trust the comrades who fought alongside me.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b125603-Z2rgiHUGbAmY.png',
    accentGradient: 'from-slate-900 via-teal-950 to-indigo-950',
    badgeColor: '#0D9488',
    pilgrimageNote: {
      en: 'Fan-favorite Marley tactician! Look for Final Season Pieck figures, acrylics & badges at Animate PARCO & Hakata Surugaya!',
      zh: '最終季人氣爆棚的皮克小姐！可在天神 PARCO animate ANNEX、博多丸井 6F 駿河屋與大名 Mandarake 尋找最終季皮克立牌與景品！',
    },
  },
];

const CUSTOM_PHOTOS_KEY = 'fukuoka_aot_custom_photos_v1';

interface AotPilgrimageHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onToggleChecklist: (stepId: string) => void;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
  onAddPlaceToItinerary: (placeId: string, dayId: string, slot?: TimeSlot) => void;
  onNavigateToItinerary: (dayId: string) => void;
  onNavigateToTransit: (
    subTab: 'route' | 'map' | 'passes',
    fromStationId?: string,
    toStationId?: string
  ) => void;
  onNavigateToPlaces: (query?: string) => void;
}

export const AotPilgrimageHub: React.FC<AotPilgrimageHubProps> = ({
  dataset,
  lang,
  onToggleChecklist,
  onShowJapaneseCard,
  onAddPlaceToItinerary,
  onNavigateToItinerary,
  onNavigateToTransit,
  onNavigateToPlaces,
}) => {
  const [customSlides, setCustomSlides] = useState<AotCharacterSlide[]>(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_PHOTOS_KEY);
      if (raw) return JSON.parse(raw) as AotCharacterSlide[];
    } catch {
      // ignore
    }
    return [];
  });

  const slides = useMemo(() => [...OFFICIAL_SLIDES, ...customSlides], [customSlides]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [intervalSec, setIntervalSec] = useState<5 | 10 | 20 | 30>(20);
  const [imgErrorIds, setImgErrorIds] = useState<Record<string, boolean>>({});
  const [showAddPhoto, setShowAddPhoto] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCaption, setCustomCaption] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeIdx = activeIdx >= slides.length ? 0 : activeIdx;
  const current = slides[safeIdx] ?? OFFICIAL_SLIDES[0];

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_PHOTOS_KEY, JSON.stringify(customSlides));
    } catch {
      // ignore
    }
  }, [customSlides]);

  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, intervalSec * 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, intervalSec, slides.length]);

  const goNext = () => setActiveIdx((prev) => (prev + 1) % slides.length);
  const goPrev = () => setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);

  // Pull all AoT pilgrimage & merch places dynamically from dataset.places
  const aotPlaces = useMemo(
    () =>
      dataset.places.filter(
        (p) =>
          p.tags.includes('aot-merch') ||
          p.id.includes('hita') ||
          p.name.zh.includes('進擊的巨人')
      ),
    [dataset.places]
  );

  const hitaSpots = aotPlaces.filter(
    (p) => p.neighborhood === 'daytrip' && p.id !== 'place-hita-forest-adventure'
  );
  const fukuokaMerchSpots = aotPlaces.filter((p) => p.neighborhood !== 'daytrip');

  const completedCount = [...hitaSpots, ...fukuokaMerchSpots].filter(
    (p) => dataset.checklistState[`aot-${p.id}`]
  ).length;
  const totalChecklist = hitaSpots.length + fukuokaMerchSpots.length;
  const progressPct = totalChecklist > 0 ? Math.round((completedCount / totalChecklist) * 100) : 0;

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCustomUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    const newSlide: AotCharacterSlide = {
      id: `custom-${Date.now()}`,
      name: {
        en: customTitle.trim() || 'Custom AoT Photo',
        zh: customTitle.trim() || '自訂進擊的巨人珍藏圖',
      },
      title: {
        en: 'Custom Gallery Addition',
        zh: '自訂輪播圖片',
      },
      quoteJa: '「心臓を捧げよ！」',
      quoteZh: customCaption.trim() || '自由之路 — 進擊的巨人聖地巡禮',
      quoteEn: customCaption.trim() || 'The Paths to Liberty — Attack on Titan Pilgrimage',
      imageUrl: customUrl.trim(),
      accentGradient: 'from-emerald-950 via-slate-900 to-slate-950',
      badgeColor: '#10B981',
      pilgrimageNote: {
        en: 'Saved locally in your browser rotation gallery.',
        zh: '已加入本機輪播牆，可隨時刪除或新增更多圖片！',
      },
      isCustom: true,
    };
    setCustomSlides((prev) => [...prev, newSlide]);
    setActiveIdx(slides.length);
    setCustomTitle('');
    setCustomCaption('');
    setCustomUrl('');
    setShowAddPhoto(false);
  };

  const handleDeleteCustom = (id: string) => {
    setCustomSlides((prev) => prev.filter((s) => s.id !== id));
    setActiveIdx(0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Swords className="h-3.5 w-3.5" />
            ATTACK ON TITAN · 進擊的巨人聖地巡禮百科
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t(
              'Attack on Titan — Hita Pilgrimage Guide, AR App, Taxi & 14-Character Gallery',
              '《進擊的巨人》日田聖地巡禮百科・14 位角色輪播牆與周邊完全攻略',
              lang
            )}
          </h2>
        </div>

        <button
          onClick={() => setShowAddPhoto((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-600 hover:text-white transition"
        >
          <Camera className="h-4 w-4" />
          {t('Add Photo to Rotation', '新增圖片／合照到輪播', lang)}
        </button>
      </div>

      {/* Optional Add-Custom-Photo Panel */}
      {showAddPhoto && (
        <form
          onSubmit={handleAddCustomSlide}
          className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 space-y-3"
        >
          <p className="text-xs font-extrabold text-emerald-950">
            📸{' '}
            {t(
              'Paste an image URL or upload a photo from your device to add it to the rotation:',
              '貼上圖片網址，或從手機／電腦上傳照片加入輪播牆（存於本機瀏覽器）：',
              lang
            )}
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={t('Title', '標題（例：大山大壩 EMA 銅像！）', lang)}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
            />
            <input
              value={customCaption}
              onChange={(e) => setCustomCaption(e.target.value)}
              placeholder={t('Quote or caption', '台詞或備註', lang)}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
            />
            <input
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder={t('Image URL or Upload →', '圖片網址 (https://...) 或點下方上傳', lang)}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('Pick Photo from Device', '從手機／電腦選照片', lang)}
            </button>
            <button
              type="submit"
              disabled={!customUrl.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-600 disabled:opacity-40"
            >
              {t('Save to Rotation', '加入輪播牆', lang)}
            </button>
          </div>
        </form>
      )}

      {/* NEW: MAPPA 15TH ANNIVERSARY EXHIBITION (FUKUOKA — DAY 6 TUE 2/2) */}
      <section className="rounded-3xl border-2 border-amber-400/80 bg-gradient-to-r from-slate-950 via-rose-950 to-slate-900 text-white p-5 sm:p-6 shadow-lg space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/60 px-3 py-0.5 text-[11px] font-black text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {t(
                'NEW DAY 6 (2/2 TUE) CENTERPIECE · 103-PIN MAP SYNCED',
                '🆕 Day 6（2/2 週二）13:00–16:00 重頭戲・103 地標同步！',
                lang
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-black tracking-tight">
              {t(
                'MAPPA 15th Anniversary Exhibition — Fukuoka Asian Art Museum (7–8F)',
                '🎨 MAPPA 15 週年展（福岡亞洲美術館 7–8F・進擊的巨人「地鳴」！）',
                lang
              )}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
              {t(
                'Direct from Subway Nakasu-Kawabata Exit 6! Features Attack on Titan "The Rumbling" 3D installation, watercolor background art, visitor postcard & FREE Mikasa (Yui Ishikawa) voice guide (bring earphones!). Closed Wed → OPEN Tue 2/2 (09:30–18:00, last entry 17:30) with Open-Date Period Tickets (no timed slot needed)!',
                '地鐵中洲川端站 6 號出口直結！展出《進擊的巨人 The Final Season》「地鳴」3D 影像裝置、水彩美術原畫、免費入場特典明信片，以及三笠聲優石川由依「免費語音導覽」（🎧 務必自備耳機！）。❌每週三休館 → Day 6 週二 09:30–18:00 開館（最終 17:30），且 2/1 起免搶日時指定券！',
                lang
              )}
            </p>
            <p className="text-[11px] sm:text-xs text-amber-200/95 leading-relaxed pt-1 border-t border-white/15">
              {t(
                '⛩️ NEW Day 2 (1/29 Fri) Optional Add-on: Ohara Hachimangu Shrine (7m walk from Sofuren!) — 5 AoT collab omamori designs (¥2,000 each, ⚠️ CASH ONLY). 🚨 Amulet office (授与所) closes at 16:00 sharp (12:00–13:00 lunch break)!',
                '⛩️ 12/30 新增 Day 2（1/29 五）選配：大原八幡宮《進擊的巨人》聯名御守（距想夫戀本店步 7 分超順路！全 5 款各 ¥2,000・⚠️ 僅收現金）。🚨 授与所 16:00 準時關窗（12:00–13:00 午休），15:10 去最穩！',
                lang
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://exhibition06.ticket.artne.jp/#/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition shadow"
            >
              {t('ARTNE e-Ticket (¥2,000 · Guest OK)', 'ARTNE 購票（¥2,000・免註冊）', lang)}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://maps.app.goo.gl/8B3aoh9xrm2qb47Q8"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t('Museum Map', '美術館地圖', lang)}
            </a>
          </div>
        </div>
      </section>

      {/* HERO ROTATING 13-CHARACTER & FREEDOM CLOUDS SHOWCASE */}
      <section
        className={`relative overflow-hidden rounded-3xl border-2 border-slate-900 bg-gradient-to-br ${current.accentGradient} text-white shadow-xl`}
      >
        <img
          src={BANNER_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60" />

        <div
          className={`relative z-10 grid gap-6 p-5 sm:p-7 items-center ${
            current.isWidescreen ? 'lg:grid-cols-[440px_1fr]' : 'lg:grid-cols-[310px_1fr]'
          }`}
        >
          {/* Portrait / Widescreen Scene Frame */}
          <div
            className={`mx-auto w-full ${
              current.isWidescreen ? 'max-w-[440px]' : 'max-w-[280px] sm:max-w-[300px]'
            }`}
          >
            <div
              className={`relative overflow-hidden rounded-2xl border-2 border-white/25 bg-slate-900 shadow-2xl ${
                current.isWidescreen ? 'aspect-[16/10]' : 'aspect-[3/4]'
              }`}
            >
              {!imgErrorIds[current.id] ? (
                <img
                  key={current.id}
                  src={current.imageUrl}
                  alt={current.name.en}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrorIds((prev) => ({ ...prev, [current.id]: true }))
                  }
                  className={`h-full w-full object-cover transition-opacity duration-500 ${
                    current.isWidescreen ? 'object-center' : 'object-top'
                  }`}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-emerald-950 to-slate-950">
                  <Swords className="h-14 w-14 text-emerald-400 mb-3" />
                  <p className="text-lg font-black tracking-wide">{current.name.zh}</p>
                  <p className="text-xs text-emerald-300 mt-1">{current.name.ja}</p>
                </div>
              )}

              {/* Counter & Custom Delete */}
              <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow"
                  style={{ backgroundColor: current.badgeColor }}
                >
                  #{safeIdx + 1} / {slides.length}
                </span>
                {current.isCustom && (
                  <button
                    onClick={() => handleDeleteCustom(current.id)}
                    className="rounded-full bg-rose-600/90 p-1.5 text-white hover:bg-rose-500"
                    title="Remove custom photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Prev / Next Controls */}
              <button
                onClick={goPrev}
                aria-label="Previous character"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white backdrop-blur-xs hover:bg-black/80 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={goNext}
                aria-label="Next character"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white backdrop-blur-xs hover:bg-black/80 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Bottom Nameplate */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3.5 pt-8 pb-3">
                <p className="text-base font-black tracking-tight text-white">
                  {getLocalized(current.name, lang)}
                </p>
                {current.name.ja && (
                  <p className="text-[11px] font-semibold text-emerald-300">{current.name.ja}</p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Spotlight Quote, Controls & All 13 Character Avatars */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                {getLocalized(current.title, lang)}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/20 transition"
                >
                  {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {isPlaying ? t('Pause', '暫停輪播', lang) : t('Auto-Rotate', '開始輪播', lang)}
                </button>
                <select
                  value={intervalSec}
                  onChange={(e) => setIntervalSec(Number(e.target.value) as 5 | 10 | 20 | 30)}
                  aria-label="Rotation speed"
                  className="rounded-lg border border-white/20 bg-slate-900/90 px-2 py-1 text-[11px] font-bold text-slate-200"
                >
                  <option value={5}>5s</option>
                  <option value={10}>10s</option>
                  <option value={20}>20s</option>
                  <option value={30}>30s</option>
                </select>
              </div>
            </div>

            <blockquote className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xs space-y-1.5">
              <p className="text-base sm:text-lg font-black text-amber-300 tracking-wide">
                {current.quoteJa}
              </p>
              <p className="text-sm sm:text-base font-bold text-white">{current.quoteZh}</p>
              {lang !== 'zh' && <p className="text-xs italic text-slate-300">{current.quoteEn}</p>}
            </blockquote>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/50 p-3.5 text-xs text-emerald-100 leading-relaxed flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2 flex-1 min-w-[200px]">
                <Compass className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>{getLocalized(current.pilgrimageNote, lang)}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => onNavigateToTransit('route', 'st-hakata', 'st-hita')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-500 transition"
                >
                  <Train className="h-3.5 w-3.5" />
                  {t('Hakata → Hita', '查博多→日田交通', lang)}
                </button>
                <button
                  onClick={() => onNavigateToPlaces('進擊的巨人')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/25 transition"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {t('All AoT Spots', '巨人全部據點', lang)}
                </button>
              </div>
            </div>

            {/* All 13 Character Avatar Switcher */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-300">
                {t(
                  'Tap any character or iconic scene (14 slides — incl. Eren Freedom Clouds, Levi, 104th & Marley Warriors incl. Pieck):',
                  '點選角色頭像立即切換（收錄艾連雲端自由、兵長、EMA、團長、漢吉、約翰、科尼、莎夏、萊納、亞妮、貝爾托特、皮克）：',
                  lang
                )}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {slides.map((s, idx) => {
                  const selected = idx === safeIdx;
                  const shortLabel =
                    s.id === 'char-eren-freedom'
                      ? '☁️ 艾連・自由！'
                      : s.name.zh.split('（')[0].split('・')[0];
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveIdx(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-full border pl-1 pr-2.5 py-1 text-[11px] font-extrabold transition ${
                        selected
                          ? 'border-emerald-400 bg-emerald-500/25 text-white shadow-sm ring-2 ring-emerald-400/50'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <img
                        src={s.imageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-5 w-5 rounded-full object-cover object-top bg-slate-800"
                      />
                      <span>{shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEEP ATTACK ON TITAN ENCYCLOPEDIA & HITA PILGRIMAGE LOGISTICS */}
      <section className="grid gap-4 lg:grid-cols-2">
        {/* Card 1: Official Hita Pilgrimage Deep Guide (App AR, Taxi, Dual Museums, Statues) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-emerald-700" />
            {t(
              'Hita Attack on Titan Deep Guide (Statues, Dual Museums & AR App)',
              '大分日田《進擊的巨人》完整朝聖情報（銅像・雙館差異・AR App・包車）',
              lang
            )}
          </h3>

          <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="font-extrabold text-slate-900">1. 作者諫山創故鄉與高牆原型</p>
              <p className="mt-0.5">
                大分縣日田市四面被群山包圍的盆地地形，正是諫山創構思《進擊的巨人》高牆與「想看看牆外世界」的靈感發源地！當地官民攜手推動「進撃の日田」計畫，處處藏有銅像、角色彩繪人孔蓋與限定聯名。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="font-extrabold text-slate-900">2. 雙博物館展覽差異與省錢聯票</p>
              <ul className="mt-1 list-disc pl-4 space-y-0.5">
                <li>
                  <strong>本館（道之驛 水邊之鄉大山，09:30–17:00）</strong>：展示諫山創幼年繪畫、出道前手稿、工作桌模型與珍貴初期原畫（單館 ¥500）。
                </li>
                <li>
                  <strong>ANNEX 別館（札幌啤酒九州日田工廠內，10:00–19:00）</strong>：全 34 卷精選名場面原畫牆、老師親筆評論與巨型數位沉浸式漫畫劇場（單館 ¥700，可刷卡）。
                </li>
                <li className="font-bold text-emerald-800">
                  💡 <strong>雙館聯票 ¥1,000（省 ¥200）</strong>：強烈建議先在 ANNEX 刷卡買聯票，本館直接出示入場免煩惱！
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
              <p className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-emerald-700" />
                3. 官方《進撃の日田》手機 AR App ＋ 集章優惠券 ＋ 觀光計程車
              </p>
              <ul className="mt-1 list-disc pl-4 space-y-0.5 text-emerald-950">
                <li>
                  <strong>AR 巨人大合拍</strong>：下載官方 App，站在 94 公尺高的大山大壩前掃描，就能在螢幕上召喚「超大型巨人」從水壩後方探頭合照！
                </li>
                <li>
                  <strong>觀光案內所集章冊＆App 優惠券</strong>：JR 日田站旁觀光案內所領地圖集章；線上預約日田巨人觀光計程車最省力！
                </li>
              </ul>
            </div>
          </div>

          {/* Direct Links from Path to Liberty */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <a
              href="https://oidehita.com/shingeki21"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-orange-500"
            >
              🚕 日田巨人計程車預約
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://shingeki-hita.com/guidance/sr/index.html#stamp-rally"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-600"
            >
              📱 手機 App 集章＋優惠券
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://maps.app.goo.gl/EvwkTcp8oAGHVwKA9"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-slate-700"
            >
              📍 日田市觀光案內所
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://shingeki-hita.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              進擊的日田官網
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Card 2: Characters, Factions, Iconic Episodes & Collector Merch Map */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            ⚔️ {t('104th Corps, Survey Corps, Marley Warriors & Merch Map', '104 期訓練兵・調查兵團・瑪雷戰士＆九州周邊收購全地圖', lang)}
          </h3>

          <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
              <p className="font-extrabold text-slate-900">🎖️ 第 104 期訓練兵團畢業前十名＆關鍵角色</p>
              <p>
                <strong>#1 米卡莎</strong> · <strong>#2 萊納（鎧甲巨人）</strong> ·{' '}
                <strong>#3 貝爾托特（超大型巨人）</strong> · <strong>#4 亞妮（女巨人）</strong> ·{' '}
                <strong>#5 艾連（進擊／始祖巨人）</strong> · <strong>#6 約翰</strong> ·{' '}
                <strong>#8 科尼</strong> · <strong>#9 莎夏</strong> · <strong>#10 希絲特莉亞</strong>（加上智將{' '}
                <strong>阿爾敏</strong>、瑪雷智將 <strong>皮克（車力巨人）</strong>，以及調查兵團核心{' '}
                <strong>艾爾文團長、里維兵長、漢吉</strong>）。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
              <p className="font-extrabold text-slate-900">🎬 必重溫經典集數（行前飛機上必看！）</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>
                  <strong>S1 第 1 話《致二千年後的你》</strong>：對應<strong>大山大壩 EMA 幼年銅像</strong>與超大型巨人破牆。
                </li>
                <li>
                  <strong>S2 第 6 話《戰士》</strong>：萊納與貝爾托特於城牆上世紀自白名場面。
                </li>
                <li>
                  <strong>S3 第 16–18 話《完美遊戲／勇者／白夜》</strong>：艾爾文最後衝鋒、里維狂斬獸之巨人、白夜抉擇。
                </li>
                <li>
                  <strong>完結篇前篇（漫畫第 131 話）</strong>：艾連在雲端張開雙臂喊出<strong>「自由だ…！」</strong>的巔峰震撼與<strong>田來原山丘上的樹</strong>。
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-1">
              <p className="font-extrabold text-indigo-950">🛍️ 日田 × 福岡巨人周邊 4 大掃貨策略</p>
              <ul className="list-disc pl-4 space-y-0.5 text-indigo-950">
                <li>
                  <strong>日田限定（離開買不到！）</strong>：博物館本館／ANNEX 商店、觀光案內所、日田玖珠產業振興中心（日田杉木明信片、聯名酒／汽水、限定徽章）。
                </li>
                <li>
                  <strong>福岡市區新品</strong>：<strong>博多運河城東館 Zone8</strong>（兵長縮小複製像／調查兵團斗篷）＆ <strong>天神 PARCO 8F animate ANNEX</strong>。
                </li>
                <li>
                  <strong>絕版中古挖寶</strong>：<strong>博多丸井 6F 駿河屋／7F 指南針</strong>（依作品分類超好找）＆ <strong>大名 Mandarake</strong>（早期畫冊＆稀有生日立牌）。
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <a
              href={externalSourceService.buildSearchUrl(
                dataset.providers,
                'youtube',
                '日田 進擊的巨人 聖地巡禮'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-red-50 border border-red-200 px-3 py-1.5 text-xs font-extrabold text-red-700 hover:bg-red-600 hover:text-white transition"
            >
              ▶ YouTube 朝聖 Vlog
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={externalSourceService.buildSearchUrl(
                dataset.providers,
                'threads',
                '日田 進擊的巨人'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 border border-slate-300 px-3 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-slate-900 hover:text-white transition"
            >
              @ Threads 最新實況
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </section>

      {/* INTERACTIVE PILGRIMAGE & MERCH CHECKLIST */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Swords className="h-5 w-5 text-emerald-700" />
              {t(
                'Interactive AoT Pilgrimage & Merch Checklist',
                '互動式《進擊的巨人》朝聖打卡＆周邊收集進度表',
                lang
              )}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                'Tap any mission as you conquer Hita & Fukuoka anime shops!',
                '每完成一個朝聖點或周邊店就點一下打勾，自動記錄進度！',
                lang
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-extrabold text-emerald-800">
                {completedCount} / {totalChecklist} ({progressPct}%)
              </p>
              <div className="mt-1 h-2 w-32 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Group 1: Hita Pilgrimage Spots */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {t(
              `Part 1 · Hita Pilgrimage & Local Exclusive Goods (${hitaSpots.length})`,
              `第一戰區 · 大分日田聖地巡禮＆當地限定周邊（${hitaSpots.length} 處）`,
              lang
            )}
          </h4>
          <div className="grid gap-3 md:grid-cols-2">
            {hitaSpots.map((place) => {
              const checkKey = `aot-${place.id}`;
              const checked = Boolean(dataset.checklistState[checkKey]);
              return (
                <div
                  key={place.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/60'
                      : 'border-slate-200 bg-slate-50/60 hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => onToggleChecklist(checkKey)}
                      className="mt-0.5 shrink-0 text-emerald-700"
                      aria-label="Toggle completed"
                    >
                      {checked ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-400 hover:text-emerald-600" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <a
                        href={buildPlaceGoogleMapsUrl(place)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex items-center gap-1.5 text-sm font-extrabold hover:text-emerald-700 transition ${
                          checked ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        <span className="group-hover:underline">{getLocalized(place.name, lang)}</span>
                        <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      </a>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {getLocalized(place.description, lang)}
                      </p>
                      {place.paymentNote && (
                        <p className="text-[11px] font-semibold text-amber-800">
                          💳 {getLocalized(place.paymentNote, lang)}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <a
                          href={buildPlaceGoogleMapsUrl(place)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition"
                        >
                          <MapPin className="h-3 w-3" />
                          Google 地圖
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                        <button
                          onClick={() =>
                            onShowJapaneseCard({
                              title: place.name,
                              jaName: place.name.ja || place.name.en,
                              jaAddress: place.address.ja || place.address.en,
                              stationNote: place.recommendedExit,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-800 hover:bg-orange-600 hover:text-white transition"
                        >
                          <CarTaxiFront className="h-3 w-3" />
                          JP 卡
                        </button>
                        <button
                          onClick={() => onNavigateToTransit('route', 'st-hakata', place.nearestStationId)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-800 hover:bg-blue-600 hover:text-white transition"
                        >
                          <Train className="h-3 w-3" />
                          {t('Route', '查交通', lang)}
                        </button>
                        <a
                          href={externalSourceService.buildSearchUrl(
                            dataset.providers,
                            'youtube',
                            (place.name.zh || place.name.en).split('（')[0].trim()
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 rounded-lg bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-bold text-red-700 hover:bg-red-600 hover:text-white transition"
                        >
                          ▶ YouTube
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                      <div className="pt-1">
                        <AddToItineraryPicker
                          days={dataset.itinerary.days}
                          lang={lang}
                          defaultDayId={dataset.itinerary.days[1]?.id || 'day-2'}
                          onAdd={(dayId, slot) => onAddPlaceToItinerary(place.id, dayId, slot)}
                          onViewDay={onNavigateToItinerary}
                          compact
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Group 2: Fukuoka City AoT & Anime Merch Shopping */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-black uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
            <ShoppingBag className="h-3.5 w-3.5" />
            {t(
              `Part 2 · Fukuoka City AoT Merch & Vintage Treasure Hunt (${fukuokaMerchSpots.length})`,
              `第二戰區 · 福岡市區巨人周邊＆中古絕版挖寶商店（${fukuokaMerchSpots.length} 處）`,
              lang
            )}
          </h4>
          <div className="grid gap-3 md:grid-cols-2">
            {fukuokaMerchSpots.map((place) => {
              const checkKey = `aot-${place.id}`;
              const checked = Boolean(dataset.checklistState[checkKey]);
              return (
                <div
                  key={place.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    checked
                      ? 'border-indigo-300 bg-indigo-50/60'
                      : 'border-slate-200 bg-slate-50/60 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => onToggleChecklist(checkKey)}
                      className="mt-0.5 shrink-0 text-indigo-700"
                      aria-label="Toggle completed"
                    >
                      {checked ? (
                        <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-400 hover:text-indigo-600" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <a
                        href={buildPlaceGoogleMapsUrl(place)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex items-center gap-1.5 text-sm font-extrabold hover:text-emerald-700 transition ${
                          checked ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        <span className="group-hover:underline">{getLocalized(place.name, lang)}</span>
                        <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      </a>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {getLocalized(place.description, lang)}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <a
                          href={buildPlaceGoogleMapsUrl(place)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition"
                        >
                          <MapPin className="h-3 w-3" />
                          Google 地圖
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                        <button
                          onClick={() =>
                            onShowJapaneseCard({
                              title: place.name,
                              jaName: place.name.ja || place.name.en,
                              jaAddress: place.address.ja || place.address.en,
                              stationNote: place.recommendedExit,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-800 hover:bg-orange-600 hover:text-white transition"
                        >
                          <CarTaxiFront className="h-3 w-3" />
                          JP 卡
                        </button>
                        <button
                          onClick={() => onNavigateToTransit('route', 'st-hakata', place.nearestStationId)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-800 hover:bg-blue-600 hover:text-white transition"
                        >
                          <Train className="h-3 w-3" />
                          {t('Route', '查交通', lang)}
                        </button>
                        {place.externalLinks?.[0]?.url && (
                          <a
                            href={place.externalLinks[0].url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 rounded-lg bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800 hover:bg-indigo-600 hover:text-white transition"
                          >
                            {place.externalLinks[0].label
                              ? getLocalized(place.externalLinks[0].label, lang)
                              : 'Official'}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                      <div className="pt-1">
                        <AddToItineraryPicker
                          days={dataset.itinerary.days}
                          lang={lang}
                          defaultDayId={dataset.itinerary.days[4]?.id || 'day-5'}
                          onAdd={(dayId, slot) => onAddPlaceToItinerary(place.id, dayId, slot)}
                          onViewDay={onNavigateToItinerary}
                          compact
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
