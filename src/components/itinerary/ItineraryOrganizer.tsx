import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Sparkles,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Trash2,
  AlertTriangle,
  Train,
  Building2,
  Plane,
  CloudRain,
  Utensils,
  Compass,
  Undo2,
  GripVertical,
  Plus,
  Check,
  X,
} from 'lucide-react';
import type {
  AppDataset,
  ItineraryDay,
  ItineraryItem,
  LanguageMode,
  RouteOptimizationDiff,
  TimeSlot,
} from '../../types';
import { DAY_NAMES, getLocalized, NEIGHBORHOOD_LABELS, t } from '../../logic/i18n';
import {
  findPointToPointRoute,
  optimizeDayRoute,
  resolveItemStationId,
} from '../../logic/routeOptimizer';
import { analyzeDayDiagnostics, getContextualSuggestions } from '../../logic/diagnostics';
import { BilingualText } from '../common/BilingualText';

interface ItineraryOrganizerProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onUpdateDayItems: (dayId: string, newItems: ItineraryItem[]) => void;
  onMoveItemToDay: (fromDayId: string, itemId: string, toDayId: string) => void;
  onAddPlaceToDay: (placeId: string, dayId: string, slot?: TimeSlot) => void;
  onAddExternalToDay: (externalId: string, dayId: string) => void;
}

const SLOT_LABELS: Record<TimeSlot, { en: string; zh: string; badge: string }> = {
  morning: { en: 'Morning', zh: '上午', badge: 'bg-amber-100 text-amber-900' },
  afternoon: { en: 'Afternoon', zh: '下午', badge: 'bg-sky-100 text-sky-900' },
  evening: { en: 'Evening', zh: '晚間', badge: 'bg-indigo-100 text-indigo-900' },
};

