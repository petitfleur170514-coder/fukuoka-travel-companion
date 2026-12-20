import React, { useState } from 'react';
import { Copy, Check, X, CarTaxiFront, MapPin } from 'lucide-react';
import type { LanguageMode, LocalizedText } from '../../types';
import { t } from '../../logic/i18n';

export interface JapaneseCardData {
  title: LocalizedText;
  jaName: string;
  jaAddress?: string;
  subtitle?: LocalizedText;
  stationNote?: string;
}

interface JapaneseCardModalProps {
  card: JapaneseCardData | null;
  lang: LanguageMode;
  onClose: () => void;
}

export const JapaneseCardModal: React.FC<JapaneseCardModalProps> = ({
  card,
  lang,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!card) return null;

  const copyPayload = [card.jaName, card.jaAddress].filter(Boolean).join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border-4 border-slate-900 bg-white p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <CarTaxiFront className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('Show to Taxi Driver / Hotel Reception / Station Staff', '全螢幕日文提示卡（出示給司機／櫃檯／站務員）', lang)}
              </p>
              <p className="text-sm font-semibold text-slate-800">
                {card.title.zh} · {card.title.en}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* High-contrast Japanese display block */}
        <div className="my-6 rounded-xl border-2 border-slate-900 bg-slate-50 p-6 text-center">
          <p className="text-sm font-semibold text-slate-600 mb-3">
            すみませんが、こちらまでお願いします。
            <span className="block text-xs font-normal text-slate-500 mt-0.5">
              (Excuse me, please take me here / 不好意思，請載我到這裡)
            </span>
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 break-words leading-tight">
            {card.jaName}
          </h2>
          {card.jaAddress && (
            <p className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-slate-300 px-4 py-2.5 text-lg sm:text-xl font-bold text-slate-900">
              <MapPin className="h-5 w-5 shrink-0 text-orange-600" />
              <span>{card.jaAddress}</span>
            </p>
          )}
          {card.stationNote && (
            <p className="mt-3 text-sm font-medium text-slate-600">{card.stationNote}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleCopy}
            className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 transition"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied
              ? t('Copied Japanese Address!', '已複製日文名稱與地址！', lang)
              : t('Copy Japanese Name & Address', '複製日文名稱與地址', lang)}
          </button>
          <button
            onClick={onClose}
            className="inline-flex flex-1 sm:flex-none items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            {t('Close', '關閉', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};
