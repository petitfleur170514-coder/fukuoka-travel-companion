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
  accentGradient: string;
  badgeColor: string;
  linkedPlaceId?: string;
  pilgrimageNote: LocalizedText;
  isCustom?: boolean;
}

const BANNER_URL =
  'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg';

const OFFICIAL_SLIDES: AotCharacterSlide[] = [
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
    linkedPlaceId: 'place-hita-tourist-info-aot-shop',
    pilgrimageNote: {
      en: 'First stop at JR Hita Station South Exit: 1:1 Captain Levi bronze statue waiting to greet you!',
      zh: 'JR 日田站南口一出站，1:1 里維兵長銅像就在廣場迎接你們！運河城 Zone8 也曾展售縮小複製像。',
    },
  },
  {
    id: 'char-eren',
    name: { en: 'Eren Yeager', zh: '艾連・葉卡', ja: 'エレン・イェーガー' },
    title: {
      en: 'The Attack Titan · Seeker of Freedom',
      zh: '進擊的巨人・永遠追尋自由的少年',
    },
    quoteJa: '「戦わなければ勝てない…戦え！」',
    quoteZh: '「如果不戰鬥，就贏不了。戰鬥吧！」',
    quoteEn: '“If you don’t fight, you can’t win. Tatakae!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b40882-dsj7IP943WFF.jpg',
    accentGradient: 'from-stone-950 via-red-950 to-slate-900',
    badgeColor: '#DC2626',
    linkedPlaceId: 'place-hita-oyama-dam',
    pilgrimageNote: {
      en: 'Stand with young Eren at Oyama Dam (Wall Maria) & visit the iconic Tree on the Hill at Taira-baru!',
      zh: '必朝聖大山大壩（牆壁前的幼年艾連銅像）與田來原「山丘上的那棵樹」！',
    },
  },
  {
    id: 'char-mikasa',
    name: { en: 'Mikasa Ackerman', zh: '米卡莎・阿卡曼', ja: 'ミカサ・アッカーマン' },
    title: {
      en: 'The Crimson Scarf Guardian · Ackerman Prodigy',
      zh: '紅圍巾的守護者・阿卡曼一族精銳',
    },
    quoteJa: '「この世界は残酷だ…そしてとても美しい」',
    quoteZh: '「這個世界很殘酷，但也非常美麗。」',
    quoteEn: '“This world is cruel… yet so beautiful.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b40881-F3gr1PkreDvj.png',
    accentGradient: 'from-rose-950 via-slate-900 to-zinc-950',
    badgeColor: '#E11D48',
    linkedPlaceId: 'place-hita-aot-annex',
    pilgrimageNote: {
      en: 'Relive Mikasa’s iconic manga spreads and Hajime Isayama’s manuscripts at AoT Museum ANNEX!',
      zh: '在博物館 ANNEX 看諫山創老師的原畫與名場面，一月去日田記得學米卡莎圍好紅圍巾保暖！',
    },
  },
  {
    id: 'char-armin',
    name: { en: 'Armin Arlert', zh: '阿爾敏・亞魯雷特', ja: 'アルミン・アルレルト' },
    title: {
      en: '15th Survey Corps Commander · Dreamer of the Ocean',
      zh: '調查兵團第十五代團長・夢想看見大海的智將',
    },
    quoteJa: '「何も捨てることができない人には、何も変えることはできない」',
    quoteZh: '「什麼都無法捨棄的人，什麼也改變不了。」',
    quoteEn: '“Someone who can’t sacrifice anything can’t change anything.”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46494-g7xYYuBtYPnO.png',
    accentGradient: 'from-sky-950 via-slate-900 to-indigo-950',
    badgeColor: '#0284C7',
    linkedPlaceId: 'place-hita-aot-museum',
    pilgrimageNote: {
      en: 'Recreate the trio pose (Eren, Mikasa & Armin) at Oyama Dam—perfect for 3 traveling friends!',
      zh: '你們剛好 3 個人！在大山大壩跟艾連・米卡莎・阿爾敏幼年三人組銅像合拍「三人仰望高牆」神還原照！',
    },
  },
  {
    id: 'char-erwin',
    name: { en: 'Erwin Smith', zh: '艾爾文・史密斯（團長）', ja: 'エルヴィン・スミス' },
    title: {
      en: '13th Survey Corps Commander · Architect of Victory',
      zh: '調查兵團第十三代團長・永遠的精神領袖',
    },
    quoteJa: '「心臓を捧げよ！」',
    quoteZh: '「獻出你們的心臟吧！」',
    quoteEn: '“Dedicate your hearts! Shinzou wo Sasageyo!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b46496-Mu86MENd5wNB.png',
    accentGradient: 'from-amber-950 via-slate-900 to-emerald-950',
    badgeColor: '#D97706',
    linkedPlaceId: 'place-canal-city-zone8-bandai',
    pilgrimageNote: {
      en: 'Salute right-fist-over-heart in front of the Hita museums & hunt Survey Corps cloaks in Fukuoka!',
      zh: '打卡必擺右手握拳貼左胸「獻出心臟」敬禮！回福岡別忘了衝運河城 Zone8 與駿河屋挖寶！',
    },
  },
  {
    id: 'char-hange',
    name: { en: 'Hange Zoë', zh: '漢吉・佐耶', ja: 'ハンジ・ゾエ' },
    title: {
      en: '14th Survey Corps Commander · Passionate Scholar',
      zh: '調查兵團第十四代團長・最熱血的巨人研究狂',
    },
    quoteJa: '「やっぱり巨人って素晴らしいな！」',
    quoteZh: '「巨人果然太迷人了！帶著好奇心衝遍日田每一個角落吧！」',
    quoteEn: '“Titans are truly incredible! Explore every hidden corner of Hita with curiosity!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b71121-7R7CnQd3lHgt.png',
    accentGradient: 'from-violet-950 via-slate-900 to-indigo-950',
    badgeColor: '#7C3AED',
    linkedPlaceId: 'place-hita-kusu-industry-aot',
    pilgrimageNote: {
      en: 'Collect every Hita Stamp Rally seal & discover local craft collabs at Hita Kusu Industry Center!',
      zh: '像漢吉一樣把「進擊的日田」集章冊蓋滿！日田玖珠產業振興中心藏有超多限定周邊與立牌。',
    },
  },
  {
    id: 'char-sasha',
    name: { en: 'Sasha Blouse', zh: '莎夏・布勞斯（紅薯女）', ja: 'サシャ・ブラウス' },
    title: {
      en: '104th Cadet Corps Sharpshooter · Eternal Foodie',
      zh: '第 104 期訓練兵神射手・永遠的美食擔當',
    },
    quoteJa: '「肉…！！！（日田焼きそばも最高！）」',
    quoteZh: '「肉……！！！到了福岡跟日田，和牛燒肉跟想夫戀日田炒麵怎麼能放過！」',
    quoteEn: '“MEAT…!!! Never leave Kyushu without Sofuren Hita Yakisoba & Fukuoka Wagyu!”',
    imageUrl: 'https://s4.anilist.co/file/anilistcdn/character/large/b45887-QPtJH0KwqthW.jpg',
    accentGradient: 'from-orange-950 via-slate-900 to-amber-950',
    badgeColor: '#EA580C',
    linkedPlaceId: 'place-hita-sofuren',
    pilgrimageNote: {
      en: 'Eat at Sofuren (where author Hajime Isayama worked in high school!) + Fukuoka Wagyu feasts!',
      zh: '必吃諫山創老師高中打工的「想夫戀日田炒麵」，晚上回福岡再跟旅伴狂吃和牛燒肉與明太子！',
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
  const [intervalSec, setIntervalSec] = useState<3 | 5 | 8>(5);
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
      // ignore quota errors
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

  const hitaSpots = aotPlaces.filter((p) => p.neighborhood === 'daytrip');
  const fukuokaMerchSpots = aotPlaces.filter((p) => p.neighborhood !== 'daytrip');

  const completedCount = aotPlaces.filter((p) => dataset.checklistState[`aot-${p.id}`]).length;
  const progressPct = aotPlaces.length > 0 ? Math.round((completedCount / aotPlaces.length) * 100) : 0;

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    const newSlide: AotCharacterSlide = {
      id: `custom-${Date.now()}`,
      name: {
        en: customTitle.trim() || 'Our AoT Pilgrimage Photo',
        zh: customTitle.trim() || '我們的巨人朝聖合照',
      },
      title: {
        en: 'Added by Our 3-Fan Survey Corps Squad',
        zh: '三位超級巨粉自訂珍藏照片',
      },
      quoteJa: '「心臓を捧げよ！」',
      quoteZh: customCaption.trim() || '2027 朝聖之路 — 獻出我們的心臟！',
      quoteEn: customCaption.trim() || 'The Paths to Liberty 2027 — Shinzou wo Sasageyo!',
      imageUrl: customUrl.trim(),
      accentGradient: 'from-emerald-950 via-slate-900 to-slate-950',
      badgeColor: '#10B981',
      pilgrimageNote: {
        en: 'Saved locally in your browser rotation gallery.',
        zh: '已加入本機輪播牆，可隨時刪除或新增更多日田朝聖照！',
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
            THE PATHS TO LIBERTY · 進擊的巨人朝聖專區
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t(
              'What "Pilgrimage" Means — Attack on Titan Tribute & Hita Mission HQ',
              '所謂「朝聖」，指的就是《進擊的巨人》！三位超級巨粉的自由之路總部',
              lang
            )}
          </h2>
        </div>

        <button
          onClick={() => setShowAddPhoto((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-600 hover:text-white transition"
        >
          <Camera className="h-4 w-4" />
          {t('Add Our Photo to Rotation', '加入朝聖照／本命圖到輪播', lang)}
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
              'Add your own Levi/AoT fan art URL or upload a Hita pilgrimage photo from your device (stored locally in your browser):',
              '貼上你最愛的兵長／巨人圖片網址，或從手機／電腦上傳你們在日田拍的朝聖合照（存於瀏覽器本機，立即加入輪播）：',
              lang
            )}
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={t('Title (e.g. Levi Statue Trio!)', '標題（例：日田站兵長銅像三人合照！）', lang)}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
            />
            <input
              value={customCaption}
              onChange={(e) => setCustomCaption(e.target.value)}
              placeholder={t('Quote or Memory Note', '經典台詞或旅遊心得', lang)}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
            />
            <input
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder={t('Image URL (https://...) or Upload →', '圖片網址 (https://...) 或點右側上傳', lang)}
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

      {/* HERO ROTATING CHARACTER SHOWCASE */}
      <section
        className={`relative overflow-hidden rounded-3xl border-2 border-slate-900 bg-gradient-to-br ${current.accentGradient} text-white shadow-xl`}
      >
        {/* Subtle atmospheric anime banner background */}
        <img
          src={BANNER_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60" />

        <div className="relative z-10 grid gap-6 p-5 sm:p-7 lg:grid-cols-[310px_1fr] items-center">
          {/* Portrait Frame */}
          <div className="mx-auto w-full max-w-[280px] sm:max-w-[300px]">
            <div className="relative overflow-hidden rounded-2xl border-2 border-white/25 bg-slate-900 shadow-2xl aspect-[3/4]">
              {!imgErrorIds[current.id] ? (
                <img
                  key={current.id}
                  src={current.imageUrl}
                  alt={current.name.en}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrorIds((prev) => ({ ...prev, [current.id]: true }))
                  }
                  className="h-full w-full object-cover object-top transition-opacity duration-500"
                />
              ) : (
                /* Offline Wings of Freedom Fallback Emblem */
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-emerald-950 to-slate-950">
                  <Swords className="h-14 w-14 text-emerald-400 mb-3" />
                  <p className="text-lg font-black tracking-wide">{current.name.zh}</p>
                  <p className="text-xs text-emerald-300 mt-1">{current.name.ja}</p>
                  <p className="text-[11px] text-slate-400 mt-3">
                    {t(
                      'Connect online to view official character portrait',
                      '連上網路即可顯示原版高清角色帥照',
                      lang
                    )}
                  </p>
                </div>
              )}

              {/* Top Character Counter & Custom Delete */}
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

              {/* Prev / Next Overlay Controls */}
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

          {/* Right: Character Spotlight, Quote, Controls & Pilgrimage Tie-In */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                {getLocalized(current.title, lang)}
              </span>

              {/* Rotation Controls */}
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
                  onChange={(e) => setIntervalSec(Number(e.target.value) as 3 | 5 | 8)}
                  aria-label="Rotation speed"
                  className="rounded-lg border border-white/20 bg-slate-900/90 px-2 py-1 text-[11px] font-bold text-slate-200"
                >
                  <option value={3}>3s</option>
                  <option value={5}>5s</option>
                  <option value={8}>8s</option>
                </select>
              </div>
            </div>

            {/* Iconic Quote Box */}
            <blockquote className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xs space-y-1.5">
              <p className="text-base sm:text-lg font-black text-amber-300 tracking-wide">
                {current.quoteJa}
              </p>
              <p className="text-sm sm:text-base font-bold text-white">{current.quoteZh}</p>
              {lang !== 'zh' && (
                <p className="text-xs italic text-slate-300">{current.quoteEn}</p>
              )}
            </blockquote>

            {/* Pilgrimage Link Callout */}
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

            {/* Character Avatar Switcher Strip */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-300">
                {t(
                  'Tap a character to switch spotlight (auto-rotates):',
                  '點選角色頭像立即切換（會自動輪播不同角色帥照／美照）：',
                  lang
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {slides.map((s, idx) => {
                  const selected = idx === safeIdx;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveIdx(idx)}
                      className={`inline-flex items-center gap-2 rounded-full border pl-1 pr-3 py-1 text-xs font-extrabold transition ${
                        selected
                          ? 'border-emerald-400 bg-emerald-500/25 text-white shadow-sm ring-2 ring-emerald-400/50'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <img
                        src={s.imageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-6 w-6 rounded-full object-cover object-top bg-slate-800"
                      />
                      <span>{s.name.zh.split('（')[0].split('・')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MANIFESTO + 3-TRAVELER PHOTO IDEA */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-900 text-emerald-300 font-black">
              ⚔️
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {t('Why "The Paths to Liberty"?', '所謂「朝聖之路」— 三位超級巨粉的宣言', lang)}
              </h3>
              <p className="text-xs text-slate-500">
                2027/01/28 – 02/03 · Taiwan → Fukuoka & Hita, Oita
              </p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {t(
              'Hita City in Oita Prefecture is the birthplace of Attack on Titan creator Hajime Isayama. Surrounded by towering mountains like the Walls of Paradis, Hita inspired the entire world of Shingeki no Kyojin! This trip brings three die-hard fans together—from Levi waiting at Hita Station, to young Eren/Mikasa/Armin gazing up at Oyama Dam, to the Tree on the Hill at Taira-baru, the original manuscripts at ANNEX & Main Museum, and Hajime Isayama’s high-school yakisoba shop Sofuren.',
              '大分縣日田市是《進擊的巨人》作者諫山創老師的故鄉，四面環山盆地正是「瑪利亞之牆」的靈感原型！這次我們三位超級巨粉同進同出踏上《自由之路》：從 JR 日田站迎接我們的 1:1 里維兵長銅像、大山大壩下仰望高牆的艾連・米卡莎・阿爾敏幼年三人組、田來原山丘上的樹、ANNEX 與大山博物館本館原畫展，到諫山創老師高中打工的想夫戀日田炒麵，一路把感動與限定周邊全部收藏回家！',
              lang
            )}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="https://shingeki-hita.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-slate-700"
            >
              進擊的巨人 in HITA 官網
              <ExternalLink className="h-3 w-3" />
            </a>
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
              @ Threads 脆友實況
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* 3-Person Must-Snap Photo Mission Card */}
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/60 p-5 shadow-sm space-y-3">
          <h3 className="text-base font-extrabold text-amber-950 flex items-center gap-2">
            📸 {t('3-Fan Squad Photo Missions (Made for 3!)', '三人巨粉團專屬「必拍名場面」清單', lang)}
          </h3>
          <ul className="space-y-2 text-xs text-amber-950 leading-relaxed">
            <li className="rounded-xl bg-white/80 border border-amber-200/70 p-2.5">
              <strong>1. 大山大壩「艾連・米卡莎・阿爾敏」三人仰望高牆神還原：</strong>
              你們剛好 3 個人！站在三位幼年主角銅像後方一起抬頭看向 94 公尺高的大山大壩，用廣角拍出超震撼「那天，人類回想起了……」三人組神照！
            </li>
            <li className="rounded-xl bg-white/80 border border-amber-200/70 p-2.5">
              <strong>2. JR 日田站南口「里維兵長」獻出心臟敬禮：</strong>
              三位團員圍在兵長銅像旁擺出右手握拳貼左胸的調查兵團敬禮（冬季圍巾記得帶紅色更有米卡莎感！）。
            </li>
            <li className="rounded-xl bg-white/80 border border-amber-200/70 p-2.5">
              <strong>3. 田來原「山丘上的那棵樹」＆ 雙館 ¥1,000 聯票攻略：</strong>
              先在 <strong>ANNEX 刷卡買 ¥1,000 雙館聯票</strong>（省 ¥200 且免本館現金困擾），順路去奧日田記得避開 1–2 月冬季休業的森林滑索。
            </li>
          </ul>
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
                {completedCount} / {aotPlaces.length} ({progressPct}%)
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
                          defaultDayId={dataset.itinerary.days[2]?.id || 'day-3'}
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