export const ItineraryOrganizer: React.FC<ItineraryOrganizerProps> = ({
  dataset,
  lang,
  onUpdateDayItems,
  onMoveItemToDay,
  onAddPlaceToDay,
  onAddExternalToDay,
}) => {
  const [selectedDayId, setSelectedDayId] = useState<string>(
    dataset.itinerary.days[0]?.id || 'day-1'
  );
  const [dragState, setDragState] = useState<{ dayId: string; itemId: string } | null>(null);
  const [diffPreview, setDiffPreview] = useState<RouteOptimizationDiff | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    dayId: string;
    items: ItineraryItem[];
  } | null>(null);
  const [suggestionTab, setSuggestionTab] = useState<'food' | 'spots' | 'rainy' | 'external'>(
    'food'
  );

  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  const selectedDay: ItineraryDay =
    dataset.itinerary.days.find((d) => d.id === selectedDayId) ?? dataset.itinerary.days[0];

  const diagnostics = useMemo(
    () => analyzeDayDiagnostics(selectedDay, dataset, activeHotel),
    [selectedDay, dataset, activeHotel]
  );

  const suggestions = useMemo(
    () => getContextualSuggestions(selectedDay, dataset, activeHotel),
    [selectedDay, dataset, activeHotel]
  );

  const getItemLabel = (item: ItineraryItem): { title: string; subtitle: string; ja?: string } => {
    if (item.kind === 'place' && item.placeId) {
      const p = dataset.places.find((x) => x.id === item.placeId);
      if (p) {
        return {
          title: getLocalized(p.name, lang),
          subtitle: `${getLocalized(NEIGHBORHOOD_LABELS[p.neighborhood], lang)} · ${getLocalized(
            p.openingHours.text,
            lang
          )}`,
          ja: p.name.ja,
        };
      }
      return { title: `Missing Place (${item.placeId})`, subtitle: 'Fallback reference' };
    }
    if (item.kind === 'flight' && item.flightId) {
      const f = dataset.flights.find((x) => x.id === item.flightId);
      if (f) {
        return {
          title: `Flight ${f.flightNumber}: ${f.departureAirport.code} → ${f.arrivalAirport.code}`,
          subtitle: `${f.departureAirport.localTime} ${f.departureAirport.timezone} → ${f.arrivalAirport.localTime} ${f.arrivalAirport.timezone}`,
        };
      }
    }
    if (item.kind === 'hotel') {
      const h = dataset.hotelsData.hotels.find((x) => x.id === item.hotelId) ?? activeHotel;
      if (h) {
        return {
          title: `${t('Hotel Anchor:', '飯店據點：', lang)} ${getLocalized(h.name, lang)}`,
          subtitle: `Check-in ${h.checkInTime} / Check-out ${h.checkOutTime}`,
          ja: h.name.ja,
        };
      }
    }
    if (item.kind === 'external' && item.externalItemId) {
      const ext = dataset.externalItems.find((x) => x.id === item.externalItemId);
      if (ext) {
        return {
          title: getLocalized(ext.title, lang),
          subtitle: `${ext.source.providerId.toUpperCase()} · ${ext.status}`,
        };
      }
    }
    return {
      title: getLocalized(item.customTitle, lang) || 'Custom Activity',
      subtitle: item.notes ? getLocalized(item.notes, lang) : '',
    };
  };

  const moveItemIndex = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= selectedDay.items.length) return;
    const copy = [...selectedDay.items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onUpdateDayItems(selectedDay.id, copy);
  };

  const toggleLock = (itemId: string) => {
    onUpdateDayItems(
      selectedDay.id,
      selectedDay.items.map((it) => (it.id === itemId ? { ...it, locked: !it.locked } : it))
    );
  };

  const updateSlot = (itemId: string, slot: TimeSlot) => {
    onUpdateDayItems(
      selectedDay.id,
      selectedDay.items.map((it) => (it.id === itemId ? { ...it, slot } : it))
    );
  };

  const deleteItem = (itemId: string) => {
    onUpdateDayItems(
      selectedDay.id,
      selectedDay.items.filter((it) => it.id !== itemId)
    );
  };

  const handleDropOnItem = (targetItemId: string) => {
    if (!dragState) return;
    if (dragState.dayId === selectedDay.id) {
      const items = [...selectedDay.items];
      const fromIdx = items.findIndex((i) => i.id === dragState.itemId);
      const toIdx = items.findIndex((i) => i.id === targetItemId);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
      const [moved] = items.splice(fromIdx, 1);
      items.splice(toIdx, 0, moved);
      onUpdateDayItems(selectedDay.id, items);
    } else {
      onMoveItemToDay(dragState.dayId, dragState.itemId, selectedDay.id);
    }
    setDragState(null);
  };

  const triggerOptimize = () => {
    const diff = optimizeDayRoute(selectedDay, dataset, activeHotel);
    setDiffPreview(diff);
  };

  const acceptOptimization = () => {
    if (!diffPreview) return;
    setUndoSnapshot({ dayId: selectedDay.id, items: [...selectedDay.items] });
    onUpdateDayItems(diffPreview.dayId, diffPreview.afterOrder);
    setDiffPreview(null);
  };

  const undoOptimization = () => {
    if (!undoSnapshot) return;
    onUpdateDayItems(undoSnapshot.dayId, undoSnapshot.items);
    setUndoSnapshot(null);
  };

  const renderTransitConnector = (fromStationId: string | null, toStationId: string | null) => {
    if (!fromStationId || !toStationId) return null;
    const route = findPointToPointRoute(
      fromStationId,
      toStationId,
      dataset.transitLines,
      dataset.stations
    );
    if (!route) return null;

    return (
      <div className="my-1.5 ml-6 flex flex-wrap items-center gap-1.5 border-l-2 border-dashed border-slate-300 pl-4 py-1 text-[11px] text-slate-600">
        <Train className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        {route.isSameStation ? (
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-800">
            {t('Walk ~5 min (same station area)', '步行約 5 分鐘（同站區）', lang)}
          </span>
        ) : (
          <>
            {route.legs.map((leg, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold text-white"
                style={{ backgroundColor: leg.line.color }}
              >
                {leg.line.code} · {leg.stopCount}
                {t(' stops', '站', lang)} ({leg.estimatedMinutes}m)
              </span>
            ))}
            <span className="font-semibold text-slate-700">
              {route.fromStation.codes[0]} → {route.toStation.codes[0]} · ~{route.totalMinutes}m
            </span>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Calendar className="h-3.5 w-3.5" />
            MODULE E · SMART ITINERARY & OPTIMIZER
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {getLocalized(dataset.itinerary.tripTitle, lang)}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {undoSnapshot && undoSnapshot.dayId === selectedDay.id && (
            <button
              onClick={undoOptimization}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              <Undo2 className="h-4 w-4" />
              {t('Undo Optimize', '復原優化', lang)}
            </button>
          )}
          <button
            onClick={triggerOptimize}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-orange-500 transition"
          >
            <Sparkles className="h-4 w-4" />
            {t('Optimize Day Route', '一鍵優化當日路線', lang)}
          </button>
        </div>
      </div>

      {/* Day Tabs (also drop targets for cross-day drag-and-drop!) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {dataset.itinerary.days.map((day) => {
          const active = day.id === selectedDay.id;
          const dayWarns = analyzeDayDiagnostics(day, dataset, activeHotel).filter(
            (w) => w.severity !== 'info'
          ).length;
          return (
            <button
              key={day.id}
              onClick={() => setSelectedDayId(day.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragState && dragState.dayId !== day.id) {
                  onMoveItemToDay(dragState.dayId, dragState.itemId, day.id);
                  setDragState(null);
                  setSelectedDayId(day.id);
                }
              }}
              className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-orange-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Day {day.dayNumber} · {getLocalized(DAY_NAMES[day.dayOfWeek], lang)}
                </span>
                {dayWarns > 0 && (
                  <span className="rounded-full bg-amber-400 px-1.5 py-0.2 text-[10px] font-black text-slate-950">
                    {dayWarns}!
                  </span>
                )}
              </div>
              <p className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {day.date} · {day.items.length} {t('stops', '站', lang)}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split: Timeline Left + Diagnostics & Contextual Suggestions Right */}
      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        {/* Left: Day Timeline */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Day {selectedDay.dayNumber} — {getLocalized(selectedDay.title, lang)}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t(
                  'Drag cards to reorder (or drop onto another Day tab), or use Up/Down/Move buttons on mobile.',
                  '可拖曳卡片排序（或拖到其他天數頁籤跨日移動），手機也能使用上／下／改天按鈕。',
                  lang
                )}
              </p>
            </div>
          </div>

          {/* Start-of-day Hotel Anchor Banner */}
          {activeHotel && (
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs text-white">
              <Building2 className="h-4 w-4 text-orange-400 shrink-0" />
              <span>
                <strong>{t('Daily Anchor Hotel:', '每日出發／返回據點飯店：', lang)}</strong>{' '}
                {getLocalized(activeHotel.name, lang)} ({activeHotel.recommendedExit})
              </span>
            </div>
          )}

          {/* Items Timeline */}
          <div className="space-y-1">
            {selectedDay.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                {t(
                  'No stops scheduled yet. Add suggestions from the right panel or Places Directory!',
                  '這一天尚未安排行程，可從右側推薦或景點總覽一鍵加入！',
                  lang
                )}
              </div>
            ) : (
              selectedDay.items.map((item, idx) => {
                const label = getItemLabel(item);
                const prevStationId =
                  idx === 0
                    ? activeHotel?.nearestStationId ?? null
                    : resolveItemStationId(selectedDay.items[idx - 1], dataset, activeHotel);
                const currStationId = resolveItemStationId(item, dataset, activeHotel);
                const slotMeta = SLOT_LABELS[item.slot];
                const hasWarning = diagnostics.some((w) => w.itemIds.includes(item.id));

                return (
                  <React.Fragment key={item.id}>
                    {idx > 0 || item.kind !== 'flight'
                      ? renderTransitConnector(prevStationId, currStationId)
                      : null}

                    <div
                      draggable
                      onDragStart={() => setDragState({ dayId: selectedDay.id, itemId: item.id })}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOnItem(item.id)}
                      className={`rounded-2xl border p-3.5 transition ${
                        hasWarning
                          ? 'border-amber-300 bg-amber-50/40'
                          : item.locked
                            ? 'border-slate-300 bg-slate-50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="mt-1 cursor-grab text-slate-400 hover:text-slate-700">
                          <GripVertical className="h-4 w-4" />
                        </div>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-extrabold text-white">
                              {idx + 1}
                            </span>
                            <select
                              value={item.slot}
                              onChange={(e) => updateSlot(item.id, e.target.value as TimeSlot)}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${slotMeta.badge}`}
                            >
                              <option value="morning">Morning / 上午</option>
                              <option value="afternoon">Afternoon / 下午</option>
                              <option value="evening">Evening / 晚間</option>
                            </select>
                            {item.startTime && (
                              <span className="font-mono text-xs font-bold text-slate-700">
                                {item.startTime}
                              </span>
                            )}
                            <span className="text-[11px] text-slate-500">
                              ({item.durationMin}m)
                            </span>
                            {item.kind === 'flight' && (
                              <Plane className="h-3.5 w-3.5 text-blue-600" />
                            )}
                            {item.kind === 'hotel' && (
                              <Building2 className="h-3.5 w-3.5 text-orange-600" />
                            )}
                            {item.locked && (
                              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                {t('Locked Anchor', '已鎖定錨點', lang)}
                              </span>
                            )}
                          </div>

                          <h4 className="text-sm font-extrabold text-slate-900">
                            {label.title}
                            {label.ja && (
                              <span className="ml-1.5 text-xs font-medium text-slate-500">
                                ({label.ja})
                              </span>
                            )}
                          </h4>
                          <p className="text-xs text-slate-600">{label.subtitle}</p>
                          {item.notes && (
                            <p className="text-[11px] text-slate-600 bg-white/80 rounded-lg px-2 py-1 border border-slate-200/70">
                              📝 {getLocalized(item.notes, lang)}
                            </p>
                          )}
                        </div>

                        {/* Mobile-friendly Controls */}
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => moveItemIndex(idx, -1)}
                              disabled={idx === 0}
                              className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => moveItemIndex(idx, 1)}
                              disabled={idx === selectedDay.items.length - 1}
                              className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => toggleLock(item.id)}
                              className={`rounded-lg border p-1 ${
                                item.locked
                                  ? 'border-slate-900 bg-slate-900 text-white'
                                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100'
                              }`}
                              title={item.locked ? 'Unlock anchor' : 'Lock anchor for route optimize'}
                            >
                              {item.locked ? (
                                <Lock className="h-3.5 w-3.5" />
                              ) : (
                                <Unlock className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="rounded-lg border border-slate-200 bg-white p-1 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                              title="Remove"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <select
                            value={selectedDay.id}
                            onChange={(e) =>
                              onMoveItemToDay(selectedDay.id, item.id, e.target.value)
                            }
                            className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-700"
                            aria-label="Move to day"
                          >
                            {dataset.itinerary.days.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.id === selectedDay.id
                                  ? `Day ${d.dayNumber}`
                                  : `→ Day ${d.dayNumber}`}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Smart Warnings + Contextual Suggestions */}
        <div className="space-y-5">
          {/* Smart Conflict Diagnostics */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              {t('Smart Route & Schedule Diagnostics', '智慧行程診斷與衝突警示', lang)} (
              {diagnostics.length})
            </h3>
            {diagnostics.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                ✓{' '}
                {t(
                  'Clean schedule! No closed-day, zigzag, or tight-transfer issues detected on this day.',
                  '動線與時間很順暢！本日未偵測到公休衝突、折返或轉乘過緊問題。',
                  lang
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {diagnostics.map((w) => (
                  <div
                    key={w.id}
                    className={`rounded-xl border p-3 text-xs space-y-1 ${
                      w.severity === 'high'
                        ? 'border-rose-200 bg-rose-50 text-rose-950'
                        : w.severity === 'medium'
                          ? 'border-amber-200 bg-amber-50 text-amber-950'
                          : 'border-blue-200 bg-blue-50 text-blue-950'
                    }`}
                  >
                    <p className="font-extrabold">
                      <BilingualText text={w.message} lang={lang} />
                    </p>
                    <p className="text-[11px] opacity-90">
                      💡 {getLocalized(w.suggestion, lang)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Contextual Suggestions Panel */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {t('Contextual Suggestions for Day', '本日情境順遊推薦', lang)}{' '}
                {selectedDay.dayNumber}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t('Matched to focus area:', '依本日主力區域配對：', lang)}{' '}
                <strong className="text-orange-700">
                  {getLocalized(NEIGHBORHOOD_LABELS[suggestions.dominantNeighborhood], lang)}
                </strong>
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 text-[11px] font-bold">
              {(
                [
                  ['food', Utensils, t('Food', '美食', lang)],
                  ['spots', Compass, t('Spots', '景點', lang)],
                  ['rainy', CloudRain, t('Rainy', '雨備', lang)],
                  ['external', Sparkles, t('Tours', '票券', lang)],
                ] as const
              ).map(([key, Icon, label]) => (
                <button
                  key={key}
                  onClick={() => setSuggestionTab(key)}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                    suggestionTab === key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {suggestionTab === 'external'
                ? suggestions.externalIdeas.map((ext) => (
                    <div
                      key={ext.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-orange-700">
                          {ext.source.providerId}
                        </span>
                        <p className="font-bold text-slate-900">{getLocalized(ext.title, lang)}</p>
                        {ext.pricePlaceholder && (
                          <p className="text-[11px] text-slate-500">
                            {getLocalized(ext.pricePlaceholder, lang)}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => onAddExternalToDay(ext.id, selectedDay.id)}
                        className="shrink-0 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-orange-600"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                : (suggestionTab === 'food'
                    ? suggestions.nearbyFoodAndCoffee
                    : suggestionTab === 'spots'
                      ? suggestions.nearbySpotsAndShopping
                      : suggestions.rainyDaySwaps
                  ).map((place) => (
                    <div
                      key={place.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {getLocalized(place.name, lang)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {getLocalized(NEIGHBORHOOD_LABELS[place.neighborhood], lang)} ·{' '}
                          {place.estimatedDurationMin}m · {place.priceTier}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          onAddPlaceToDay(
                            place.id,
                            selectedDay.id,
                            place.openingHours.open >= '17:00' ? 'evening' : 'afternoon'
                          )
                        }
                        className="shrink-0 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-orange-600"
                        title="Add to this day"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
            </div>
          </section>
        </div>
      </div>

      {/* Before vs. After Optimization Diff Modal */}
      {diffPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setDiffPreview(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-orange-600" />
                  {t('Route Optimization — Before vs. After Preview', '路線優化前後差異預覽', lang)}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'Locked anchors (flights, hotel check-in, timed reservations) remain untouched.',
                    '已鎖定的錨點（航班、飯店入住、預約餐廳）位置完全保留不動。',
                    lang
                  )}
                </p>
              </div>
              <button
                onClick={() => setDiffPreview(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Savings summary */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-100 p-3">
                <p className="text-[11px] font-bold text-slate-500">{t('Before', '優化前距離', lang)}</p>
                <p className="text-lg font-black text-slate-800">{diffPreview.distanceBeforeKm} km</p>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                <p className="text-[11px] font-bold text-emerald-700">{t('After', '優化後距離', lang)}</p>
                <p className="text-lg font-black text-emerald-800">{diffPreview.distanceAfterKm} km</p>
              </div>
              <div className="rounded-xl bg-orange-50 border border-orange-200 p-3">
                <p className="text-[11px] font-bold text-orange-700">{t('Saved', '省下折返', lang)}</p>
                <p className="text-lg font-black text-orange-700">
                  {diffPreview.savedKm} km{' '}
                  {diffPreview.estimatedHopsSaved > 0 && (
                    <span className="text-xs font-bold">
                      (~{diffPreview.estimatedHopsSaved} hops)
                    </span>
                  )}
                </p>
              </div>
            </div>

            {!diffPreview.changed ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-semibold text-emerald-900">
                ✓{' '}
                {t(
                  'This day is already in optimal geographic order!',
                  '本日路線已經是目前最順路的地理排序囉！',
                  lang
                )}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <p className="font-extrabold text-slate-600 uppercase">
                    {t('Current Order', '目前順序', lang)}
                  </p>
                  <ol className="space-y-1.5">
                    {diffPreview.beforeOrder.map((it, i) => (
                      <li key={it.id} className="rounded-lg bg-white p-2 border border-slate-200">
                        <span className="font-bold text-slate-400 mr-1.5">#{i + 1}</span>
                        <span className="font-bold text-slate-800">{getItemLabel(it).title}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50/40 p-3 space-y-2">
                  <p className="font-extrabold text-emerald-800 uppercase">
                    {t('Optimized Order', '建議順路順序', lang)}
                  </p>
                  <ol className="space-y-1.5">
                    {diffPreview.afterOrder.map((it, i) => (
                      <li
                        key={it.id}
                        className="rounded-lg bg-white p-2 border border-emerald-200 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-emerald-600 mr-1.5">#{i + 1}</span>
                          <span className="font-bold text-slate-900">{getItemLabel(it).title}</span>
                        </div>
                        {it.locked && <Lock className="h-3 w-3 text-slate-400" />}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDiffPreview(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                {t('Cancel', '取消', lang)}
              </button>
              {diffPreview.changed && (
                <button
                  onClick={acceptOptimization}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
                >
                  <Check className="h-4 w-4" />
                  {t('Accept Optimized Route', '套用優化路線', lang)}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
