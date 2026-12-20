import React, { useState } from 'react';
import {
  Database,
  Download,
  Upload,
  RotateCcw,
  Printer,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import type {
  AppDataset,
  LanguageMode,
  Place,
  ProviderConfig,
} from '../../types';
import { t } from '../../logic/i18n';
import { parsePlacesCsv } from '../../services/schemaValidator';
import { storageService } from '../../services/storageService';

interface DataManagerProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onReplaceDataset: (next: AppDataset) => void;
  onResetSeed: () => void;
  onOpenPrintView: () => void;
  onAddPlace: (place: Place) => void;
  onAddProvider: (provider: ProviderConfig) => void;
}

const SAMPLE_CSV = `name_en,name_zh,name_ja,category,neighborhood,nearestStationId,walkMinutes,estimatedDurationMin,priceTier,lat,lng,providerId
Ichiran Main Shop,一蘭拉麵總本店,一蘭 本社総本店,food,nakasu,st-nakasu-kawabata,2,45,$,33.5934,130.4055,chictrip
Kawabata Shopping Arcade,川端通商店街,川端通商店街,shopping,nakasu,st-kushida-shrine,2,60,$$,33.5936,130.4094,manual`;

export const DataManager: React.FC<DataManagerProps> = ({
  dataset,
  lang,
  onReplaceDataset,
  onResetSeed,
  onOpenPrintView,
  onAddPlace,
  onAddProvider,
}) => {
  const [jsonInput, setJsonInput] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [csvInput, setCsvInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    messages: string[];
    warnings?: string[];
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Quick Add Place Form
  const [pEn, setPEn] = useState('');
  const [pZh, setPZh] = useState('');
  const [pJa, setPJa] = useState('');
  const [pCat, setPCat] = useState<Place['category']>('food');
  const [pNb, setPNb] = useState<Place['neighborhood']>('hakata');
  const [pStation, setPStation] = useState('st-hakata');

  // Quick Add Provider Form
  const [prId, setPrId] = useState('');
  const [prNameEn, setPrNameEn] = useState('');
  const [prNameZh, setPrNameZh] = useState('');
  const [prTemplate, setPrTemplate] = useState('https://example.com/search?q={{query}}');

  const handleExportJson = () => {
    const content = storageService.exportJson(dataset);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fukuoka-trip-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJsonImport = () => {
    if (!jsonInput.trim()) return;
    const result = storageService.importJson(jsonInput, dataset, importMode);
    if (result.errors.length > 0) {
      setFeedback({ type: 'error', messages: result.errors, warnings: result.warnings });
    } else {
      onReplaceDataset(result.dataset);
      setFeedback({
        type: 'success',
        messages: [
          `JSON import succeeded (${importMode.toUpperCase()} mode).`,
        ],
        warnings: result.warnings,
      });
      setJsonInput('');
    }
  };

  const handleCsvImport = () => {
    if (!csvInput.trim()) return;
    const { places, errors } = parsePlacesCsv(csvInput);
    if (errors.length > 0 && places.length === 0) {
      setFeedback({ type: 'error', messages: errors });
      return;
    }
    const existingIds = new Set(dataset.places.map((p) => p.id));
    const mergedPlaces = [
      ...dataset.places,
      ...places.filter((p) => !existingIds.has(p.id)),
    ];
    onReplaceDataset({ ...dataset, places: mergedPlaces });
    setFeedback({
      type: 'success',
      messages: [`Imported ${places.length} places from CSV!`],
      warnings: errors,
    });
    setCsvInput('');
  };

  const handleQuickAddPlace = (e: React.FormEvent) => {
    e.preventDefault();
    const st = dataset.stations.find((s) => s.id === pStation);
    onAddPlace({
      id: `place-custom-${Date.now()}`,
      name: { en: pEn.trim(), zh: pZh.trim() || pEn.trim(), ja: pJa.trim() || undefined },
      description: {
        en: 'Custom place added via Manage Data.',
        zh: '透過資料管理新增的自訂景點。',
      },
      address: { en: 'Fukuoka, Japan', zh: '日本福岡市', ja: pJa.trim() || undefined },
      category: pCat,
      neighborhood: pNb,
      nearestStationId: pStation,
      walkMinutes: 5,
      estimatedDurationMin: 60,
      priceTier: '$$',
      openingHours: {
        open: '10:00',
        close: '20:00',
        text: { en: '10:00–20:00', zh: '10:00–20:00' },
      },
      closedDays: [],
      reservationRequired: false,
      tags: [],
      coords: st?.coords ?? { lat: 33.5902, lng: 130.4207 },
      source: { providerId: 'manual', lastVerifiedAt: new Date().toISOString().slice(0, 10) },
      isSample: false,
    });
    setPEn('');
    setPZh('');
    setPJa('');
    setFeedback({ type: 'success', messages: ['Added new bilingual place!'] });
  };

  const handleQuickAddProvider = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = prId.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (!cleanId) return;
    onAddProvider({
      id: cleanId,
      name: { en: prNameEn.trim(), zh: prNameZh.trim() || prNameEn.trim() },
      category: 'activity',
      badgeColor: '#0f172a',
      hostPatterns: [cleanId],
      searchUrlTemplate: prTemplate.trim(),
      homepageUrl: prTemplate.split('/search')[0] || 'https://example.com',
      description: {
        en: 'Custom external platform added by user.',
        zh: '使用者自訂之外部旅遊／訂房平台。',
      },
      supportsActivities: true,
      supportsHotels: true,
    });
    setPrId('');
    setPrNameEn('');
    setPrNameZh('');
    setFeedback({ type: 'success', messages: [`Added custom provider '${cleanId}'!`] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Database className="h-3.5 w-3.5 text-emerald-400" />
            DATA & EXTENSIBILITY WORKSPACE
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('Manage Data, Batch Import / Export & Offline Print Sheet', '資料管理、JSON／CSV 批次匯入匯出與離線列印', lang)}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            {t('Export Full JSON', '匯出完整 JSON', lang)}
          </button>
          <button
            onClick={onOpenPrintView}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-500"
          >
            <Printer className="h-4 w-4" />
            {t('Offline Printable Sheet', '離線列印行程表', lang)}
          </button>
        </div>
      </div>

      {/* Live Dataset Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
        {[
          ['Flights', dataset.flights.length],
          ['Hotels', dataset.hotelsData.hotels.length],
          ['Stations', dataset.stations.length],
          ['Places', dataset.places.length],
          ['Providers', dataset.providers.length],
          ['Tracked Items', dataset.externalItems.length],
        ].map(([label, count]) => (
          <div key={label as string} className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-bold uppercase text-slate-500">{label}</p>
            <p className="text-2xl font-black text-slate-900">{count}</p>
          </div>
        ))}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-2xl border p-4 text-xs space-y-1 ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <span>{feedback.messages.join(' ')}</span>
          </div>
          {feedback.warnings && feedback.warnings.length > 0 && (
            <ul className="list-disc pl-5 text-[11px] text-amber-800">
              {feedback.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Bilingual Quick-Add Forms */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleQuickAddPlace}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs"
        >
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-orange-600" />
            {t('Quick-Add Bilingual Place', '快速新增雙語景點／餐廳', lang)}
          </h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              required
              value={pEn}
              onChange={(e) => setPEn(e.target.value)}
              placeholder="Name (EN) *"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              value={pZh}
              onChange={(e) => setPZh(e.target.value)}
              placeholder="名稱 (繁體中文)"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
          <input
            value={pJa}
            onChange={(e) => setPJa(e.target.value)}
            placeholder="日本語名 (Optional for Taxi Card)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={pCat}
              onChange={(e) => setPCat(e.target.value as Place['category'])}
              className="rounded-xl border border-slate-300 px-2 py-2"
            >
              <option value="food">Food</option>
              <option value="landmark">Landmark</option>
              <option value="shopping">Shopping</option>
              <option value="daytrip">Day Trip</option>
              <option value="essential">Essential</option>
            </select>
            <select
              value={pNb}
              onChange={(e) => setPNb(e.target.value as Place['neighborhood'])}
              className="rounded-xl border border-slate-300 px-2 py-2"
            >
              <option value="hakata">Hakata</option>
              <option value="nakasu">Nakasu</option>
              <option value="tenjin">Tenjin</option>
              <option value="ohori-momochi">Ohori/Momochi</option>
              <option value="daytrip">Day Trip</option>
            </select>
            <select
              value={pStation}
              onChange={(e) => setPStation(e.target.value)}
              className="rounded-xl border border-slate-300 px-2 py-2"
            >
              {dataset.stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name.zh}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white hover:bg-orange-600"
          >
            {t('Add Place', '新增景點', lang)}
          </button>
        </form>

        <form
          onSubmit={handleQuickAddProvider}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs"
        >
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-sky-600" />
            {t('Add Custom External Platform (providers.json)', '新增自訂外部旅遊／訂房平台', lang)}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <input
              required
              value={prId}
              onChange={(e) => setPrId(e.target.value)}
              placeholder="id (e.g. tabelog)"
              className="rounded-xl border border-slate-300 px-2.5 py-2 font-mono"
            />
            <input
              required
              value={prNameEn}
              onChange={(e) => setPrNameEn(e.target.value)}
              placeholder="Name (EN)"
              className="rounded-xl border border-slate-300 px-2.5 py-2"
            />
            <input
              value={prNameZh}
              onChange={(e) => setPrNameZh(e.target.value)}
              placeholder="名稱 (中文)"
              className="rounded-xl border border-slate-300 px-2.5 py-2"
            />
          </div>
          <input
            required
            value={prTemplate}
            onChange={(e) => setPrTemplate(e.target.value)}
            placeholder="https://tabelog.com/fukuoka/rstLst/?sw={{query}}"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-[11px]"
          />
          <button
            type="submit"
            className="rounded-xl bg-sky-700 px-4 py-2 font-bold text-white hover:bg-sky-600"
          >
            {t('Add Platform Launcher', '新增平台啟動器', lang)}
          </button>
        </form>
      </div>

      {/* JSON & CSV Batch Import */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* JSON Import */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <Upload className="h-4 w-4 text-orange-600" />
              {t('JSON Batch Import (Partial or Full Dataset)', 'JSON 批次匯入（支援單項合併或整份覆蓋）', lang)}
            </h3>
            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
              className="rounded-lg border border-slate-300 px-2 py-1 font-bold"
            >
              <option value="merge">Merge (Safe / 非破壞性合併)</option>
              <option value="replace">Replace All (覆蓋重建)</option>
            </select>
          </div>
          <textarea
            rows={6}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{"places": [...], "hotelsData": {"hotels": [...]}}'
            className="w-full rounded-xl border border-slate-300 p-3 font-mono text-[11px] focus:border-orange-500 focus:outline-none"
          />
          <button
            onClick={handleJsonImport}
            className="rounded-xl bg-slate-900 px-4 py-2 font-bold text-white hover:bg-orange-600"
          >
            {t('Validate & Import JSON', '驗證並匯入 JSON', lang)}
          </button>
        </section>

        {/* CSV Import */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              {t('CSV Batch Import (Places)', 'CSV 批次匯入景點名單', lang)}
            </h3>
            <button
              type="button"
              onClick={() => setCsvInput(SAMPLE_CSV)}
              className="text-[11px] font-bold text-orange-700 hover:underline"
            >
              {t('Load Sample CSV', '載入範例 CSV', lang)}
            </button>
          </div>
          <textarea
            rows={6}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="name_en,name_zh,name_ja,category,neighborhood,nearestStationId,walkMinutes,estimatedDurationMin,priceTier,lat,lng,providerId"
            className="w-full rounded-xl border border-slate-300 p-3 font-mono text-[11px] focus:border-orange-500 focus:outline-none"
          />
          <button
            onClick={handleCsvImport}
            className="rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-600"
          >
            {t('Parse & Merge CSV Places', '解析並合併 CSV 景點', lang)}
          </button>
        </section>
      </div>

      {/* Safe Reset to Seed Data */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <p className="font-extrabold text-rose-900">
            {t('Reset to Seed Data', '重設為預設種子資料', lang)}
          </p>
          <p className="text-rose-700">
            {t(
              'Clears local browser edits and restores the default Taiwan → Fukuoka curated dataset.',
              '清除瀏覽器本機修改紀錄，還原為預設台灣飛福岡範例資料。',
              lang
            )}
          </p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onResetSeed();
                setConfirmReset(false);
                setFeedback({ type: 'success', messages: ['Reset to default seed data.'] });
              }}
              className="rounded-xl bg-rose-600 px-4 py-2 font-extrabold text-white hover:bg-rose-700"
            >
              {t('Confirm Reset', '確認重設', lang)}
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold"
            >
              {t('Cancel', '取消', lang)}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3.5 py-2 font-bold text-rose-700 hover:bg-rose-600 hover:text-white transition"
          >
            <RotateCcw className="h-4 w-4" />
            {t('Reset Seed Data', '重設資料', lang)}
          </button>
        )}
      </section>
    </div>
  );
};
