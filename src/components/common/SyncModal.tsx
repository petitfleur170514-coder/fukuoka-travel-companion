import React, { useMemo, useState } from 'react';
import { X, RefreshCw, Copy, Check, Share2, Download, AlertTriangle } from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { t } from '../../logic/i18n';
import {
  buildCompanionSyncUrl,
  decodeCompanionSyncInput,
  type CompanionSyncPackage,
} from '../../services/syncService';

interface SyncModalProps {
  open: boolean;
  dataset: AppDataset;
  lang: LanguageMode;
  onClose: () => void;
  onApplySync: (pkg: CompanionSyncPackage) => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  open,
  dataset,
  lang,
  onClose,
  onApplySync,
}) => {
  const [mode, setMode] = useState<'share' | 'receive'>('share');
  const [authorName, setAuthorName] = useState<string>(() => {
    if (typeof window === 'undefined') return '旅伴';
    return window.localStorage.getItem('fukuoka_sync_author_v1') || '建亨';
  });
  const [copiedKind, setCopiedKind] = useState<'url' | 'code' | null>(null);
  const [pasteInput, setPasteInput] = useState('');
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [previewPkg, setPreviewPkg] = useState<CompanionSyncPackage | null>(null);

  const syncData = useMemo(() => {
    if (!open) return null;
    return buildCompanionSyncUrl(dataset, authorName);
  }, [open, dataset, authorName]);

  if (!open || !syncData) return null;

  const totalStops = dataset.itinerary.days.reduce((sum, d) => sum + d.items.length, 0);
  const journalCount = (dataset.journalEntries ?? []).length;
  const checkedCount = Object.values(dataset.checklistState).filter(Boolean).length;

  const handleAuthorChange = (val: string) => {
    setAuthorName(val);
    try {
      window.localStorage.setItem('fukuoka_sync_author_v1', val);
    } catch {
      // ignore
    }
  };

  const copyText = async (text: string, kind: 'url' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKind(kind);
    setTimeout(() => setCopiedKind(null), 2200);
  };

  const handleParseInput = () => {
    const { pkg, error } = decodeCompanionSyncInput(pasteInput);
    setPasteError(error);
    setPreviewPkg(pkg);
  };

  const handleConfirmApply = () => {
    if (!previewPkg) return;
    onApplySync(previewPkg);
    setPasteInput('');
    setPreviewPkg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="h-5 w-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-extrabold">
                {t('Sync With Your 3 Companions', '三人同步更新（行程・心得・打勾進度）', lang)}
              </h3>
              <p className="text-[11px] text-slate-300">
                {t(
                  'All edits auto-save locally on refresh; share link in LINE to sync phones!',
                  '修改會自動存於本機刷新不遺失；複製連結貼到 LINE 即可同步給另兩位旅伴！',
                  lang
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 p-1.5 gap-1.5">
          <button
            onClick={() => setMode('share')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              mode === 'share'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Share2 className="h-3.5 w-3.5" />
            {t('Share My Latest Edits', '傳送我的最新修改給旅伴', lang)}
          </button>
          <button
            onClick={() => setMode('receive')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              mode === 'receive'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            {t('Import Companion Sync Link', '貼上旅伴的同步連結／碼', lang)}
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {mode === 'share' ? (
            <>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2">
                <p className="font-extrabold text-emerald-950">
                  ✓ {t('Your Snapshot Ready to Sync:', '目前本機已自動儲存的同步內容：', lang)}
                </p>
                <div className="flex flex-wrap gap-2 text-[11px] font-bold text-emerald-900">
                  <span className="rounded-lg bg-white px-2.5 py-1 border border-emerald-200">
                    📅 {totalStops} {t('itinerary stops', '個行程站點', lang)}
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 border border-emerald-200">
                    📝 {journalCount} {t('journal notes', '則紀錄與心得', lang)}
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 border border-emerald-200">
                    ✅ {checkedCount} {t('checked items', '項打卡進度', lang)}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">
                  {t('Your Name (shown to companions):', '你的名字（讓旅伴知道是誰更新的）：', lang)}
                </label>
                <input
                  value={authorName}
                  onChange={(e) => handleAuthorChange(e.target.value)}
                  placeholder="建亨 / 又瑄 / 軒旻"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['建亨', '又瑄', '軒旻'].map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleAuthorChange(name)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                        authorName === name
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => copyText(syncData.url, 'url')}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                    copiedKind === 'url'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-orange-600 text-white hover:bg-orange-500'
                  }`}
                >
                  {copiedKind === 'url' ? (
                    <>
                      <Check className="h-4 w-4" />
                      {t('Copied Sync Link! Paste to LINE Group!', '已複製同步連結！直接貼到 LINE 群組即可！', lang)}
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      {t('Copy 1-Click Sync Link for LINE', '一鍵複製同步連結（貼給 LINE 旅伴點開即同步）', lang)}
                    </>
                  )}
                </button>

                <button
                  onClick={() => copyText(syncData.code, 'code')}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                  {copiedKind === 'code' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {t('Copied Sync Code!', '已複製純文字同步碼！', lang)}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t('Or Copy Raw Sync Code (FG1...)', '或改複製純文字同步碼（FG1...）', lang)}
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                💡{' '}
                {t(
                  'When your friends open the link on their phone, they will see a 1-tap banner to sync your latest itinerary and merge everyone’s journal reflections without erasing their own entries!',
                  '另兩位旅伴在手機點開這個連結後，畫面上方會跳出「一鍵套用同步」提示，點一下就能更新行程並自動合併大家各自寫的心得（不會覆蓋掉別人寫的新日記）！',
                  lang
                )}
              </p>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">
                  {t(
                    'Paste the sync link (#sync=...) or sync code (FG1...) sent by your companion:',
                    '貼上旅伴從 LINE 傳來的同步連結或同步碼（FG1...）：',
                    lang
                  )}
                </label>
                <textarea
                  rows={4}
                  value={pasteInput}
                  onChange={(e) => {
                    setPasteInput(e.target.value);
                    setPasteError(null);
                    setPreviewPkg(null);
                  }}
                  placeholder="https://petitfleur170514-coder.github.io/fukuoka-travel-companion/#sync=FG1..."
                  className="w-full rounded-xl border border-slate-300 p-3 font-mono text-[11px] focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {pasteError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800 font-bold flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {pasteError}
                </div>
              )}

              {!previewPkg ? (
                <button
                  onClick={handleParseInput}
                  disabled={!pasteInput.trim()}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white hover:bg-slate-700 disabled:opacity-40"
                >
                  {t('Preview Sync Update', '解析預覽同步內容', lang)}
                </button>
              ) : (
                <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 space-y-3">
                  <p className="font-extrabold text-emerald-950">
                    ✓ {t('Valid Sync Package Detected!', '解析成功！同步內容預覽：', lang)}
                  </p>
                  <ul className="space-y-1 text-emerald-900 font-semibold">
                    <li>
                      • {t('Shared by:', '分享者：', lang)} <strong>{previewPkg.updatedBy}</strong> (
                      {new Date(previewPkg.updatedAt).toLocaleString()})
                    </li>
                    <li>
                      • {t('Itinerary Days:', '行程天數：', lang)} {previewPkg.itinerary.days.length}{' '}
                      ({previewPkg.itinerary.days.reduce((s, d) => s + d.items.length, 0)} stops)
                    </li>
                    <li>
                      • {t('Journal Reflections:', '紀錄與心得：', lang)}{' '}
                      {previewPkg.journalEntries.length} {t('entries (merged safely!)', '則（智慧合併不覆蓋你自己的筆記！）', lang)}
                    </li>
                  </ul>
                  <button
                    onClick={handleConfirmApply}
                    className="w-full rounded-xl bg-emerald-700 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-600"
                  >
                    {t('Apply & Save Permanently', '確認套用並永久儲存至本機', lang)}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
