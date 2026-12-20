import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  ArrowUpDown,
  MapPin,
  Users,
  CarTaxiFront,
  ExternalLink,
  AlertTriangle,
  CreditCard,
  Navigation,
  Search,
  CheckCircle2,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import {
  getAllRouteEndpoints,
  planSmartRoute,
  type RouteEndpoint,
} from '../../logic/smartRoutePlanner';
import { getLocalized, t } from '../../logic/i18n';
import type { JapaneseCardData } from '../common/JapaneseCardModal';

interface SmartRoutePlannerProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
  presetFromStationId?: string;
  presetToStationId?: string;
}

const KIND_ICONS: Record<RouteEndpoint['kind'], string> = {
  'airport-intl': '✈️',
  hotel: '🏨',
  place: '📍',
  station: '🚆',
};

interface EndpointSelectorProps {
  label: string;
  endpoints: RouteEndpoint[];
  selectedId: string;
  onSelect: (id: string) => void;
  lang: LanguageMode;
}

const EndpointSelector: React.FC<EndpointSelectorProps> = ({
  label,
  endpoints,
  selectedId,
  onSelect,
  lang,
}) => {
  const [filterText, setFilterText] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const selected = endpoints.find((e) => e.id === selectedId) ?? endpoints[0];

  const matches = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return endpoints;
    return endpoints.filter((e) => {
      const hay = `${e.name.en} ${e.name.zh} ${e.name.ja ?? ''} ${e.neighborhood}`.toLowerCase();
      return hay.includes(q);
    });
  }, [endpoints, filterText]);

  return (
    <div className="relative">
      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </label>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          value={
            dropdownOpen
              ? filterText
              : `${KIND_ICONS[selected.kind]} ${getLocalized(selected.name, lang)}`
          }
          onFocus={() => {
            setFilterText('');
            setDropdownOpen(true);
          }}
          onBlur={() => setTimeout(() => setDropdownOpen(false), 180)}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder={t('Type hotel, place, station, 日田, 機場...', '輸入飯店、景點、餐廳、車站（如：日田、明太重、機場）...', lang)}
          className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm font-bold text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
        />
      </div>

      {dropdownOpen && (
        <div className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-2xl border-2 border-slate-900 bg-white shadow-xl divide-y divide-slate-100">
          {matches.length === 0 ? (
            <p className="p-3 text-xs text-slate-500">
              {t('No matching location found — try another keyword.', '找不到符合地點，請試試其他關鍵字。', lang)}
            </p>
          ) : (
            matches.map((ep) => (
              <button
                key={ep.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(ep.id);
                  setFilterText('');
                  setDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition ${
                  ep.id === selectedId ? 'bg-orange-50 font-extrabold text-orange-950' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold truncate">
                    {KIND_ICONS[ep.kind]} {getLocalized(ep.name, lang)}
                  </p>
                  {ep.name.ja && (
                    <p className="text-[11px] text-slate-500 truncate">{ep.name.ja}</p>
                  )}
                </div>
                {ep.placeRef?.paymentMethod === 'cash-only' && (
                  <span className="shrink-0 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                    💴 現金
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export const SmartRoutePlanner: React.FC<SmartRoutePlannerProps> = ({
  dataset,
  lang,
  onShowJapaneseCard,
  presetFromStationId,
  presetToStationId,
}) => {
  const endpoints = useMemo(() => getAllRouteEndpoints(dataset), [dataset]);
  const activeHotelEpId = `ep-hotel-${dataset.hotelsData.activeHotelId}`;

  const [fromId, setFromId] = useState<string>('ep-airport-intl');
  const [toId, setToId] = useState<string>(
    endpoints.some((e) => e.id === activeHotelEpId) ? activeHotelEpId : 'ep-station-st-hakata'
  );
  const [travelers, setTravelers] = useState<number>(3);

  // Sync external navigation intents (e.g. clicking "查博多→日田路線" from Day 2 Itinerary)
  useEffect(() => {
    if (presetFromStationId) {
      const match =
        endpoints.find((e) => e.isActiveHotel && e.stationId === presetFromStationId) ??
        endpoints.find((e) => e.id === `ep-station-${presetFromStationId}`) ??
        endpoints.find((e) => e.stationId === presetFromStationId);
      if (match) setFromId(match.id);
    }
    if (presetToStationId) {
      const match =
        endpoints.find((e) => e.id === `ep-station-${presetToStationId}`) ??
        endpoints.find((e) => e.stationId === presetToStationId);
      if (match) setToId(match.id);
    }
  }, [presetFromStationId, presetToStationId, endpoints]);

  const fromEp = endpoints.find((e) => e.id === fromId) ?? endpoints[0];
  const toEp = endpoints.find((e) => e.id === toId) ?? endpoints[1] ?? endpoints[0];

  const routeResult = useMemo(
    () => planSmartRoute(fromEp, toEp, dataset, travelers),
    [fromEp, toEp, dataset, travelers]
  );

  const quickScenarios = [
    {
      emoji: '✈️',
      label: { en: 'Airport Int’l → My Hotel', zh: '機場國際線 → 主飯店' },
      from: 'ep-airport-intl',
      to: activeHotelEpId,
    },
    {
      emoji: '🛫',
      label: { en: 'My Hotel → Airport Int’l', zh: '主飯店 → 機場國際線' },
      from: activeHotelEpId,
      to: 'ep-airport-intl',
    },
    {
      emoji: '⚔️',
      label: { en: 'My Hotel → Hita AoT ANNEX', zh: '主飯店 → 日田巨人 ANNEX' },
      from: activeHotelEpId,
      to: 'ep-place-place-hita-aot-annex',
    },
    {
      emoji: '🧱',
      label: { en: 'ANNEX → Oyama Dam Statues', zh: '巨人 ANNEX → 大山大壩銅像' },
      from: 'ep-place-place-hita-aot-annex',
      to: 'ep-place-place-hita-oyama-dam',
    },
    {
      emoji: '🍚',
      label: { en: 'My Hotel → Mentaiju', zh: '主飯店 → 元祖博多明太重' },
      from: activeHotelEpId,
      to: 'ep-place-place-mentaiju',
    },
    {
      emoji: '⛩️',
      label: { en: 'My Hotel → Dazaifu Shrine', zh: '主飯店 → 太宰府天滿宮' },
      from: activeHotelEpId,
      to: 'ep-place-place-dazaifu',
    },
    {
      emoji: '🤖',
      label: { en: 'My Hotel → LaLaport Gundam', zh: '主飯店 → LaLaport 鋼彈' },
      from: activeHotelEpId,
      to: 'ep-place-place-lalaport-fukuoka',
    },
    {
      emoji: '🗼',
      label: { en: 'My Hotel → Fukuoka Tower', zh: '主飯店 → 福岡塔' },
      from: activeHotelEpId,
      to: 'ep-place-place-fukuoka-tower',
    },
  ];

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  return (
    <div className="space-y-5">
      {/* Input & Scenario Panel */}
      <div className="rounded-2xl border-2 border-slate-900 bg-white p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-orange-600" />
              {t('Smart Multi-Modal Route Planner', '智能規劃路線（景點・飯店・機場・日田全支援）', lang)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                'Type or select any 2 places — automatically compares Subway, JR, Bus, Taxi split & Car with exact boarding spots and cautions.',
                '輸入或點選任意兩地，自動比較地鐵、JR、公車、3 人計程車分攤與自駕方案，完整列出上下車地點、票券建議與注意事項。',
                lang
              )}
            </p>
          </div>

          {/* Travelers Count Stepper (auto-recalculates Taxi & Car per-person split!) */}
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold">
            <Users className="h-4 w-4 text-orange-600" />
            <span className="text-slate-600">{t('Travelers:', '人數：', lang)}</span>
            <button
              onClick={() => setTravelers((n) => Math.max(1, n - 1))}
              className="h-6 w-6 rounded-md bg-white border border-slate-300 font-black hover:bg-slate-900 hover:text-white"
            >
              −
            </button>
            <span className="w-5 text-center font-black text-slate-900">{travelers}</span>
            <button
              onClick={() => setTravelers((n) => Math.min(6, n + 1))}
              className="h-6 w-6 rounded-md bg-white border border-slate-300 font-black hover:bg-slate-900 hover:text-white"
            >
              +
            </button>
          </div>
        </div>

        {/* Searchable From / Swap / To Inputs */}
        <div className="grid sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
          <EndpointSelector
            label={t('From (Start Place / Hotel / Airport / Station)', '出發地點（可打字搜尋飯店／景點／機場／車站）', lang)}
            endpoints={endpoints}
            selectedId={fromId}
            onSelect={setFromId}
            lang={lang}
          />

          <button
            onClick={handleSwap}
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition"
            title={t('Swap start and destination', '出發與目的地互換', lang)}
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>

          <EndpointSelector
            label={t('To (Destination Place / Hotel / Airport / Station)', '目的地（可打字搜尋飯店／景點／餐廳／日田）', lang)}
            endpoints={endpoints}
            selectedId={toId}
            onSelect={setToId}
            lang={lang}
          />
        </div>

        {/* One-Tap Real Trip Scenario Chips */}
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
            {t('Quick Trip Scenarios', '常用行程一鍵試算', lang)}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {quickScenarios.map((sc, idx) => {
              const active = fromId === sc.from && toId === sc.to;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (endpoints.some((e) => e.id === sc.from)) setFromId(sc.from);
                    if (endpoints.some((e) => e.id === sc.to)) setToId(sc.to);
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-400 hover:bg-orange-50'
                  }`}
                >
                  <span>{sc.emoji}</span>
                  <span>{getLocalized(sc.label, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Route Summary Header + Direct Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-4 py-3.5 text-white">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-orange-300 uppercase tracking-wider">
            {routeResult.options.length}{' '}
            {t('Smart Options Compared', '種交通方案比較', lang)} · ~{routeResult.straightDistanceKm} km ·{' '}
            {travelers} {t('travelers', '人', lang)}
          </p>
          <h4 className="text-sm sm:text-base font-black truncate mt-0.5">
            {getLocalized(fromEp.name, lang)} → {getLocalized(toEp.name, lang)}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() =>
              onShowJapaneseCard({
                title: toEp.name,
                jaName: toEp.name.ja || toEp.name.en,
                jaAddress: toEp.address?.ja || toEp.address?.en,
                stationNote: toEp.exitHint,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-orange-500 transition"
          >
            <CarTaxiFront className="h-4 w-4" />
            {t('Destination JP Card', '出示目的地日文卡', lang)}
          </button>
          <a
            href={routeResult.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white hover:bg-white/25 transition"
          >
            <Navigation className="h-3.5 w-3.5" />
            Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Destination Payment Alert Banner if Cash-Only or Cashless-Only */}
      {routeResult.destinationPaymentAlert && (
        <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{getLocalized(routeResult.destinationPaymentAlert, lang)}</span>
        </div>
      )}

      {/* Ranked Multi-Modal Plan Cards */}
      <div className="space-y-4">
        {routeResult.options.map((opt) => (
          <article
            key={opt.id}
            className={`rounded-2xl border bg-white p-4 sm:p-5 shadow-sm space-y-4 ${
              opt.recommended
                ? 'border-2 border-orange-500 ring-2 ring-orange-100'
                : 'border-slate-200'
            }`}
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    opt.recommended
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {opt.recommended && <CheckCircle2 className="h-3 w-3" />}
                  {getLocalized(opt.tag, lang)}
                </span>
                <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {getLocalized(opt.modeLabel, lang)}
                </h4>
              </div>

              <div className="flex items-center gap-2 text-right">
                <div className="rounded-xl bg-slate-900 px-3 py-1.5 text-white">
                  <p className="text-[10px] uppercase text-slate-300">{t('Est. Time', '預估時間', lang)}</p>
                  <p className="text-base font-black text-amber-400 signage-pill">
                    ~{opt.totalMinutes} min
                  </p>
                </div>
              </div>
            </div>

            {/* Boarding & Alighting Spots (Exact 2-Column Highlight!) */}
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 space-y-1">
                <p className="font-extrabold text-blue-900 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                  {t('Boarding Spot (Where to Get On)', '上車地點（月台／出口／站牌）', lang)}
                </p>
                <p className="font-bold text-slate-900 leading-snug">
                  {getLocalized(opt.boardingSpot, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 space-y-1">
                <p className="font-extrabold text-emerald-900 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  {t('Alighting Spot (Where to Get Off)', '下車地點（出口／步行時間）', lang)}
                </p>
                <p className="font-bold text-slate-900 leading-snug">
                  {getLocalized(opt.alightingSpot, lang)}
                </p>
              </div>
            </div>

            {/* Step-by-Step Multi-Modal Timeline */}
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                {t('Step-by-Step Instructions', '逐段移動步驟', lang)}
              </p>
              <div className="space-y-2">
                {opt.steps.map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-xs"
                  >
                    <span
                      className="shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-extrabold text-white mt-0.5"
                      style={{ backgroundColor: step.badgeColor }}
                    >
                      {step.badgeText}
                    </span>
                    <p className="flex-1 font-semibold text-slate-800 leading-relaxed">
                      {getLocalized(step.instruction, lang)}
                    </p>
                    <span className="shrink-0 font-bold text-slate-500">
                      ~{step.durationMin}m
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost & Pass Recommendation Bar */}
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-orange-600" />
                  {getLocalized(opt.fareSummary, lang)}
                </span>
                {opt.perPersonNote && (
                  <span className="rounded-full bg-orange-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    {getLocalized(opt.perPersonNote, lang)}
                  </span>
                )}
              </div>
              <p className="text-slate-700 font-medium">
                💡 {getLocalized(opt.paymentAndPassTip, lang)}
              </p>
            </div>

            {/* Cautions Box */}
            {opt.cautions.length > 0 && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1.5">
                <p className="font-extrabold text-slate-800 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  {t('Important Notes & Cautions', '注意事項', lang)}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  {opt.cautions.map((c, cIdx) => (
                    <li key={cIdx}>{getLocalized(c, lang)}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};
