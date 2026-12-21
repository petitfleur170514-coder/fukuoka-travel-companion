import React, { useMemo, useState } from 'react';
import {
  Languages,
  Volume2,
  ExternalLink,
  CarTaxiFront,
  Headphones,
  ArrowLeftRight,
  Camera,
  Mic,
  Smartphone,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import type {
  AppDataset,
  JapanesePhrase,
  JapanesePhraseCategory,
  LanguageMode,
} from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import type { JapaneseCardData } from '../common/JapaneseCardModal';
import { SuicaGuideSection } from './SuicaGuideSection';

interface PracticalToolkitHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
}

const PHRASE_CATS: Record<
  'all' | JapanesePhraseCategory,
  { icon: string; en: string; zh: string; badge: string }
> = {
  all: { icon: '📚', en: 'All Phrases', zh: '全部 25 句', badge: 'bg-slate-900 text-white' },
  food: { icon: '🍜', en: 'Dining & Card', zh: '點餐・刷卡', badge: 'bg-orange-600 text-white' },
  transit: { icon: '🚆', en: 'Transit & Suica', zh: '交通・西瓜卡', badge: 'bg-blue-700 text-white' },
  hotel: { icon: '🏨', en: 'Hotel & Bags', zh: '飯店・寄行李', badge: 'bg-indigo-700 text-white' },
  shopping: { icon: '🛍️', en: 'Shopping & Tax-Free', zh: '購物・免稅', badge: 'bg-rose-600 text-white' },
  aot: { icon: '⚔️', en: 'Hita AoT Special', zh: '日田巨人專用', badge: 'bg-emerald-700 text-white' },
};

const QUICK_TRANSLATE_PRESETS = [
  '我們有三個人，請問大概要等多久？',
  '請問這道菜會辣嗎？可以不要加蔥嗎？',
  '我們想要把行李寄放到下午四點再回來拿。',
  '請問可以刷信用卡或 Apple Pay 嗎？',
  '請問往日田的巴士／電車在哪一個月台搭車？',
  '我要買進擊的巨人博物館雙館聯票三張！',
];

