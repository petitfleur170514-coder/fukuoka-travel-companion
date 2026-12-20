import React, { useEffect, useMemo, useState } from 'react';
import {
  Train,
  ArrowUpDown,
  CreditCard,
  Accessibility,
  Briefcase,
  Lock,
  ExternalLink,
  MapPin,
  Building2,
  Compass,
  Map as MapIcon,
  CarTaxiFront,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { FukuokaTransitMap } from './FukuokaTransitMap';
import { BilingualText } from '../common/BilingualText';
import { SampleBadge } from '../common/SampleBadge';
import { getLocalized, t } from '../../logic/i18n';
import { findPointToPointRoute } from '../../logic/routeOptimizer';
import { externalSourceService } from '../../services/externalSourceService';
import type { JapaneseCardData } from '../common/JapaneseCardModal';

interface TransitHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
  navigationIntent?: {
    subTab: 'route' | 'map' | 'passes';
    fromStationId?: string;
    toStationId?: string;
    nonce: number;
  } | null;
}

type TransitSubTab = 'route' | 'map' | 'passes';

export const TransitHub: React.FC<TransitHubProps> = ({
  dataset,
  lang,
  onShowJapaneseCard,
  navigationIntent,
}) => {
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  const [subTab, setSubTab] = useState<TransitSubTab>('route');
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [selectedStationId, setSelectedStationId] = useState<string>(
    activeHotel?.nearestStationId || 'st-hakata'
  );

  // Route Finder state
  const [fromStationId, setFromStationId] = useState<string>('st-fukuoka-airport');
  const [toStationId, setToStationId] = useState<string>(
    activeHotel?.nearestStationId || 'st-hakata'
  );
  const [practicalFilters, setPracticalFilters] = useState({
    elevator: false,
    lockers: false,
    luggage: false,
  });

  useEffect(() => {
    if (!navigationIntent) return;
    setSubTab(navigationIntent.subTab);
    if (navigationIntent.fromStationId) setFromStationId(navigationIntent.fromStationId);
    if (navigationIntent.toStationId) setToStationId(navigationIntent.toStationId);
  }, [navigationIntent]);

  const selectedStation =
    dataset.stations.find((s) => s.id === selectedStationId) ?? dataset.stations[0];

  const nearbyPlaces = useMemo(
    () => dataset.places.filter((p) => p.nearestStationId === selectedStation?.id),
    [dataset.places, selectedStation]
  );

  const nearbyHotels = useMemo(
    () => dataset.hotelsData.hotels.filter((h) => h.nearestStationId === selectedStation?.id),
    [dataset.hotelsData.hotels, selectedStation]
  );

  const activeRoute = useMemo(
    () =>
      findPointToPointRoute(
        fromStationId,
        toStationId,
        dataset.transitLines,
        dataset.stations
      ),
    [fromStationId, toStationId, dataset.transitLines, dataset.stations]
  );

  const quickRoutePresets = [
    {
      emoji: '✈️',
      label: { en: 'Airport → Hotel', zh: '福岡機場 → 主飯店' },
      from: 'st-fukuoka-airport',
      to: activeHotel?.nearestStationId || 'st-hakata',
    },
    {
      emoji: '⚔️',
      label: { en: 'Hakata → Hita (AoT!)', zh: '博多 → 日田（巨人朝聖）' },
      from: 'st-hakata',
      to: 'st-hita',
    },
    {
      emoji: '🛍️',
      label: { en: 'Hakata → Canal City', zh: '博多 → 運河城／櫛田' },
      from: 'st-hakata',
      to: 'st-kushida-shrine',
    },
    {
      emoji: '⛩️',
      label: { en: 'Hakata → Dazaifu', zh: '博多 → 太宰府' },
      from: 'st-hakata',
      to: 'st-dazaifu',
    },
    {
      emoji: '🗼',
      label: { en: 'Tenjin → Fukuoka Tower', zh: '天神 → 福岡塔' },
      from: 'st-tenjin',
      to: 'st-tojinmachi',
    },
  ];

  const swapStations = () => {
    setFromStationId(toStationId);
    setToStationId(fromStationId);
  };

  const filteredExits = (selectedStation?.exits ?? []).filter((ex) => {
    if (practicalFilters.elevator && !ex.hasElevator) return false;
    if (practicalFilters.luggage && !ex.luggageFriendly) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Compact Header + 3 Clean Sub-Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-orange-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Train className="h-3.5 w-3.5" />
            MODULE B · FUKUOKA TRANSIT
          </span>
          <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('Subway, Rail & Route Guide', '福岡地鐵・鐵路乘車指南', lang)}
          </h2>
        </div>

        {/* Clean Segmented Sub-Tab Switcher (Eliminates vertical clutter!) */}
        <div
          className="grid grid-cols-3 w-full sm:w-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-xs"
          role="tablist"
        >
          {(
            [
              ['route', Compass, t('Route Finder', '怎麼搭車', lang)],
              ['map', MapIcon, t('Map & Stations', '路線圖／車站', lang)],
              ['passes', CreditCard, t('Tap & Passes', '刷卡／票券', lang)],
            ] as const
          ).map(([id, Icon, label]) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-orange-400' : 'text-slate-400'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-TAB 1: ROUTE FINDER (Mobile-First Vertical Transit Signage)   */}
      {/* ================================================================= */}
      {subTab === 'route' && (
        <div className="space-y-5">
          {/* Quick Trip Route Chips */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                {t('One-Tap Common Routes', '常用路線一鍵查詢', lang)}
              </p>
              <div className="flex flex-wrap gap-2">
                {quickRoutePresets.map((preset, idx) => {
                  const isCurrent =
                    fromStationId === preset.from && toStationId === preset.to;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setFromStationId(preset.from);
                        setToStationId(preset.to);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                        isCurrent
                          ? 'border-orange-600 bg-orange-600 text-white shadow-xs'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-orange-400 hover:bg-orange-50'
                      }`}
                    >
                      <span>{preset.emoji}</span>
                      <span>{getLocalized(preset.label, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Start / Swap / Destination Picker */}
            <div className="grid sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  {t('From (Departure Station)', '起點車站', lang)}
                </label>
                <select
                  value={fromStationId}
                  onChange={(e) => setFromStationId(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                >
                  {dataset.stations.map((st) => (
                    <option key={st.id} value={st.id}>
                      [{st.codes[0]}] {st.name.zh} · {st.name.en} ({st.name.ja})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={swapStations}
                className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition"
                title={t('Swap start and destination', '起訖站互換', lang)}
              >
                <ArrowUpDown className="h-4 w-4" />
              </button>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  {t('To (Destination Station)', '終點車站', lang)}
                </label>
                <select
                  value={toStationId}
                  onChange={(e) => setToStationId(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                >
                  {dataset.stations.map((st) => (
                    <option key={st.id} value={st.id}>
                      [{st.codes[0]}] {st.name.zh} · {st.name.en} ({st.name.ja})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Toggleable Practical Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-500">
                {t('Show hints:', '實用提醒：', lang)}
              </span>
              {(
                [
                  ['elevator', Accessibility, t('Elevator / Stroller', '電梯／推車', lang)],
                  ['lockers', Lock, t('Coin Lockers', '置物櫃', lang)],
                  ['luggage', Briefcase, t('Luggage Friendly', '大行李友善', lang)],
                ] as const
              ).map(([key, Icon, label]) => (
                <button
                  key={key}
                  onClick={() =>
                    setPracticalFilters((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border transition ${
                    practicalFilters[key]
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Vertical Step-by-Step Signage Card */}
          {activeRoute && (
            <div className="rounded-2xl border-2 border-slate-900 bg-white shadow-sm overflow-hidden">
              {/* Summary Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-5 py-4 text-white">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                    {activeRoute.isSameStation
                      ? t('Walkable Same Station Area', '同站周邊步行可達', lang)
                      : activeRoute.legs.length <= 1
                        ? t('Direct Ride — No Transfers', '直達免轉乘', lang)
                        : t('1 Easy Transfer', '轉乘 1 次', lang)}
                  </p>
                  <h3 className="text-lg sm:text-xl font-black mt-0.5">
                    {getLocalized(activeRoute.fromStation.name, lang)} →{' '}
                    {getLocalized(activeRoute.toStation.name, lang)}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <div className="rounded-xl bg-white/10 px-3.5 py-2 text-center">
                    <p className="text-[10px] uppercase text-slate-300">
                      {t('Total', '預估總時間', lang)}
                    </p>
                    <p className="text-lg font-black text-amber-400 signage-pill">
                      ~{activeRoute.totalMinutes} min
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      onShowJapaneseCard({
                        title: activeRoute.toStation.name,
                        jaName: activeRoute.toStation.name.ja || activeRoute.toStation.name.en,
                        stationNote: `${activeRoute.toStation.codes.join('/')} · ${
                          activeRoute.recommendedExit || ''
                        }`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-orange-500"
                  >
                    <CarTaxiFront className="h-4 w-4" />
                    {t('JP Card', '日文站名卡', lang)}
                  </button>
                </div>
              </div>

              {/* Vertical Rail Timeline */}
              <div className="p-5 space-y-4">
                {activeRoute.isSameStation ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-bold text-emerald-900">
                    ✓{' '}
                    {t(
                      'Start and destination are at the same station hub — simply walk!',
                      '起訖點為同一車站生活圈，直接步行即可抵達！',
                      lang
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeRoute.legs.map((leg, i) => (
                      <div key={i} className="space-y-3">
                        {/* Transfer divider between leg 1 and leg 2 */}
                        {i > 0 && (
                          <div className="ml-4 flex items-center gap-2 rounded-xl border border-dashed border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900">
                            <span>🔄</span>
                            <span>
                              {t(
                                `Transfer at ${leg.fromStation.name.en} (Follow ${leg.line.name.en} signs, ~5 min walk)`,
                                `於「${leg.fromStation.name.zh}」轉乘（跟隨 ${leg.line.name.zh} 指標，步行約 5 分鐘）`,
                                lang
                              )}
                            </span>
                          </div>
                        )}

                        <div className="flex gap-4">
                          {/* Colored Vertical Transit Rail */}
                          <div className="flex flex-col items-center pt-1">
                            <span
                              className="flex h-6 w-6 items-center justify-center rounded-full border-4 bg-white text-[10px] font-black"
                              style={{ borderColor: leg.line.color }}
                            />
                            <div
                              className="w-2 flex-1 rounded-full my-1 min-h-[68px]"
                              style={{ backgroundColor: leg.line.color }}
                            />
                            <span
                              className="flex h-6 w-6 items-center justify-center rounded-full text-white text-[10px] font-black"
                              style={{ backgroundColor: leg.line.color }}
                            >
                              ✓
                            </span>
                          </div>

                          {/* Leg Content */}
                          <div className="flex-1 space-y-2 pb-1">
                            {/* Boarding Station */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-extrabold rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 mr-1.5">
                                  {leg.fromStation.codes[0]}
                                </span>
                                <span className="text-sm sm:text-base font-extrabold text-slate-900">
                                  {getLocalized(leg.fromStation.name, lang)}
                                </span>
                                <span className="ml-1.5 text-xs text-slate-500">
                                  {leg.fromStation.name.ja}
                                </span>
                              </div>
                              <span className="text-xs font-bold text-slate-500">
                                {t('Board', '上車', lang)}
                              </span>
                            </div>

                            {/* Line Signboard Box */}
                            <div
                              className="rounded-xl border-l-4 bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2"
                              style={{ borderLeftColor: leg.line.color }}
                            >
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className="rounded-md px-2 py-0.5 text-xs font-extrabold text-white"
                                    style={{ backgroundColor: leg.line.color }}
                                  >
                                    {leg.line.code} · {getLocalized(leg.line.name, lang)}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-slate-700 mt-1">
                                  ➔ {getLocalized(leg.directionTerminus, lang)}
                                  {leg.directionTerminus.ja && (
                                    <span className="ml-1.5 text-slate-500 font-medium">
                                      ({leg.directionTerminus.ja})
                                    </span>
                                  )}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-black text-slate-900">
                                  {leg.stopCount} {t('stops', '站', lang)}
                                </p>
                                <p className="text-xs font-bold text-orange-700">
                                  ~{leg.estimatedMinutes} min
                                </p>
                              </div>
                            </div>

                            {/* Arrival Station */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-extrabold rounded bg-slate-900 px-1.5 py-0.5 text-white mr-1.5">
                                  {leg.toStation.codes[0]}
                                </span>
                                <span className="text-sm sm:text-base font-extrabold text-slate-900">
                                  {getLocalized(leg.toStation.name, lang)}
                                </span>
                                <span className="ml-1.5 text-xs text-slate-500">
                                  {leg.toStation.name.ja}
                                </span>
                              </div>
                              <span className="text-xs font-bold text-emerald-700">
                                {t('Get Off', '下車', lang)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Exit, Fare & Practical Hints Footer */}
                <div className="grid sm:grid-cols-2 gap-3 border-t border-slate-200 pt-4 text-xs">
                  <div className="rounded-xl bg-orange-50 border border-orange-200 p-3 space-y-1">
                    <p className="font-extrabold text-orange-900">
                      🚪 {t('Recommended Exit & Walk', '推薦出口與步行', lang)}
                    </p>
                    <p className="font-bold text-slate-900">
                      {activeRoute.recommendedExit || 'Main Exit'} · ~{activeRoute.walkMinutes}{' '}
                      min
                    </p>
                    {(practicalFilters.elevator ||
                      practicalFilters.lockers ||
                      practicalFilters.luggage) && (
                      <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
                        {practicalFilters.elevator && (
                          <span className="rounded bg-white px-2 py-0.5 text-emerald-800 border border-emerald-200">
                            {activeRoute.toStation.hasElevator ? '✓ Elevator' : '⚠ Limited Elevator'}
                          </span>
                        )}
                        {practicalFilters.lockers && (
                          <span className="rounded bg-white px-2 py-0.5 text-blue-800 border border-blue-200">
                            {activeRoute.toStation.hasCoinLockers ? '✓ Lockers' : '⚠ Few Lockers'}
                          </span>
                        )}
                        {practicalFilters.luggage && (
                          <span className="rounded bg-white px-2 py-0.5 text-orange-800 border border-orange-200">
                            {activeRoute.toStation.luggageFriendly ? '✓ Luggage OK' : '⚠ Stairs'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                    <p className="font-extrabold text-slate-900">
                      💳 {t('Payment & Fare Tip', '車資與付款建議', lang)}
                    </p>
                    <p className="text-slate-700 font-semibold">
                      {getLocalized(activeRoute.estimatedFareNote, lang)}
                    </p>
                    {activeRoute.toStation.transferNotes && (
                      <p className="text-[11px] text-blue-800 pt-0.5">
                        💡 {getLocalized(activeRoute.toStation.transferNotes, lang)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Teaser Card to jump to Map or Passes */}
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              onClick={() => setSubTab('map')}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-slate-900 transition flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  🗺️ {t('Explore Interactive Subway Map & Exits', '開啟互動路線圖與各站出口清單', lang)}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t('Inspect station lockers, elevators & nearby hotels/spots', '查看所有車站置物櫃、電梯與周邊飯店景點', lang)}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
            </button>
            <button
              onClick={() => setSubTab('passes')}
              className="rounded-2xl border border-orange-200 bg-orange-50/50 p-4 text-left hover:border-orange-500 transition flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-extrabold text-orange-950">
                  💳 {t('Subway ¥640 Credit Card Cap vs. IC & Passes', '地鐵刷信用卡 ¥640 上限 vs. IC 卡與周遊券攻略', lang)}
                </p>
                <p className="text-xs text-orange-800 mt-0.5">
                  {t('Save money without buying paper day passes', '免買實體一日券的最省錢刷卡教學', lang)}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-orange-500 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: INTERACTIVE MAP & CLEAN STATION INSPECTOR              */}
      {/* ================================================================= */}
      {subTab === 'map' && (
        <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
          <div className="min-w-0">
            <FukuokaTransitMap
              lines={dataset.transitLines}
              stations={dataset.stations}
              selectedLineId={selectedLineId}
              selectedStationId={selectedStationId}
              activeHotelStationId={activeHotel?.nearestStationId}
              onSelectLine={setSelectedLineId}
              onSelectStation={setSelectedStationId}
              lang={lang}
            />
          </div>

          {/* Clean Actionable Station Inspector */}
          {selectedStation && (
            <aside className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm space-y-4 self-start min-w-0">
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {selectedStation.codes.map((code) => {
                      const matchedLine = dataset.transitLines.find((l) =>
                        selectedStation.lineIds.includes(l.id)
                      );
                      return (
                        <span
                          key={code}
                          className="rounded px-2 py-0.5 font-mono text-xs font-extrabold text-white"
                          style={{ backgroundColor: matchedLine?.color ?? '#0f172a' }}
                        >
                          {code}
                        </span>
                      );
                    })}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {getLocalized(selectedStation.name, lang)}
                  </h3>
                  <p className="text-sm font-bold text-slate-500">{selectedStation.name.ja}</p>
                </div>

                <button
                  onClick={() =>
                    onShowJapaneseCard({
                      title: selectedStation.name,
                      jaName: selectedStation.name.ja || selectedStation.name.en,
                      stationNote: `Station Codes: ${selectedStation.codes.join(' / ')}`,
                    })
                  }
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-orange-600 transition"
                >
                  <CarTaxiFront className="h-3.5 w-3.5" />
                  JP
                </button>
              </div>

              {/* 1-Tap Route Actions directly from Station Card! */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setFromStationId(selectedStation.id);
                    setSubTab('route');
                  }}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-900 hover:bg-slate-900 hover:text-white transition"
                >
                  {t('Set as Start →', '設為起點查詢 →', lang)}
                </button>
                <button
                  onClick={() => {
                    setToStationId(selectedStation.id);
                    setSubTab('route');
                  }}
                  className="rounded-xl bg-orange-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-orange-500 transition"
                >
                  {t('Go Here →', '導航到這站 →', lang)}
                </button>
              </div>

              {/* Travel Time & Fare Estimates */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                  <p className="text-[10px] font-bold uppercase text-slate-500">To FUK</p>
                  <p className="text-sm font-extrabold text-slate-900">
                    {selectedStation.travelEstimates.toFUKMinutes ?? '—'}m
                  </p>
                  <p className="text-[11px] font-mono text-slate-600">
                    ¥{selectedStation.travelEstimates.toFUKFareYen ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                  <p className="text-[10px] font-bold uppercase text-slate-500">To Hakata</p>
                  <p className="text-sm font-extrabold text-slate-900">
                    {selectedStation.travelEstimates.toHakataMinutes ?? '—'}m
                  </p>
                  <p className="text-[11px] font-mono text-slate-600">
                    ¥{selectedStation.travelEstimates.toHakataFareYen ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                  <p className="text-[10px] font-bold uppercase text-slate-500">To Tenjin</p>
                  <p className="text-sm font-extrabold text-slate-900">
                    {selectedStation.travelEstimates.toTenjinMinutes ?? '—'}m
                  </p>
                  <p className="text-[11px] font-mono text-slate-600">
                    ¥{selectedStation.travelEstimates.toTenjinFareYen ?? '—'}
                  </p>
                </div>
              </div>

              {/* Facility Badges */}
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                    selectedStation.hasElevator
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Accessibility className="h-3.5 w-3.5" />
                  {selectedStation.hasElevator ? t('Elevator', '有電梯', lang) : t('Limited', '電梯少', lang)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                    selectedStation.hasCoinLockers
                      ? 'bg-blue-50 text-blue-800 border border-blue-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  {selectedStation.hasCoinLockers ? t('Lockers', '有置物櫃', lang) : t('No Lockers', '無置物櫃', lang)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                    selectedStation.luggageFriendly
                      ? 'bg-orange-50 text-orange-800 border border-orange-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  {selectedStation.luggageFriendly ? t('Luggage OK', '大行李友善', lang) : t('Stairs', '樓梯較多', lang)}
                </span>
              </div>

              {selectedStation.transferNotes && (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-950">
                  <BilingualText text={selectedStation.transferNotes} lang={lang} />
                </div>
              )}

              {/* Recommended Exits */}
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {t('Recommended Exits', '推薦出口資訊', lang)}
                </h4>
                {filteredExits.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">{ex.exitNumber}</span>
                      <div className="flex gap-1">
                        {ex.hasElevator && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            ELV
                          </span>
                        )}
                        {ex.luggageFriendly && (
                          <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-800">
                            LUGGAGE
                          </span>
                        )}
                      </div>
                    </div>
                    <BilingualText text={ex.landmark} lang={lang} className="text-slate-700" />
                    {ex.note && (
                      <p className="text-[11px] text-amber-800 bg-amber-50 rounded px-2 py-1">
                        {getLocalized(ex.note, lang)}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Nearby Hotels & Places */}
              {(nearbyHotels.length > 0 || nearbyPlaces.length > 0) && (
                <div className="border-t border-slate-200 pt-3 space-y-2">
                  {nearbyHotels.length > 0 && (
                    <div>
                      <p className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-orange-600" />
                        {t('Hotels Nearby', '周邊精選飯店', lang)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {nearbyHotels.map((h) => (
                          <span
                            key={h.id}
                            className="rounded-lg bg-orange-50 border border-orange-200 px-2 py-0.5 text-[11px] font-semibold text-orange-900"
                          >
                            {lang === 'en' ? h.name.en : h.name.zh} ({h.walkMinutes}m)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {nearbyPlaces.length > 0 && (
                    <div>
                      <p className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-blue-600" />
                        {t('Places Nearby', '周邊景點美食', lang)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {nearbyPlaces.map((p) => (
                          <span
                            key={p.id}
                            className="rounded-lg bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800"
                          >
                            {lang === 'en' ? p.name.en : p.name.zh}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </aside>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 3: SMART PAYMENT & PASS CHEAT SHEET                       */}
      {/* ================================================================= */}
      {subTab === 'passes' && (
        <div className="space-y-5">
          {/* Golden Rule Hero Card */}
          <div className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-3 py-1 text-xs font-extrabold">
                <Sparkles className="h-3.5 w-3.5" />
                {t('Fukuoka Golden Payment Rule', '福岡搭車 2 句口訣（照做最省錢！）', lang)}
              </span>
              <SampleBadge lang={lang} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/10 p-3.5 space-y-1 border border-orange-400/40">
                <p className="font-extrabold text-sm text-orange-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {t('1. Fukuoka Subway → Tap Credit Card (¥640 Cap)', '1. 搭福岡地下鐵 → 刷「感應信用卡」享 ¥640 上限', lang)}
                </p>
                <p className="text-slate-200 leading-relaxed">
                  {t(
                    'All 36 stations on Kuko/Hakozaki/Nanakuma auto-cap at ¥640/day (3am–3am). Just use the EXACT same card & device all day!',
                    '機場線／箱崎線／七隈線全 36 站，同一天全程用「同一張卡＋同一載具」進站，搭 3 趟以上自動封頂 ¥640，完全不用買地鐵一日券！',
                    lang
                  )}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3.5 space-y-1 border border-sky-400/40">
                <p className="font-extrabold text-sm text-sky-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {t('2. JR / Nishitetsu / Bus → Tap IC Card (Suica/ICOCA)', '2. 搭 JR／西鐵／公車 → 刷「Apple Pay IC 卡」', lang)}
                </p>
                <p className="text-slate-200 leading-relaxed">
                  {t(
                    'Use Suica / ICOCA / Hayakaken for Dazaifu (Nishitetsu), city buses, coin lockers & convenience stores. For Hita/Yufuin, compare rental car vs. JR Pass.',
                    '去太宰府搭西鐵、市區公車、車站置物櫃與超商用 Suica／ICOCA 最順手；去日田／由布院則視行程評估租車或 JR 九州周遊券。',
                    lang
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Payment & Pass Comparison Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {dataset.guides.paymentComparison.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 shadow-sm space-y-2.5 ${
                  idx === 0
                    ? 'border-2 border-orange-500 bg-orange-50/30'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <BilingualText
                    text={item.name}
                    lang={lang}
                    className="text-sm font-extrabold text-slate-900"
                  />
                  {idx === 0 && (
                    <span className="shrink-0 rounded-full bg-orange-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                      {t('TOP PICK', '最推薦', lang)}
                    </span>
                  )}
                </div>

                <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs font-bold text-orange-700">
                  {getLocalized(item.dailyCapOrCost, lang)}
                </div>

                <div className="space-y-1.5 text-xs text-slate-700">
                  <p>
                    <strong className="text-slate-900">{t('Best for:', '最適合：', lang)}</strong>{' '}
                    {getLocalized(item.bestFor, lang)}
                  </p>
                  <p>
                    <strong className="text-slate-900">{t('Coverage:', '適用範圍：', lang)}</strong>{' '}
                    {getLocalized(item.coverage, lang)}
                  </p>
                  <p className="text-emerald-800">
                    <strong>✓</strong> {getLocalized(item.pros, lang)}
                  </p>
                  <p className="text-amber-900 bg-amber-50 rounded-lg px-2.5 py-1.5">
                    <strong>⚠ {t('Note:', '注意：', lang)}</strong> {getLocalized(item.caveat, lang)}
                  </p>
                </div>

                {item.providerIds && item.providerIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.providerIds.map((pid) => {
                      const provider = dataset.providers.find((p) => p.id === pid);
                      if (!provider) return null;
                      const url = externalSourceService.buildSearchUrl(
                        dataset.providers,
                        pid,
                        item.name.en
                      );
                      return (
                        <a
                          key={pid}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 hover:border-orange-400 hover:text-orange-700"
                        >
                          {getLocalized(provider.name, lang)}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
