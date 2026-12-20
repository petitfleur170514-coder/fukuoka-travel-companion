import React from 'react';
import type { LanguageMode } from '../../types';
import { t } from '../../logic/i18n';

interface SampleBadgeProps {
  lang: LanguageMode;
  className?: string;
}

export const SampleBadge: React.FC<SampleBadgeProps> = ({ lang, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ${className}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
    {t('Sample — Verify Live', '範例參考 — 請查即時資訊', lang)}
  </span>
);
