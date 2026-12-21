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
  Loader2,
  Send,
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

  // Live In-Page Translator state
  const [translateDir, setTranslateDir] = useState<'zh-to-ja' | 'ja-to-zh'>('zh-to-ja');
  const [translateText, setTranslateText] = useState('我們有三個人，請問可以刷信用卡嗎？');
  const [translatedResult, setTranslatedResult] = useState<string>(
    '私たち3人ですが、クレジットカードで支払えますか？'
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);
  const [history, setHistory] = useState<{ src: string; dst: string; dir: 'zh-to-ja' | 'ja-to-zh' }[]>([]);

  const runLiveTranslate = async (
    overrideText?: string,
    overrideDir?: 'zh-to-ja' | 'ja-to-zh'
  ) => {
    const text = (overrideText ?? translateText).trim();
    const dir = overrideDir ?? translateDir;
    if (!text) return;

    setIsTranslating(true);
    setTranslateError(null);
    const langpair = dir === 'zh-to-ja' ? 'zh-TW|ja' : 'ja|zh-TW';

    try {
      const resp = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(
          langpair
        )}`
      );
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as {
        responseData?: { translatedText?: string };
        responseStatus?: number;
      };
      const out = data.responseData?.translatedText?.trim();
      if (!out) throw new Error('Empty response');
      setTranslatedResult(out);
      setHistory((prev) => [{ src: text, dst: out, dir }, ...prev.filter((h) => h.src !== text)].slice(0, 6));
    } catch {
      setTranslateError(
        t(
          'Live API temporarily unavailable or offline — tap Google Translate / DeepL below!',
          '即時翻譯暫時無法連線（可能離線或達到免費額度），請點下方「Google 翻譯／DeepL」按鈕直接開啟！',
          lang
        )
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const copyTranslated = async () => {
    if (!translatedResult) return;
    try {
      await navigator.clipboard.writeText(translatedResult);
    } catch {
      // ignore
    }
    setCopiedResult(true);
    setTimeout(() => setCopiedResult(false), 1600);
  };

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
      {/* SUB-TAB 2: LIVE IN-PAGE JAPANESE TRANSLATION PLATFORM HUB         */}
      {/* ================================================================= */}
      {subTab === 'translator' && (
        <div className="space-y-5">
          {/* Interactive In-Page Live Translator */}
          <section className="rounded-2xl border-2 border-blue-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  🌐 {t('In-Page Live Chinese ⇄ Japanese Translator', '介面內直接中日即時翻譯台（可即時唸出日文＋大字給店員看！）', lang)}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'Type any sentence (or tap a preset) and translate right inside this page—then play Japanese audio or show full-screen big text to staff!',
                    '直接輸入句子或點選常用句，免跳轉即可在本頁即時翻譯，翻好還能立刻播放日語發音或放大給店員看！',
                    lang
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextDir = translateDir === 'zh-to-ja' ? 'ja-to-zh' : 'zh-to-ja';
                  setTranslateDir(nextDir);
                  if (translatedResult) {
                    setTranslateText(translatedResult);
                    setTranslatedResult('');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-900 hover:bg-blue-600 hover:text-white transition"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {translateDir === 'zh-to-ja'
                  ? '繁體中文 ➔ 日本語'
                  : '日本語 ➔ 繁體中文'}
              </button>
            </div>

            {/* Quick Presets (Click to fill + auto-translate immediately!) */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TRANSLATE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTranslateDir('zh-to-ja');
                    setTranslateText(preset);
                    void runLiveTranslate(preset, 'zh-to-ja');
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-900 transition"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Split Input & Live Output Panels */}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase">
                  {translateDir === 'zh-to-ja'
                    ? t('Input: Traditional Chinese', '輸入：繁體中文', lang)
                    : t('Input: Japanese', '輸入：日本語', lang)}
                </label>
                <textarea
                  rows={4}
                  value={translateText}
                  onChange={(e) => setTranslateText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      void runLiveTranslate();
                    }
                  }}
                  placeholder={
                    translateDir === 'zh-to-ja'
                      ? '輸入中文句子，例如：不好意思，我們三位沒有預約，請問現在有位子嗎？'
                      : '貼上日文句子，例如：お会計は現金のみとなります。'
                  }
                  className="w-full rounded-2xl border border-slate-300 p-3.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isTranslating || !translateText.trim()}
                  onClick={() => void runLiveTranslate()}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-500 disabled:opacity-40 transition"
                >
                  {isTranslating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('Translating...', '即時翻譯中...', lang)}
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      {t('Translate Now (In-Page)', '立即在介面翻譯', lang)}
                    </>
                  )}
                </button>
              </div>

              {/* Live Translated Output Card */}
              <div className="rounded-2xl border-2 border-teal-200 bg-teal-50/50 p-3.5 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-teal-800 uppercase">
                      {translateDir === 'zh-to-ja'
                        ? t('Result: Japanese (日本語)', '翻譯結果：日本語', lang)
                        : t('Result: Traditional Chinese', '翻譯結果：繁體中文', lang)}
                    </span>
                    {translatedResult && (
                      <button
                        type="button"
                        onClick={copyTranslated}
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-teal-200 px-2 py-0.5 text-[10px] font-bold text-teal-800 hover:bg-teal-700 hover:text-white transition"
                      >
                        {copiedResult ? (
                          <>
                            <Check className="h-3 w-3" />
                            {t('Copied', '已複製', lang)}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t('Copy', '複製譯文', lang)}
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {translateError ? (
                    <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                      {translateError}
                    </p>
                  ) : translatedResult ? (
                    <p className="text-base sm:text-lg font-black text-slate-950 leading-relaxed whitespace-pre-wrap pt-1">
                      {translatedResult}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 italic pt-2">
                      {t('Tap "Translate Now" to see instant translation here...', '點「立即在介面翻譯」即刻顯示結果...', lang)}
                    </p>
                  )}
                </div>

                {/* Instant Audio & Show-Staff Actions for Japanese Result */}
                {translatedResult && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-teal-200/70 pt-2.5">
                    {translateDir === 'zh-to-ja' && (
                      <>
                        <button
                          type="button"
                          onClick={() => speakJapanese(translatedResult, 'live-result', 0.95)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                            speakingId === 'live-result-0.95'
                              ? 'bg-emerald-600 text-white animate-pulse'
                              : 'bg-slate-900 text-white hover:bg-teal-700'
                          }`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          {t('Play JP Audio', '播放日文發音', lang)}
                        </button>
                        <button
                          type="button"
                          onClick={() => speakJapanese(translatedResult, 'live-result', 0.72)}
                          className="inline-flex items-center gap-1 rounded-xl border border-teal-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-teal-900 hover:bg-teal-100"
                        >
                          🐢 {t('Slow', '慢速', lang)}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onShowJapaneseCard({
                              title: { en: translateText, zh: translateText },
                              jaName: translatedResult,
                              jaAddress: translateText,
                              stationNote: 'Live Translation · 日文即時翻譯大字卡',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-orange-500 ml-auto"
                        >
                          <CarTaxiFront className="h-3.5 w-3.5" />
                          {t('Big Screen Card', '全螢幕給店員看', lang)}
                        </button>
                      </>
                    )}
                    {translateDir === 'ja-to-zh' && translateText.trim() && (
                      <button
                        type="button"
                        onClick={() => speakJapanese(translateText.trim(), 'custom-jp', 0.9)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {t('Play Original JP', '唸出原文日文', lang)}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Session History */}
            {history.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-bold text-slate-400">
                  {t('Recent Translations:', '剛才翻譯紀錄：', lang)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {history.map((h, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setTranslateDir(h.dir);
                        setTranslateText(h.src);
                        setTranslatedResult(h.dst);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 hover:border-teal-400 text-left"
                    >
                      <span className="font-bold">{h.src}</span> → <span className="text-teal-800">{h.dst}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* External Power Tools (Camera Menu / Voice Conversation / DeepL Backup) */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-bold text-slate-500">
                {t(
                  'Need camera menu scan, 2-way voice conversation, or DeepL polish? Open pre-filled:',
                  '需要「相機拍菜單」、「雙向語音口譯」或進階潤飾？一鍵帶字開啟外部平台：',
                  lang
                )}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href={googleTranslateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-blue-950 hover:bg-blue-600 hover:text-white transition flex flex-col justify-between gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Google 翻譯</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[10px] opacity-85">語音雙向口譯＋相機拍菜單</p>
                </a>

                <a
                  href={deepLUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-slate-300 bg-slate-100 p-3 text-slate-900 hover:bg-slate-900 hover:text-white transition flex flex-col justify-between gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">DeepL 翻譯</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[10px] opacity-85">最自然禮貌日文・寫飯店信首選</p>
                </a>

                <a
                  href={papagoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-emerald-950 hover:bg-emerald-600 hover:text-white transition flex flex-col justify-between gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Naver Papago</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[10px] opacity-85">日本直排菜單拍照翻譯超準</p>
                </a>

                <a
                  href="https://voicetra.nict.go.jp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-950 hover:bg-amber-500 hover:text-slate-950 transition flex flex-col justify-between gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">VoiceTra（日本官方）</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[10px] opacity-85">日本政府免費旅遊即時口譯 App</p>
                </a>
              </div>
            </div>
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
