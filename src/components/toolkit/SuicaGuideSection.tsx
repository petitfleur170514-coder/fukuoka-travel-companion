import React, { useState } from 'react';
import {
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  ExternalLink,
  CarTaxiFront,
} from 'lucide-react';
import type { LanguageMode, SuicaGuide } from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import type { JapaneseCardData } from '../common/JapaneseCardModal';

interface SuicaGuideSectionProps {
  guide: SuicaGuide;
  lang: LanguageMode;
  onShowJapaneseCard?: (card: JapaneseCardData) => void;
}

export const SuicaGuideSection: React.FC<SuicaGuideSectionProps> = ({
  guide,
  lang,
  onShowJapaneseCard,
}) => {
  const [speaking, setSpeaking] = useState(false);

  const speakChargePhrase = () => {
    const phrase = 'Suicaに千円チャージお願いします。';
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(phrase);
        utter.lang = 'ja-JP';
        utter.rate = 0.92;
        const jaVoice = window.speechSynthesis
          .getVoices()
          .find((v) => v.lang.toLowerCase().startsWith('ja'));
        if (jaVoice) utter.voice = jaVoice;
        utter.onstart = () => setSpeaking(true);
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // fallback below
      }
    }
    window.open(
      `https://translate.google.com/?sl=ja&tl=zh-TW&text=${encodeURIComponent(phrase)}&op=translate`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/40 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
          <Smartphone className="h-3 w-3" />
          SUICA · ICOCA · HAYAKAKEN · SUGOCA
        </span>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
          🐧 {t('Suica / IC Card Usage & Top-Up Guide in Fukuoka', '西瓜卡（Suica）使用與加值完整攻略（含福岡在地卡）', lang)}
        </h3>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {getLocalized(guide.intro, lang)}
        </p>
      </div>

      {/* Fukuoka Golden Rule Callout */}
      <div className="rounded-2xl border-2 border-slate-900 bg-slate-900 p-4 text-white text-xs sm:text-sm leading-relaxed flex items-start gap-2.5">
        <CreditCard className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <p>{getLocalized(guide.fukuokaGoldenRule, lang)}</p>
      </div>

      {/* 3 Step-by-Step Guide Cards */}
      <div className="grid gap-4 lg:grid-cols-3">
        {guide.sections.map((sec) => (
          <div
            key={sec.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-3"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                  {getLocalized(sec.badge, lang)}
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-slate-900">
                {getLocalized(sec.title, lang)}
              </h4>
              <ol className="space-y-2 text-xs text-slate-700 leading-relaxed">
                {sec.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-black text-white mt-0.5">
                      {i + 1}
                    </span>
                    <span>{getLocalized(step, lang)}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              {sec.tip && (
                <p className="rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-2 text-[11px] font-semibold text-amber-950 leading-relaxed">
                  {getLocalized(sec.tip, lang)}
                </p>
              )}

              {/* Handy quick-audio button right on the Cash Top-Up card! */}
              {sec.id === 'suica-cash-topup' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={speakChargePhrase}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                      speaking
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white hover:bg-emerald-700'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t('Play "Charge ¥1,000"', '播放「加值千圓」日文', lang)}
                  </button>
                  {onShowJapaneseCard && (
                    <button
                      type="button"
                      onClick={() =>
                        onShowJapaneseCard({
                          title: { en: 'Top Up Suica (Cash)', zh: '超商現金加值西瓜卡' },
                          jaName: 'Suicaにチャージお願いします',
                          jaAddress: '現金で 1,000円 / 2,000円 / 5,000円 お願いします',
                          stationNote: 'Show cashier + hand JPY bills + tap card/iPhone on reader',
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:bg-slate-100"
                    >
                      <CarTaxiFront className="h-3.5 w-3.5" />
                      {t('Show Cashier', '給店員看', lang)}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Where to Use vs Cash-Only Warnings */}
      <div className="grid gap-3 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2">
          <h4 className="font-extrabold text-emerald-900 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {t('Where Suica / IC Cards Work Great', '哪裡可以直接嗶西瓜卡？', lang)}
          </h4>
          <ul className="space-y-1.5 text-slate-700">
            {guide.whereToUse.map((item, idx) => (
              <li key={idx}>✓ {getLocalized(item, lang)}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-2">
          <h4 className="font-extrabold text-rose-900 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            {t('Where Suica CANNOT Be Used', '注意！這些地方不能單刷西瓜卡', lang)}
          </h4>
          <ul className="space-y-1.5 text-rose-950 font-medium">
            {guide.cannotUseWarnings.map((item, idx) => (
              <li key={idx}>{getLocalized(item, lang)}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Official Links */}
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="font-bold text-slate-500">{t('Official Guides:', '官方指南：', lang)}</span>
        <a
          href="https://www.jreast.co.jp/multi/zh-CHT/pass/suica.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
        >
          JR 東日本 Suica 繁中官網
          <ExternalLink className="h-3 w-3" />
        </a>
        <a
          href="https://support.apple.com/zh-tw/108772"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
        >
          Apple 官方：在 iPhone 加入 Suica 教學
          <ExternalLink className="h-3 w-3" />
        </a>
        <a
          href="https://subway.city.fukuoka.lg.jp/cha_trad/fare/hayakaken.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
        >
          福岡地鐵 Hayakaken 快捷卡說明
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
};
