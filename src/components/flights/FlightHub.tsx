import React, { useState } from 'react';
import {
  Plane,
  PlaneTakeoff,
  PlaneLanding,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Bus,
  Train,
  ShieldAlert,
  Sparkles,
  Edit3,
  Check,
  Building2,
  Briefcase,
  CarTaxiFront,
  AlertTriangle,
  Users,
  Coffee,
  Clock,
  ExternalLink,
} from 'lucide-react';
import type { AppDataset, FlightLeg, LanguageMode } from '../../types';
import { BilingualText } from '../common/BilingualText';
import { SampleBadge } from '../common/SampleBadge';
import { getLocalized, t } from '../../logic/i18n';
import type { JapaneseCardData } from '../common/JapaneseCardModal';

interface FlightHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onToggleChecklist: (stepId: string) => void;
  onUpdateFlightRef: (flightId: string, newRef: string) => void;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
}

export const FlightHub: React.FC<FlightHubProps> = ({
  dataset,
  lang,
  onToggleChecklist,
  onUpdateFlightRef,
  onShowJapaneseCard,
}) => {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [editingFlightId, setEditingFlightId] = useState<string | null>(null);
  const [draftRef, setDraftRef] = useState('');

  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );
  const hotelStation = dataset.stations.find((s) => s.id === activeHotel?.nearestStationId);

  const toggleExpand = (id: string) =>
    setExpandedSteps((prev) => ({ ...prev, [id]: !prev[id] }));

  const startEditRef = (f: FlightLeg) => {
    setEditingFlightId(f.id);
    setDraftRef(f.bookingReference);
  };

  const commitRef = (flightId: string) => {
    onUpdateFlightRef(flightId, draftRef.trim() || 'UNSET');
    setEditingFlightId(null);
  };

  const arrivalDoneCount = dataset.guides.arrivalSteps.filter(
    (s) => dataset.checklistState[s.id]
  ).length;
  const departureDoneCount = dataset.guides.departureSteps.filter(
    (s) => dataset.checklistState[s.id]
  ).length;

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Plane className="h-3.5 w-3.5 text-orange-400" />
            MODULE A · TPE / KHH ↔ FUK
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('Flights, Arrival & Departure Hub', '航班、福岡入境與離境退稅指南', lang)}
          </h2>
        </div>
        <SampleBadge lang={lang} />
      </div>

      {/* Flight Cards */}
      <div className="grid gap-4 lg:grid-cols-2">
        {dataset.flights.map((flight) => {
          const isOutbound = flight.direction === 'outbound';
          const isEditing = editingFlightId === flight.id;
          return (
            <div
              key={flight.id}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
            >
              {/* Top transit signage stripe */}
              <div
                className={`flex items-center justify-between px-4 py-2.5 text-white ${
                  isOutbound ? 'bg-slate-900' : 'bg-blue-900'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  {isOutbound ? (
                    <PlaneTakeoff className="h-4 w-4 text-orange-400" />
                  ) : (
                    <PlaneLanding className="h-4 w-4 text-sky-300" />
                  )}
                  <span>
                    {isOutbound
                      ? t('Outbound Flight (Taiwan → Fukuoka)', '去程航班（台灣 → 福岡）', lang)
                      : t('Return Flight (Fukuoka → Taiwan)', '回程航班（福岡 → 台灣）', lang)}
                  </span>
                </div>
                <span className="signage-pill rounded bg-white/15 px-2 py-0.5 text-xs font-extrabold tracking-wider">
                  {flight.flightNumber}
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div className="text-xs font-semibold text-slate-600">
                  <BilingualText text={flight.airline} lang={lang} showJa />
                </div>

                {/* Route display */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                      {flight.departureAirport.code}
                    </div>
                    <div className="text-lg font-extrabold text-orange-600 signage-pill">
                      {flight.departureAirport.localTime}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500">
                      {flight.departureAirport.date} · {flight.departureAirport.timezone}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {flight.departureAirport.terminal}
                    </div>
                  </div>

                  <div className="text-center px-2">
                    <div className="text-[11px] font-bold text-slate-500">
                      {Math.floor(flight.durationMinutes / 60)}h {flight.durationMinutes % 60}m
                    </div>
                    <div className="my-1 flex items-center gap-1 text-slate-400">
                      <span className="h-px w-6 bg-slate-300" />
                      <Plane className="h-3.5 w-3.5 text-slate-600" />
                      <span className="h-px w-6 bg-slate-300" />
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-emerald-700">
                      {t('Direct', '直飛', lang)}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                      {flight.arrivalAirport.code}
                    </div>
                    <div className="text-lg font-extrabold text-slate-900 signage-pill">
                      {flight.arrivalAirport.localTime}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500">
                      {flight.arrivalAirport.date} · {flight.arrivalAirport.timezone}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {flight.arrivalAirport.terminal}
                    </div>
                  </div>
                </div>

                {/* Baggage & Check-in */}
                <div className="space-y-2 text-xs text-slate-700">
                  <div className="flex items-start gap-2">
                    <Briefcase className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <BilingualText text={flight.baggageAllowance} lang={lang} />
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
                    <span className="font-bold text-slate-800 block mb-0.5">
                      {t('Check-In Window', '報到時間建議', lang)}
                    </span>
                    <BilingualText text={flight.checkInWindow} lang={lang} />
                  </div>
                </div>

                {/* Editable Booking Reference */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      {t('Booking Ref:', '訂位代號：', lang)}
                    </span>
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          value={draftRef}
                          onChange={(e) => setDraftRef(e.target.value)}
                          className="w-36 rounded-lg border border-slate-300 px-2 py-1 text-xs font-mono font-bold uppercase focus:border-orange-500 focus:outline-none"
                          placeholder="e.g. K9X2MP"
                        />
                        <button
                          onClick={() => commitRef(flight.id)}
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          title="Save"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEditRef(flight)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-900 hover:bg-orange-50 hover:text-orange-700 transition"
                      >
                        {flight.bookingReference}
                        <Edit3 className="h-3 w-3 text-slate-400" />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() =>
                      onShowJapaneseCard({
                        title: flight.arrivalAirport.name,
                        jaName: isOutbound
                          ? '福岡空港 国際線ターミナル'
                          : '福岡空港 国際線 出発ロビー',
                        jaAddress: '〒812-0851 福岡県福岡市博多区青木739',
                        stationNote: `Flight ${flight.flightNumber} · ${flight.departureAirport.code} → ${flight.arrivalAirport.code}`,
                      })
                    }
                    className="text-xs font-bold text-slate-700 underline decoration-slate-300 hover:text-orange-600"
                  >
                    {t('JP Airport Card', '機場日文卡', lang)}
                  </button>
                </div>

                {flight.alternativeCarriersNote && (
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {getLocalized(flight.alternativeCarriersNote, lang)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Group Coordination: Same-In Meeting Point (Tully's 1F) & Same-Out Shared Departure Timeline */}
      {dataset.guides.groupCoordination && (
        <section className="rounded-2xl border-2 border-slate-900 bg-white shadow-sm overflow-hidden">
          <div className="bg-slate-900 px-5 py-3.5 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-400" />
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  {t('3-TRAVELER SYNC · SAME-IN / SAME-OUT PLAN', '三人同進同出 · 機場會合與充裕出發計畫', lang)}
                </p>
                <h3 className="text-sm sm:text-base font-black">
                  {t(
                    '1/28 FUK 1F Meetup Spot & 2/3 Stress-Free Shared Departure',
                    '1/28 國際線 1F 會合點（Tully’s Coffee）＆ 2/3 16:15 三人同出時間軸',
                    lang
                  )}
                </h3>
              </div>
            </div>
            <button
              onClick={() =>
                onShowJapaneseCard({
                  title: dataset.guides.groupCoordination!.meetingSpotName,
                  jaName:
                    dataset.guides.groupCoordination!.meetingSpotName.ja ||
                    'タリーズコーヒー 福岡空港国際線ターミナル店',
                  jaAddress: '福岡空港 国際線旅客ターミナルビル 1階 到着ロビー',
                  stationNote: 'Right outside the single 1F Arrivals Exit!',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-orange-500 transition"
            >
              <Coffee className="h-3.5 w-3.5" />
              {t('Meeting Spot JP Card', '會合點日文卡', lang)}
            </button>
          </div>

          <div className="grid gap-5 p-5 lg:grid-cols-2">
            {/* 1/28 Arrival Meetup */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900">
                🛬 {getLocalized(dataset.guides.groupCoordination.arrivalTitle, lang)}
              </h4>

              <div className="rounded-xl border-2 border-amber-300 bg-amber-50/70 p-3.5 text-xs space-y-1.5">
                <p className="font-extrabold text-amber-950 flex items-center gap-1.5">
                  <Coffee className="h-4 w-4 text-orange-600 shrink-0" />
                  <span>{getLocalized(dataset.guides.groupCoordination.meetingSpotName, lang)}</span>
                </p>
                <p className="font-semibold text-slate-800">
                  📍 {getLocalized(dataset.guides.groupCoordination.meetingSpotLocation, lang)}
                </p>
                <p className="text-slate-700 leading-relaxed">
                  {getLocalized(dataset.guides.groupCoordination.meetingSpotHoursNote, lang)}
                </p>
                <p className="text-[11px] font-semibold text-slate-600">
                  🔄 {getLocalized(dataset.guides.groupCoordination.backupSpot, lang)}
                </p>
              </div>

              <div className="space-y-2">
                {dataset.guides.groupCoordination.arrivalTimeline.map((slot, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 rounded-xl border p-2.5 text-xs ${
                      slot.highlight
                        ? 'border-orange-300 bg-orange-50/60'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <span className="font-mono font-black text-orange-700 w-12 shrink-0 pt-0.5">
                      {slot.time}
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-extrabold text-slate-900">
                        {getLocalized(slot.label, lang)}
                      </p>
                      <p className="text-slate-700 leading-snug">
                        {getLocalized(slot.detail, lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2/3 Shared Departure */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-slate-900">
                🛫 {getLocalized(dataset.guides.groupCoordination.departureTitle, lang)}
              </h4>

              <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/70 p-3.5 text-xs">
                <p className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>
                    {getLocalized(dataset.guides.groupCoordination.recommendedLeaveCityTime, lang)}
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                {dataset.guides.groupCoordination.departureTimeline.map((slot, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 rounded-xl border p-2.5 text-xs ${
                      slot.highlight
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <span className="font-mono font-black text-emerald-800 w-12 shrink-0 pt-0.5">
                      {slot.time}
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-extrabold text-slate-900">
                        {getLocalized(slot.label, lang)}
                      </p>
                      <p className="text-slate-700 leading-snug">
                        {getLocalized(slot.detail, lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tailored Airport -> Active Hotel Transfer Callout */}
      {activeHotel && (
        <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-orange-700">
                  {t('Tailored Transfer to Your Active Trip Hotel', '依本趟主飯店自動客製的機場進市區動線', lang)}
                </p>
                <h3 className="font-extrabold text-slate-900 mt-0.5">
                  {getLocalized(activeHotel.name, lang)}{' '}
                  <span className="text-sm font-medium text-slate-600">
                    ({activeHotel.name.ja})
                  </span>
                </h3>
                <p className="text-xs text-slate-700 mt-1">
                  {activeHotel.neighborhood === 'hakata'
                    ? t(
                        `Fastest: Direct Paid Bus from FUK International 1F to Hakata (~15 min), or Free Shuttle → Kuko Line 2 stops (5 min) to Hakata (${activeHotel.recommendedExit}, ${activeHotel.walkMinutes} min walk).`,
                        `最快路線：從國際線 1F 搭付費直達巴士到博多（約 15 分），或搭免費接駁車轉橘色機場線 2 站（5 分）到博多站（${activeHotel.recommendedExit}，步行 ${activeHotel.walkMinutes} 分）。`,
                        lang
                      )
                    : activeHotel.neighborhood === 'nakasu'
                      ? t(
                          `Best: Free Shuttle → Kuko Line to ${hotelStation?.name.en ?? 'Nakasu-Kawabata'} (or Hakata → 1 stop Nanakuma Line to Kushida Shrine N17), then ${activeHotel.walkMinutes} min walk.`,
                          `推薦路線：免費接駁車轉橘色機場線直達中洲川端（或博多轉綠色七隈線 1 站至櫛田神社前 N17），出站步行 ${activeHotel.walkMinutes} 分。`,
                          lang
                        )
                      : t(
                          `Best: Free Shuttle → Kuko Line direct to Tenjin (11 min, 5 stops), or Direct Paid Bus to Tenjin Bus Center (~25–30 min), then ${activeHotel.walkMinutes} min walk.`,
                          `推薦路線：免費接駁車轉橘色機場線 5 站直達天神（11 分），或搭國際線直達巴士至天神（約 25–30 分），再步行 ${activeHotel.walkMinutes} 分。`,
                          lang
                        )}
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                onShowJapaneseCard({
                  title: activeHotel.name,
                  jaName: activeHotel.name.ja || activeHotel.name.en,
                  jaAddress: activeHotel.address.ja || activeHotel.address.en,
                  stationNote: `${hotelStation?.name.ja ?? ''} · ${activeHotel.recommendedExit}`,
                })
              }
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              {t('Show Hotel Taxi Card', '出示飯店日文計程車卡', lang)}
            </button>
          </div>
        </div>
      )}

      {/* Arrival Workflow & City Transfer Options */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Arrival Steps */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {t('FUK International Arrival Workflow', '福岡機場國際線入境動線（1F Access Hall）', lang)}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('Tap steps to check off or view micro-instructions', '點擊勾選完成進度或展開細節說明', lang)}
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
              {arrivalDoneCount}/{dataset.guides.arrivalSteps.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {dataset.guides.arrivalSteps.map((step) => {
              const checked = !!dataset.checklistState[step.id];
              const expanded = !!expandedSteps[step.id];
              return (
                <div
                  key={step.id}
                  className={`rounded-xl border transition ${
                    checked
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start gap-3 p-3">
                    <button
                      onClick={() => onToggleChecklist(step.id)}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                      aria-label="Toggle step"
                    >
                      {checked ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-extrabold text-white">
                          {step.stepNumber}
                        </span>
                        <BilingualText
                          text={step.title}
                          lang={lang}
                          className={`text-sm font-bold ${
                            checked ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        />
                      </div>
                      <BilingualText
                        text={step.summary}
                        lang={lang}
                        className="mt-1 text-xs text-slate-600"
                      />
                    </div>
                    <button
                      onClick={() => toggleExpand(step.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
                    >
                      {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                  {expanded && (
                    <div className="border-t border-slate-200/70 px-11 py-3 text-xs text-slate-700 space-y-1.5 bg-white rounded-b-xl">
                      <BilingualText text={step.details} lang={lang} />
                      {step.tip && (
                        <p className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-amber-900 font-medium">
                          💡 {getLocalized(step.tip, lang)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Two City Transfer Paths */}
          <div className="pt-2 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              {t('2 City Transfer Paths from FUK International 1F', '國際線 1F 進市區兩大方案比較', lang)}
            </h4>
            {dataset.guides.arrivalTransferOptions.map((opt, idx) => (
              <div
                key={opt.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white ${
                        idx === 0 ? 'bg-blue-600' : 'bg-orange-600'
                      }`}
                    >
                      {idx === 0 ? <Bus className="h-4 w-4" /> : <Train className="h-4 w-4" />}
                    </span>
                    <BilingualText text={opt.name} lang={lang} className="text-sm font-extrabold text-slate-900" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-1.5 text-xs">
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span className="font-bold text-slate-500 block">{t('Time', '車程', lang)}</span>
                    <BilingualText text={opt.duration} lang={lang} className="font-semibold text-slate-800" />
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span className="font-bold text-slate-500 block">{t('Fare', '票價', lang)}</span>
                    <BilingualText text={opt.farePlaceholder} lang={lang} className="font-semibold text-slate-800" />
                  </div>
                </div>
                <p className="text-xs text-emerald-800 bg-emerald-50 rounded-lg px-2.5 py-1.5 font-medium">
                  <strong>{t('Best for:', '最適合：', lang)}</strong> {getLocalized(opt.bestFor, lang)}
                </p>
                <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                  {opt.steps.map((s, sIdx) => (
                    <li key={sIdx}>{getLocalized(s, lang)}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* Departure & Post-Nov 2026 Tax-Free Refund Workflow */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700">
                <ShieldAlert className="h-3.5 w-3.5" />
                {t('Effective Nov 1, 2026 — Refund Method', '2026/11/01 新制 — 機場退稅制', lang)}
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                {t('FUK Departure & Tax-Free Refund Checklist', '福岡離境與免稅退稅步驟清單', lang)}
              </h3>
            </div>
            <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-bold text-blue-700">
              {departureDoneCount}/{dataset.guides.departureSteps.length}
            </span>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-950 leading-relaxed">
            <BilingualText text={dataset.guides.departureTaxFreeIntro} lang={lang} />
          </div>

          <div className="space-y-2.5">
            {dataset.guides.departureSteps.map((step) => {
              const checked = !!dataset.checklistState[step.id];
              const expanded = expandedSteps[step.id] ?? true; // Default open so critical Nov 2026 details aren't missed
              return (
                <div
                  key={step.id}
                  className={`rounded-xl border transition ${
                    checked
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start gap-3 p-3">
                    <button
                      onClick={() => onToggleChecklist(step.id)}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                    >
                      {checked ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[11px] font-extrabold text-white">
                          {step.stepNumber}
                        </span>
                        <BilingualText
                          text={step.title}
                          lang={lang}
                          className={`text-sm font-bold ${
                            checked ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        />
                        {step.badge && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                            {getLocalized(step.badge, lang)}
                          </span>
                        )}
                      </div>
                      <BilingualText
                        text={step.summary}
                        lang={lang}
                        className="mt-1 text-xs text-slate-600"
                      />
                    </div>
                    <button
                      onClick={() => toggleExpand(step.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
                    >
                      {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                  {expanded && (
                    <div className="border-t border-slate-200/70 px-11 py-3 text-xs text-slate-700 space-y-1.5 bg-white rounded-b-xl">
                      <BilingualText text={step.details} lang={lang} />
                      {step.tip && (
                        <p className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-blue-900 font-medium">
                          <Sparkles className="inline h-3.5 w-3.5 mr-1" />
                          {getLocalized(step.tip, lang)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Return Transfer Guide: Hakata Station → FUK International Terminal */}
      {dataset.guides.returnTransferOptions && dataset.guides.returnTransferOptions.length > 0 && (
        <section className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-md bg-orange-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                <Bus className="h-3.5 w-3.5" />
                {t('RETURN AIRPORT GUIDE · UPDATED 2026', '回程必看 · 2026 最新版', lang)}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1.5">
                {t(
                  'Hakata Station → Fukuoka Airport International Terminal Boarding Guide',
                  '博多車站 → 福岡機場國際線 完整搭車指引（計程車／筑紫口巴士／地鐵轉接駁）',
                  lang
                )}
              </h3>
            </div>
            <button
              onClick={() =>
                onShowJapaneseCard({
                  title: { en: 'Fukuoka Airport International 3F Departure Lobby', zh: '福岡機場 國際線 3F 出境大廳' },
                  jaName: '福岡空港 国際線ターミナル 3階 出発ロビー',
                  jaAddress: '〒812-0851 福岡県福岡市博多区青木739',
                  stationNote: 'Tell driver: Kokusaisen (国際線 / International) 3F!',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-orange-600 transition"
            >
              <CarTaxiFront className="h-4 w-4" />
              {t('Show Driver: Int’l 3F Card', '出示給司機：國際線 3F 卡', lang)}
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {dataset.guides.returnTransferOptions.map((opt, idx) => (
              <div
                key={opt.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  idx === 0
                    ? 'border-2 border-orange-500 bg-orange-50/40'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="space-y-2.5">
                  <BilingualText
                    text={opt.name}
                    lang={lang}
                    className="text-sm font-extrabold text-slate-900"
                  />
                  <div className="rounded-xl bg-white border border-slate-200 p-2.5 text-xs space-y-1">
                    <p className="font-bold text-slate-900">⏱ {getLocalized(opt.duration, lang)}</p>
                    <p className="font-extrabold text-orange-700">
                      💴 {getLocalized(opt.farePlaceholder, lang)}
                    </p>
                  </div>
                  <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 font-medium">
                    {getLocalized(opt.bestFor, lang)}
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700">
                    {opt.steps.map((s, sIdx) => (
                      <li key={sIdx}>{getLocalized(s, lang)}</li>
                    ))}
                  </ol>
                </div>
                {opt.warning && (
                  <p className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-800">
                    ⚠ {getLocalized(opt.warning, lang)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Essential Fukuoka & Late-Jan Hita Practical Cautions */}
      {dataset.guides.practicalCautions && dataset.guides.practicalCautions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              {t(
                'Essential Fukuoka & Winter Hita Travel Cautions (First-Timer Traps Verified)',
                '第一次去福岡必看避雷＆1 月底日田注意事項總整理（2026/12 最新查證）',
                lang
              )}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                'Key traps & local rules verified for Jan 2027: Int’l subway trap, cashless airport bus, JR Pass Kokura Shinkansen rule, eSIM/Wi-Fi Calling, bus cut-offs & Nov 2026 tax-free.',
                '出發前先看！已查證 2027/1 最新現場規定：國際線無地鐵、直達博多巴士原則無現金、JR 九州 PASS 不能搭新幹線去小倉、eSIM 與漫遊設定、末班車與退稅新制。',
                lang
              )}
            </p>
          </div>

          <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {dataset.guides.practicalCautions.map((c) => (
              <div
                key={c.id}
                className={`rounded-2xl border p-4 space-y-2 text-xs ${
                  c.severity === 'critical'
                    ? 'border-rose-200 bg-rose-50/40'
                    : c.severity === 'seasonal'
                      ? 'border-sky-200 bg-sky-50/50'
                      : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg leading-none shrink-0">{c.icon}</span>
                  <BilingualText
                    text={c.title}
                    lang={lang}
                    className="text-sm font-extrabold text-slate-900"
                  />
                </div>
                <p className="font-bold text-slate-800 leading-snug">
                  {getLocalized(c.summary, lang)}
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {getLocalized(c.details, lang)}
                </p>
                {c.linkUrl && (
                  <a
                    href={c.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-800 hover:bg-blue-100 transition"
                  >
                    <span>
                      {c.linkLabel
                        ? getLocalized(c.linkLabel, lang)
                        : t('Official Details', '查看官方說明', lang)}
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
