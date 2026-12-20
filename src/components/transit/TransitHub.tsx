import React, { useMemo, useState } from 'react';
import {
  Train,
  ArrowRight,
  CreditCard,
  Accessibility,
  Briefcase,
  Lock,
  ExternalLink,
  MapPin,
  Building2,
  Compass,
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
}

export const TransitHub: React.FC<TransitHubProps> = ({
  dataset,
  lang,
  onShowJapaneseCard,
}) => {
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [selectedStationId, setSelectedStationId] = useState<string>(
    activeHotel?.nearestStationId || 'st-hakata'
  );

  // Point-to-point route planner state
  const [fromStationId, setFromStationId] = useState<string>('st-fukuoka-airport');
  const [toStationId, setToStationId] = useState<string>(
    activeHotel?.nearestStationId || 'st-hakata'
  );
  const [practicalFilters, setPracticalFilters] = useState({
    elevator: false,
    lockers: false,
    luggage: false,
  });

  const selectedLine = dataset.transitLines.find((l) => l.id === selectedLineId) ?? null;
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
      label: { en: 'FUK Airport → Trip Hotel', zh: '福岡機場 → 本趟主飯店' },
      from: 'st-fukuoka-airport',
      to: activeHotel?.nearestStationId || 'st-hakata',
    },
    {
      label: { en: 'Hakata → Canal City (Nanakuma)', zh: '博多 → 運河城／櫛田神社（七隈線）' },
      from: 'st-hakata',
      to: 'st-kushida-shrine',
    },
    {
      label: { en: 'Hakata → Dazaifu Shrine', zh: '博多 → 太宰府天滿宮' },
      from: 'st-hakata',
      to: 'st-dazaifu',
    },
    {
      label: { en: 'Tenjin → Fukuoka Tower', zh: '天神 → 福岡塔（唐人町）' },
      from: 'st-tenjin',
      to: 'st-tojinmachi',
    },
  ];

  const filteredExits = (selectedStation?.exits ?? []).filter((ex) => {
    if (practicalFilters.elevator && !ex.hasElevator) return false;
    if (practicalFilters.luggage && !ex.luggageFriendly) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-orange-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Train className="h-3.5 w-3.5" />
            MODULE B · KUKO · HAKOZAKI · NANAKUMA · JR · NISHITETSU
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('Interactive Subway, Rail Map & Transit Guide', '互動福岡地鐵／鐵路地圖與乘車攻略', lang)}
          </h2>
        </div>
        <SampleBadge lang={lang} />
      </div>

      {/* Interactive SVG Map + Line/Station Inspector */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4 min-w-0">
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

          {/* Selected Line Ordered Stops Bar */}
          {selectedLine && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-md px-2 py-0.5 text-xs font-extrabold text-white"
                    style={{ backgroundColor: selectedLine.color }}
                  >
                    {selectedLine.code}
                  </span>
                  <BilingualText
                    text={selectedLine.name}
                    lang={lang}
                    showJa
                    className="font-extrabold text-slate-900 text-sm"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {getLocalized(selectedLine.typicalFrequency, lang)}
                </span>
              </div>
              <BilingualText
                text={selectedLine.description}
                lang={lang}
                className="text-xs text-slate-600 mb-3"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedLine.stationIds.map((stId, idx) => {
                  const st = dataset.stations.find((s) => s.id === stId);
                  if (!st) return null;
                  return (
                    <React.Fragment key={st.id}>
                      <button
                        onClick={() => setSelectedStationId(st.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                          selectedStationId === st.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span className="font-mono text-[10px] mr-1 opacity-75">
                          {st.codes[0]}
                        </span>
                        {lang === 'en' ? st.name.en.split(' (')[0] : st.name.zh}
                      </button>
                      {idx < selectedLine.stationIds.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Station Inspector Drawer */}
        {selectedStation && (
          <aside className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm space-y-4 self-start min-w-0">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  {selectedStation.codes.map((code) => {
                    const matchedLine = dataset.transitLines.find(
                      (l) => code.startsWith(l.code) || selectedStation.lineIds.includes(l.id)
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
                className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {t('JP Card', '日文站名卡', lang)}
              </button>
            </div>

            {/* Practical Facility Tags */}
            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                  selectedStation.hasElevator
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Accessibility className="h-3.5 w-3.5" />
                {selectedStation.hasElevator
                  ? t('Elevator Available', '有電梯', lang)
                  : t('Limited Elevator', '電梯有限', lang)}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                  selectedStation.hasCoinLockers
                    ? 'bg-blue-50 text-blue-800 border border-blue-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                {selectedStation.hasCoinLockers
                  ? t('Coin Lockers', '有投幣置物櫃', lang)
                  : t('No Major Lockers', '無大型置物櫃', lang)}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                  selectedStation.luggageFriendly
                    ? 'bg-orange-50 text-orange-800 border border-orange-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                {selectedStation.luggageFriendly
                  ? t('Luggage Friendly', '大行李友善', lang)
                  : t('Stairs Caution', '樓梯較多注意', lang)}
              </span>
            </div>

            {/* Travel Time & Fare Estimates */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                <p className="text-[10px] font-bold uppercase text-slate-500">To FUK</p>
                <p className="text-sm font-extrabold text-slate-900">
                  {selectedStation.travelEstimates.toFUKMinutes ?? '—'} min
                </p>
                <p className="text-[11px] font-mono text-slate-600">
                  ¥{selectedStation.travelEstimates.toFUKFareYen ?? '—'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                <p className="text-[10px] font-bold uppercase text-slate-500">To Hakata</p>
                <p className="text-sm font-extrabold text-slate-900">
                  {selectedStation.travelEstimates.toHakataMinutes ?? '—'} min
                </p>
                <p className="text-[11px] font-mono text-slate-600">
                  ¥{selectedStation.travelEstimates.toHakataFareYen ?? '—'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                <p className="text-[10px] font-bold uppercase text-slate-500">To Tenjin</p>
                <p className="text-sm font-extrabold text-slate-900">
                  {selectedStation.travelEstimates.toTenjinMinutes ?? '—'} min
                </p>
                <p className="text-[11px] font-mono text-slate-600">
                  ¥{selectedStation.travelEstimates.toTenjinFareYen ?? '—'}
                </p>
              </div>
            </div>

            {selectedStation.transferNotes && (
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-950">
                <BilingualText text={selectedStation.transferNotes} lang={lang} />
              </div>
            )}

            {/* Recommended Exits */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {t('Recommended Exits', '推薦出口資訊', lang)}
                </h4>
              </div>
              {filteredExits.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {t('No exits match active practical filters.', '目前無符合篩選條件的出口。', lang)}
                </p>
              ) : (
                filteredExits.map((ex, idx) => (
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
                ))
              )}
            </div>

            {/* Nearby Hotels & Places */}
            {(nearbyHotels.length > 0 || nearbyPlaces.length > 0) && (
              <div className="border-t border-slate-200 pt-3 space-y-2">
                {nearbyHotels.length > 0 && (
                  <div>
                    <p className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-orange-600" />
                      {t('Curated Hotels Nearby', '周邊精選飯店', lang)}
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
                      {t('Key Places Nearby', '周邊熱門景點與美食', lang)}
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

      {/* Step-by-Step Point-to-Point Route Card Builder */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="h-5 w-5 text-orange-600" />
              {t('Step-by-Step Point-to-Point Route Cards', '點對點乘車路線卡（含方向・站數・出口）', lang)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                'Pick any start & destination station or tap a common Fukuoka route preset.',
                '選擇起訖站或點擊下方福岡常用路線，立即生成看牌乘車步驟。',
                lang
              )}
            </p>
          </div>

          {/* Toggleable Practical Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['elevator', t('Elevator / Stroller', '電梯／推車', lang)],
                ['lockers', t('Coin Lockers', '置物櫃', lang)],
                ['luggage', t('Luggage Friendly', '大行李友善', lang)],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() =>
                  setPracticalFilters((prev) => ({ ...prev, [key]: !prev[key] }))
                }
                className={`rounded-full px-3 py-1 text-xs font-bold border transition ${
                  practicalFilters[key]
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap gap-2">
          {quickRoutePresets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setFromStationId(preset.from);
                setToStationId(preset.to);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-800 transition"
            >
              {getLocalized(preset.label, lang)}
            </button>
          ))}
        </div>

        {/* Station Selectors */}
        <div className="grid sm:grid-cols-[1fr_auto_1fr] items-end gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">
              {t('Start Station', '起點車站', lang)}
            </label>
            <select
              value={fromStationId}
              onChange={(e) => setFromStationId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
            >
              {dataset.stations.map((st) => (
                <option key={st.id} value={st.id}>
                  [{st.codes[0]}] {st.name.zh} / {st.name.en} ({st.name.ja})
                </option>
              ))}
            </select>
          </div>
          <div className="hidden sm:flex justify-center pb-2.5 text-slate-400">
            <ArrowRight className="h-5 w-5" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">
              {t('Destination Station', '終點車站', lang)}
            </label>
            <select
              value={toStationId}
              onChange={(e) => setToStationId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-orange-500 focus:outline-none"
            >
              {dataset.stations.map((st) => (
                <option key={st.id} value={st.id}>
                  [{st.codes[0]}] {st.name.zh} / {st.name.en} ({st.name.ja})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Step-by-Step Route Card */}
        {activeRoute && (
          <div className="rounded-2xl border-2 border-slate-900 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                {getLocalized(activeRoute.fromStation.name, lang)} →{' '}
                {getLocalized(activeRoute.toStation.name, lang)}
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                  ~{activeRoute.totalMinutes} min
                </span>
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">
                  {activeRoute.legs.length <= 1
                    ? t('Direct', '直達免轉乘', lang)
                    : t('1 Transfer', '轉乘 1 次', lang)}
                </span>
              </div>
            </div>

            {activeRoute.isSameStation ? (
              <p className="text-sm font-semibold text-emerald-800">
                {t(
                  'Same station hub! Walk directly via the recommended exit below.',
                  '起訖為同一車站生活圈，直接步行即可！',
                  lang
                )}
              </p>
            ) : (
              <div className="space-y-2.5">
                {activeRoute.legs.map((leg, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center gap-2.5 rounded-xl bg-white border border-slate-200 p-3 text-xs"
                  >
                    <span
                      className="rounded-lg px-2.5 py-1 font-extrabold text-white"
                      style={{ backgroundColor: leg.line.color }}
                    >
                      {leg.line.code} · {lang === 'en' ? leg.line.name.en : leg.line.name.zh}
                    </span>
                    <span className="font-bold text-slate-900">
                      {getLocalized(leg.fromStation.name, lang)} →{' '}
                      {getLocalized(leg.toStation.name, lang)}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {getLocalized(leg.directionTerminus, lang)}
                    </span>
                    <span className="ml-auto font-bold text-orange-700">
                      {leg.stopCount} {t('stops', '站', lang)} · ~{leg.estimatedMinutes} min
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  <strong>{t('Recommended Exit:', '推薦出口：', lang)}</strong>{' '}
                  {activeRoute.recommendedExit || 'Main Exit'}
                </span>
                <span>
                  <strong>{t('Est. Walk:', '步行約：', lang)}</strong> ~{activeRoute.walkMinutes}{' '}
                  min
                </span>
                {practicalFilters.lockers && (
                  <span className="font-bold text-blue-700">
                    {activeRoute.toStation.hasCoinLockers
                      ? t('✓ Lockers at destination', '✓ 終點站有置物櫃', lang)
                      : t('⚠ Limited lockers at destination', '⚠ 終點站置物櫃較少', lang)}
                  </span>
                )}
              </div>
              <span className="font-semibold text-slate-600">
                {getLocalized(activeRoute.estimatedFareNote, lang)}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Smart Payment & Pass Guide */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-orange-600" />
            {t('Smart Payment & Pass Comparison (Contactless ¥640 Cap vs. IC vs. Passes)', '聰明搭車付款比較（信用卡每日 ¥640 上限 vs. IC 卡 vs. 周遊券）', lang)}
          </h3>
          <SampleBadge lang={lang} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {dataset.guides.paymentComparison.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 shadow-sm space-y-2.5 ${
                idx === 0
                  ? 'border-2 border-orange-500 bg-orange-50/40'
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
      </section>
    </div>
  );
};
