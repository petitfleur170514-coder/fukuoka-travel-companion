import React from 'react';
import type { LanguageMode, LocalizedText } from '../../types';

interface BilingualTextProps {
  text?: LocalizedText;
  lang: LanguageMode;
  className?: string;
  secondaryClassName?: string;
  showJa?: boolean;
  inline?: boolean;
}

export const BilingualText: React.FC<BilingualTextProps> = ({
  text,
  lang,
  className = '',
  secondaryClassName = 'text-xs text-slate-500 font-normal',
  showJa = false,
  inline = false,
}) => {
  if (!text) return null;

  if (lang === 'en') {
    return (
      <span className={`${inline ? '' : 'block'} ${className}`}>
        {text.en}
        {showJa && text.ja && (
          <span className={`font-medium text-slate-500 ${inline ? 'ml-1.5' : 'block text-xs mt-0.5'}`}>
            {text.ja}
          </span>
        )}
      </span>
    );
  }

  if (lang === 'zh') {
    return (
      <span className={`${inline ? '' : 'block'} ${className}`}>
        {text.zh}
        {showJa && text.ja && (
          <span className={`font-medium text-slate-500 ${inline ? 'ml-1.5' : 'block text-xs mt-0.5'}`}>
            {text.ja}
          </span>
        )}
      </span>
    );
  }

  // Bilingual mode
  if (inline) {
    return (
      <span className={className}>
        <span>{text.zh}</span>
        {text.en !== text.zh && (
          <span className={`ml-1.5 ${secondaryClassName}`}>/ {text.en}</span>
        )}
        {showJa && text.ja && (
          <span className="ml-1.5 text-xs font-medium text-slate-500">({text.ja})</span>
        )}
      </span>
    );
  }

  return (
    <span className={`block ${className}`}>
      <span className="block">{text.zh}</span>
      {text.en !== text.zh && (
        <span className={`block leading-snug ${secondaryClassName}`}>{text.en}</span>
      )}
      {showJa && text.ja && (
        <span className="block text-xs font-medium text-slate-500 mt-0.5">{text.ja}</span>
      )}
    </span>
  );
};