export const PracticalToolkitHub: React.FC<PracticalToolkitHubProps> = ({
  dataset,
  lang,
  onShowJapaneseCard,
}) => {
  const [subTab, setSubTab] = useState<'phrases' | 'translator' | 'suica'>('phrases');
  const [catFilter, setCatFilter] = useState<'all' | JapanesePhraseCategory>('all');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live Translator state
  const [translateDir, setTranslateDir] = useState<'zh-to-ja' | 'ja-to-zh'>('zh-to-ja');
  const [translateText, setTranslateText] = useState('我們有三個人，請問可以刷信用卡嗎？');

  const phrases = dataset.guides.japanesePhrases ?? [];
  const filteredPhrases = useMemo(
    () => (catFilter === 'all' ? phrases : phrases.filter((p) => p.category === catFilter)),
    [phrases, catFilter]
  );

  const speakJapanese = (text: string, id: string, rate = 0.95) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = rate;
        const voices = window.speechSynthesis.getVoices();
        const jaVoice =
          voices.find((v) => v.lang.toLowerCase() === 'ja-jp' && /kyoko|google|o-ren|haruka/i.test(v.name)) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
        if (jaVoice) utter.voice = jaVoice;
        utter.onstart = () => setSpeakingId(`${id}-${rate}`);
        utter.onend = () => setSpeakingId(null);
        utter.onerror = () => setSpeakingId(null);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Fallback to Google Translate live audio page
      }
    }
    window.open(
      `https://translate.google.com/?sl=ja&tl=zh-TW&text=${encodeURIComponent(text)}&op=translate`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const copyJapanese = async (phrase: JapanesePhrase) => {
    try {
      await navigator.clipboard.writeText(phrase.ja);
    } catch {
      // ignore
    }
    setCopiedId(phrase.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const encodedQuery = encodeURIComponent(translateText.trim());
  const googleTranslateUrl =
    translateDir === 'zh-to-ja'
      ? `https://translate.google.com/?sl=zh-TW&tl=ja&text=${encodedQuery}&op=translate`
      : `https://translate.google.com/?sl=ja&tl=zh-TW&text=${encodedQuery}&op=translate`;
  const deepLUrl =
    translateDir === 'zh-to-ja'
      ? `https://www.deepl.com/translator#zh-hant/ja/${encodedQuery}`
      : `https://www.deepl.com/translator#ja/zh-hant/${encodedQuery}`;
  const papagoUrl =
    translateDir === 'zh-to-ja'
      ? `https://papago.naver.com/?sk=zh-TW&tk=ja&st=${encodedQuery}`
      : `https://papago.naver.com/?sk=ja&tk=zh-TW&st=${encodedQuery}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Languages className="h-3.5 w-3.5" />
            JAPANESE AUDIO · LIVE TRANSLATOR · SUICA GUIDE
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t(
              'Practical Japanese (with Audio), Live Translator & Suica Guide',
              '旅遊日文發音教學、日文即時翻譯平台與西瓜卡加值攻略',
              lang
            )}
          </h2>
        </div>

        {/* 3 Clean Sub-tabs */}
        <div className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-white p-1 shadow-xs gap-1">
          {(
            [
              ['phrases', '🗣️ 實用日文＆音檔', 'JP Phrases & Audio'],
              ['translator', '🌐 即時翻譯平台', 'Live Translator'],
              ['suica', '🐧 西瓜卡使用與加值', 'Suica & IC Guide'],
            ] as const
          ).map(([id, zhLabel, enLabel]) => (
            <button
              key={id}
              onClick={() => setSubTab(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                subTab === id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t(enLabel, zhLabel, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-TAB 1: PRACTICAL JAPANESE PHRASEBOOK WITH REAL AUDIO          */}
      {/* ================================================================= */}
      {subTab === 'phrases' && (
        <div className="space-y-5">
          {/* Audio Tip Banner + Category Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <div className="rounded-xl bg-teal-50 border border-teal-200 px-3.5 py-2.5 text-xs text-teal-950 flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">
                🎧{' '}
                {t(
                  'Tap 🔊 Play (Normal) or 🐢 Slow to hear real Japanese pronunciation right away, or click Google Audio / Forvo for external native audio clips!',
                  '點「🔊 播放」或「🐢 慢速」可直接聽真實日語發音（手機請關閉靜音鍵！），每句皆附 Google 語音音檔頁、Forvo 真人發音連結與「📱 給店員看」大字卡！',
                  lang
                )}
              </p>
              <button
                onClick={() => setSubTab('translator')}
                className="rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-teal-600 shrink-0"
              >
                🌐 {t('Need Custom Translation?', '想翻其他句子？開即時翻譯台 →', lang)}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['all', 'food', 'transit', 'hotel', 'shopping', 'aot'] as const).map((cat) => {
                const active = catFilter === cat;
                const meta = PHRASE_CATS[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => setCatFilter(cat)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold border transition ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                    }`}
                  >
                    {meta.icon} {t(meta.en, meta.zh, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Phrase Cards Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {filteredPhrases.map((phrase) => {
              const catMeta = PHRASE_CATS[phrase.category];
              const isPlayingNormal = speakingId === `${phrase.id}-0.95`;
              const isPlayingSlow = speakingId === `${phrase.id}-0.7`;
              const googleAudioUrl = `https://translate.google.com/?sl=ja&tl=zh-TW&text=${encodeURIComponent(
                phrase.ja
              )}&op=translate`;
              const forvoUrl = `https://forvo.com/search/${encodeURIComponent(phrase.ja)}/`;

              return (
                <article
                  key={phrase.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${catMeta.badge}`}
                      >
                        {catMeta.icon} {t(catMeta.en, catMeta.zh, lang)}
                      </span>
                      <button
                        onClick={() => copyJapanese(phrase)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-200"
                      >
                        {copiedId === phrase.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            {t('Copied', '已複製', lang)}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t('Copy JP', '複製日文', lang)}
                          </>
                        )}
                      </button>
                    </div>

                    {/* Meaning */}
                    <p className="text-sm font-extrabold text-slate-900">
                      {lang === 'en' ? phrase.en : phrase.zh}
                    </p>
                    {lang === 'bilingual' && (
                      <p className="text-[11px] font-medium text-slate-500">{phrase.en}</p>
                    )}

                    {/* Japanese + Kana + Romaji + Chinese Phonetic Helper */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                      <p className="text-base sm:text-lg font-black text-slate-950 tracking-wide">
                        {phrase.ja}
                      </p>
                      <p className="text-xs font-semibold text-teal-800">{phrase.kana}</p>
                      <p className="text-[11px] font-mono text-slate-600">{phrase.romaji}</p>
                      <p className="text-xs font-bold text-orange-700 pt-0.5">
                        🗣️ 中文好唸諧音：{phrase.zhPronunciation}
                      </p>
                    </div>

                    {phrase.note && (
                      <p className="text-[11px] font-semibold text-amber-800">
                        💡 {getLocalized(phrase.note, lang)}
                      </p>
                    )}
                  </div>

                  {/* Audio Playback & External Real Audio Links */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(phrase.ja, phrase.id, 0.95)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                        isPlayingNormal
                          ? 'bg-emerald-600 text-white animate-pulse'
                          : 'bg-slate-900 text-white hover:bg-teal-700'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {isPlayingNormal
                        ? t('Playing...', '播放中...', lang)
                        : t('Play Audio', '播放發音', lang)}
                    </button>

                    <button
                      type="button"
                      onClick={() => speakJapanese(phrase.ja, phrase.id, 0.7)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                        isPlayingSlow
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      🐢 {t('Slow', '慢速', lang)}
                    </button>

                    <a
                      href={googleAudioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-800 hover:bg-blue-600 hover:text-white transition"
                      title="Open in Google Translate to play neural Japanese voice audio"
                    >
                      <Headphones className="h-3.5 w-3.5" />
                      {t('Google Audio', 'Google 音檔', lang)}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>

                    <a
                      href={forvoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-[11px] font-bold text-violet-800 hover:bg-violet-600 hover:text-white transition"
                      title="Listen to native Japanese speakers on Forvo"
                    >
                      🎙️ Forvo
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        onShowJapaneseCard({
                          title: { en: phrase.en, zh: phrase.zh },
                          jaName: phrase.ja,
                          jaAddress: phrase.kana,
                          stationNote: `${phrase.romaji} · ${phrase.zh}`,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-[11px] font-bold text-orange-800 hover:bg-orange-600 hover:text-white transition ml-auto"
                    >
                      <CarTaxiFront className="h-3.5 w-3.5" />
                      {t('Big Card', '給店員看', lang)}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: LIVE JAPANESE TRANSLATION PLATFORM HUB                 */}
      {/* ================================================================= */}
      {subTab === 'translator' && (
        <div className="space-y-5">
          {/* Interactive Live Translation Launcher */}
          <section className="rounded-2xl border-2 border-blue-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  🌐 {t('Instant Japanese Translation Launchpad', '日文即時翻譯快速台（輸入即帶字翻譯！）', lang)}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'Type any sentence below (or tap a preset) and open directly in Google Translate, DeepL, or Papago with your text pre-filled!',
                    '在下方輸入任何想說的話（或點常用句），一鍵直接帶入 Google 翻譯、DeepL 或 Papago 進行即時翻譯與語音朗讀！',
                    lang
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setTranslateDir((d) => (d === 'zh-to-ja' ? 'ja-to-zh' : 'zh-to-ja'))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-900 hover:bg-blue-600 hover:text-white transition"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {translateDir === 'zh-to-ja'
                  ? '繁體中文 ➔ 日本語'
                  : '日本語 ➔ 繁體中文'}
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TRANSLATE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTranslateDir('zh-to-ja');
                    setTranslateText(preset);
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-900 transition"
                >
                  {preset}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={translateText}
              onChange={(e) => setTranslateText(e.target.value)}
              placeholder={
                translateDir === 'zh-to-ja'
                  ? '輸入中文句子，例如：不好意思，我們三位沒有預約，請問現在有位子嗎？'
                  : '貼上日文句子，例如：お会計は現金のみとなります。'
              }
              className="w-full rounded-2xl border border-slate-300 p-3.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
            />

            {/* Direct Platform Launchers */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <a
                href={googleTranslateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border-2 border-blue-600 bg-blue-600 p-3.5 text-white hover:bg-blue-500 transition flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">Google 翻譯</span>
                  <ExternalLink className="h-4 w-4" />
                </div>
                <p className="text-[11px] text-blue-100 leading-snug">
                  {t(
                    'Best all-rounder: live 2-way voice conversation + camera menu scan + neural Japanese voice!',
                    '最全能首選：帶字直開＋現場語音雙向口譯＋相機即時拍日文菜單！',
                    lang
                  )}
                </p>
              </a>

              <a
                href={deepLUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-slate-900 bg-slate-900 p-3.5 text-white hover:bg-slate-800 transition flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">DeepL 翻譯</span>
                  <ExternalLink className="h-4 w-4" />
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {t(
                    'Most natural polite Japanese phrasing—ideal for emailing hotels or restaurant inquiries!',
                    '日文語氣最自然禮貌！寫信問飯店寄放行李、延後入住或訂位首選。',
                    lang
                  )}
                </p>
              </a>

              <a
                href={papagoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-emerald-600 bg-emerald-600 p-3.5 text-white hover:bg-emerald-500 transition flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">Naver Papago</span>
                  <ExternalLink className="h-4 w-4" />
                </div>
                <p className="text-[11px] text-emerald-100 leading-snug">
                  {t(
                    'Super accurate Asian language & vertical Japanese menu photo translator!',
                    '亞洲語言與日本「直排菜單」拍照翻譯超準確，旅日網友大推！',
                    lang
                  )}
                </p>
              </a>

              <a
                href="https://voicetra.nict.go.jp/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-amber-500 bg-amber-500 p-3.5 text-slate-950 hover:bg-amber-400 transition flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">VoiceTra（日本官方）</span>
                  <ExternalLink className="h-4 w-4" />
                </div>
                <p className="text-[11px] text-amber-950 font-semibold leading-snug">
                  {t(
                    'Free Japanese Gov (NICT) travel speech translator app—ultra-accurate for Japanese dialects & travel!',
                    '日本政府 NICT 開發免費旅遊語音口譯 App，對日文口說與旅遊情境辨識超強！',
                    lang
                  )}
                </p>
              </a>
            </div>

            {translateDir === 'ja-to-zh' && translateText.trim() && (
              <button
                type="button"
                onClick={() => speakJapanese(translateText.trim(), 'custom-jp', 0.9)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-900 hover:text-white transition"
              >
                <Volume2 className="h-4 w-4" />
                {t('Read This Japanese Aloud', '直接朗讀上方日文發音', lang)}
              </button>
            )}
          </section>

          {/* 3-Second Field Guide for Japan Travel Translation */}
          <section className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
              <p className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-blue-600" />
                {t('Reading Japanese Menus', '看不懂手寫／直排日文菜單？', lang)}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {t(
                  'Use Google Lens / Google Translate Camera or Papago App—point your camera at the menu for instant Chinese overlay!',
                  '用手機開「Google 翻譯相機（Google 智慧鏡頭）」或「Papago App」，對準菜單直接即時覆蓋繁體中文，拉麵食券機也能秒懂！',
                  lang
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
              <p className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Mic className="h-4 w-4 text-emerald-600" />
                {t('Live 2-Way Conversation', '現場跟店員／司機雙向對話？', lang)}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {t(
                  'Switch Google Translate App or VoiceTra to "Conversation Mode" — speak Chinese and it speaks natural Japanese out loud immediately.',
                  '打開 Google 翻譯 App 的「對話模式」或日本官方「VoiceTra」，你講中文它直接唸日文、對方回日文立即翻成中文！',
                  lang
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5">
              <p className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-600" />
                {t('Offline Backup Tip', '沒網路／地下鐵離線備案', lang)}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {t(
                  'Download the Japanese offline language pack inside Google Translate App before leaving Taiwan so camera & text translate work even underground!',
                  '出發前先在 Google 翻譯 App 裡下載「日文離線語言包」，就算在日田山區或地鐵訊號弱的地方也能照樣即時翻譯！',
                  lang
                )}
              </p>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 3: SUICA / IC CARD USAGE & TOP-UP GUIDE                   */}
      {/* ================================================================= */}
      {subTab === 'suica' && dataset.guides.suicaGuide && (
        <SuicaGuideSection
          guide={dataset.guides.suicaGuide}
          lang={lang}
          onShowJapaneseCard={onShowJapaneseCard}
        />
      )}

      {/* Quick Cross-Banner at bottom of Phrases tab pointing to Suica */}
      {subTab === 'phrases' && dataset.guides.suicaGuide && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Smartphone className="h-5 w-5 text-emerald-700 shrink-0" />
            <p className="font-bold text-emerald-950">
              {t(
                'Looking for Apple Pay Suica setup & 7-Eleven cash top-up steps?',
                '想看 iPhone Apple Pay 西瓜卡開卡、Mastercard/JCB 刷卡儲值與超商現金加值步驟？',
                lang
              )}
            </p>
          </div>
          <button
            onClick={() => setSubTab('suica')}
            className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 transition"
          >
            🐧 {t('Open Suica Guide →', '切換至西瓜卡使用與加值攻略 →', lang)}
          </button>
        </div>
      )}
    </div>
  );
};
