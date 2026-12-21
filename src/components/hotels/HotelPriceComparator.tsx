import React, { useMemo, useRef, useState } from 'react';
import {
  Scale,
  ExternalLink,
  Calendar,
  Users,
  BedDouble,
  Trophy,
  Search,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Info,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import priceSnapshotsRaw from '../../data/hotel-price-snapshots.json';

interface HotelPriceComparatorProps {
  dataset: AppDataset;
  lang: LanguageMode;
}

interface SnapshotQuote {
  platformId: string;
  platformName: string;
  nightly2AdultsTwd: number;
  nightly1AdultTwd?: number;
  freeCancelUntil?: string;
  note?: string;
}

interface HotelSnapshot {
  hotelId: string;
  availability: 'available' | 'limited';
  singleRoomVerified: boolean;
  cheapestTip: { en: string; zh: string };
  quotes: SnapshotQuote[];
}

interface PriceSnapshotData {
  queriedAt: string;
  sourceLabel: { en: string; zh: string };
  checkIn: string;
  checkOut: string;
  nights: number;
  defaultGuests: number;
  defaultRooms: number;
  currency: 'TWD';
  hotels: HotelSnapshot[];
}

const SNAPSHOTS = priceSnapshotsRaw as PriceSnapshotData;

interface CompareCriteria {
  hotelId: string;
  customHotelName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

/**
 * Compute estimated total TWD for the chosen guests & rooms based on real queried nightly prices.
 * - For 3 guests / 2 rooms: 1 double room (2 adults) + 1 single room (verified 1-adult rate, or 0.92x estimate if not separately queried).
 * - For other room/guest combinations: scales cleanly by room count.
 */
function calcQuoteTotalTwd(
  q: SnapshotQuote,
  nights: number,
  guests: number,
  rooms: number
): { totalTwd: number; nightlyCombinedTwd: number; isExactSingle: boolean } {
  if (rooms === 1) {
    const rate = guests === 1 && q.nightly1AdultTwd ? q.nightly1AdultTwd : q.nightly2AdultsTwd;
    return {
      nightlyCombinedTwd: rate,
      totalTwd: rate * nights,
      isExactSingle: guests === 1 ? Boolean(q.nightly1AdultTwd) : true,
    };
  }
  if (rooms === 2 && guests === 3) {
    // 1 room for 2 adults + 1 room for 1 adult
    const singleRate = q.nightly1AdultTwd ?? Math.round(q.nightly2AdultsTwd * 0.92);
    const nightlyCombinedTwd = q.nightly2AdultsTwd + singleRate;
    return {
      nightlyCombinedTwd,
      totalTwd: nightlyCombinedTwd * nights,
      isExactSingle: Boolean(q.nightly1AdultTwd),
    };
  }
  // General fallback for arbitrary rooms
  const nightlyCombinedTwd = q.nightly2AdultsTwd * rooms;
  return {
    nightlyCombinedTwd,
    totalTwd: nightlyCombinedTwd * nights,
    isExactSingle: false,
  };
}

function buildPlatformBookingUrl(
  platformId: string,
  hotelEn: string,
  hotelJa: string,
  officialUrl: string | undefined,
  c: CompareCriteria,
  nights: number
): string {
  const encEn = encodeURIComponent(hotelEn);
  const encJa = encodeURIComponent(hotelJa);
  switch (platformId) {
    case 'booking':
      return `https://www.booking.com/searchresults.html?ss=${encEn}&checkin=${c.checkIn}&checkout=${c.checkOut}&group_adults=${c.guests}&no_rooms=${c.rooms}`;
    case 'agoda':
      return `https://www.agoda.com/search?text=${encEn}&checkIn=${c.checkIn}&los=${nights}&rooms=${c.rooms}&adults=${c.guests}`;
    case 'trip':
      return `https://tw.trip.com/hotels/list?keyword=${encEn}&checkin=${c.checkIn}&checkout=${c.checkOut}&adult=${c.guests}&room=${c.rooms}`;
    case 'rakuten':
      return `https://travel.rakuten.com/search?keyword=${encEn}&checkIn=${c.checkIn}&checkOut=${c.checkOut}&adults=${c.guests}&rooms=${c.rooms}`;
    case 'klook':
      return `https://www.klook.com/zh-TW/hotels/search/?query=${encEn}&check_in=${c.checkIn}&check_out=${c.checkOut}&adult=${c.guests}&room=${c.rooms}`;
    case 'expedia':
      return `https://www.expedia.com.tw/Hotel-Search?destination=${encEn}&startDate=${c.checkIn}&endDate=${c.checkOut}&adults=${c.guests}&rooms=${c.rooms}`;
    case 'jalan':
      return `https://www.jalan.net/uw/uwp2011/uww2011init.do?keyword=${encJa}`;
    case 'official':
      return officialUrl || `https://www.google.com/search?q=${encEn}+official+site`;
    default:
      return `https://www.google.com/travel/hotels?q=${encEn}&dates=${c.checkIn}_${c.checkOut}&adults=${c.guests}`;
  }
}

export const HotelPriceComparator: React.FC<HotelPriceComparatorProps> = ({ dataset, lang }) => {
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );
  const initialHotelId = activeHotel?.id || dataset.hotelsData.hotels[0]?.id || 'custom';

  // Draft controls — default 3 guests, 2 rooms for Jan 28 – Feb 3, 2027
  const [selectedHotelId, setSelectedHotelId] = useState<string>(initialHotelId);
  const [customHotelName, setCustomHotelName] = useState<string>('');
  const [checkIn, setCheckIn] = useState<string>(SNAPSHOTS.checkIn);
  const [checkOut, setCheckOut] = useState<string>(SNAPSHOTS.checkOut);
  const [guests, setGuests] = useState<number>(SNAPSHOTS.defaultGuests);
  const [rooms, setRooms] = useState<number>(SNAPSHOTS.defaultRooms);

  const [confirmed, setConfirmed] = useState<CompareCriteria>({
    hotelId: initialHotelId,
    customHotelName: '',
    checkIn: SNAPSHOTS.checkIn,
    checkOut: SNAPSHOTS.checkOut,
    guests: SNAPSHOTS.defaultGuests,
    rooms: SNAPSHOTS.defaultRooms,
  });
  const [areaFilter, setAreaFilter] = useState<'all' | 'hakata' | 'nakasu' | 'tenjin'>('all');
  const detailRef = useRef<HTMLDivElement | null>(null);

  const hasPendingChanges =
    selectedHotelId !== confirmed.hotelId ||
    customHotelName.trim() !== confirmed.customHotelName.trim() ||
    checkIn !== confirmed.checkIn ||
    checkOut !== confirmed.checkOut ||
    guests !== confirmed.guests ||
    rooms !== confirmed.rooms;

  const isTripDefaultDates =
    confirmed.checkIn === SNAPSHOTS.checkIn && confirmed.checkOut === SNAPSHOTS.checkOut;

  const nights = useMemo(() => {
    const start = new Date(confirmed.checkIn);
    const end = new Date(confirmed.checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) && diff > 0 ? diff : 1;
  }, [confirmed.checkIn, confirmed.checkOut]);

  const handleConfirmCompare = (overrideHotelId?: string) => {
    const targetHotelId = overrideHotelId ?? selectedHotelId;
    if (overrideHotelId) setSelectedHotelId(overrideHotelId);
    setConfirmed({
      hotelId: targetHotelId,
      customHotelName: customHotelName.trim(),
      checkIn,
      checkOut,
      guests,
      rooms,
    });
    setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  // Build ranked summary of all 9 curated hotels using real queried prices
  const rankedHotels = useMemo(() => {
    return SNAPSHOTS.hotels
      .map((snap) => {
        const hotel = dataset.hotelsData.hotels.find((h) => h.id === snap.hotelId);
        if (!hotel) return null;
        const pricedQuotes = snap.quotes
          .map((q) => ({
            ...q,
            ...calcQuoteTotalTwd(q, nights, confirmed.guests, confirmed.rooms),
          }))
          .sort((a, b) => a.totalTwd - b.totalTwd);
        const best = pricedQuotes[0];
        const highest = pricedQuotes[pricedQuotes.length - 1];
        return {
          hotel,
          snap,
          pricedQuotes,
          best,
          highest,
          savingsVsHighest: best && highest ? highest.totalTwd - best.totalTwd : 0,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter((x) => areaFilter === 'all' || x.hotel.neighborhood === areaFilter)
      .sort((a, b) => (a.best?.totalTwd ?? Infinity) - (b.best?.totalTwd ?? Infinity));
  }, [dataset.hotelsData.hotels, nights, confirmed.guests, confirmed.rooms, areaFilter]);

  const selectedEntry = rankedHotels.find((r) => r.hotel.id === confirmed.hotelId) ||
    SNAPSHOTS.hotels
      .map((snap) => {
        const hotel = dataset.hotelsData.hotels.find((h) => h.id === snap.hotelId);
        if (!hotel || hotel.id !== confirmed.hotelId) return null;
        const pricedQuotes = snap.quotes
          .map((q) => ({
            ...q,
            ...calcQuoteTotalTwd(q, nights, confirmed.guests, confirmed.rooms),
          }))
          .sort((a, b) => a.totalTwd - b.totalTwd);
        return {
          hotel,
          snap,
          pricedQuotes,
          best: pricedQuotes[0],
          highest: pricedQuotes[pricedQuotes.length - 1],
          savingsVsHighest:
            pricedQuotes[0] && pricedQuotes[pricedQuotes.length - 1]
              ? pricedQuotes[pricedQuotes.length - 1].totalTwd - pricedQuotes[0].totalTwd
              : 0,
        };
      })
      .find(Boolean);

  const selectedHotelObj =
    confirmed.hotelId === 'custom'
      ? undefined
      : dataset.hotelsData.hotels.find((h) => h.id === confirmed.hotelId);

  const hotelQueryName =
    confirmed.hotelId === 'custom'
      ? confirmed.customHotelName || 'Hakata Station Hotel Fukuoka'
      : selectedHotelObj?.name.en || 'Hakata Hotel Fukuoka';

  const hotelJaName =
    confirmed.hotelId === 'custom'
      ? confirmed.customHotelName || '福岡 博多 ホテル'
      : selectedHotelObj?.name.ja || selectedHotelObj?.name.en || '博多 ホテル';

  const googleHotelsUrl = `https://www.google.com/travel/hotels?q=${encodeURIComponent(hotelQueryName)}&dates=${confirmed.checkIn}_${confirmed.checkOut}&adults=${confirmed.guests}`;

  // Estimated Fukuoka local accommodation tax for confirmed guests & nights
  // (¥200/person/night for room base <¥20,000; ¥500/person/night for ≥¥20,000)
  const localTaxMinYen = confirmed.guests * nights * 200;
  const localTaxMaxYen = confirmed.guests * nights * 500;

  return (
    <section className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-orange-50/40 p-4 sm:p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
            <Scale className="h-3 w-3" />
            REAL MULTI-PLATFORM HOTEL PRICE BOARD · 2027/1/28–2/3
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-slate-900">
            💰 {t('Live-Checked Multi-Platform Hotel Comparison (3 Guests · 2 Rooms)', '福岡 9 間精選飯店各平台實查比價榜（預設 3 人 2 間房・免自己查！）', lang)}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {getLocalized(SNAPSHOTS.sourceLabel, lang)}
          </p>
        </div>

        <span className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white">
          {nights} {t('Nights', '晚', lang)} · {confirmed.guests} {t('Guests', '人', lang)} ·{' '}
          {confirmed.rooms} {t('Rooms', '間房', lang)}
        </span>
      </div>

      {/* Filter & Condition Controls + Explicit Confirm Button */}
      <div className="rounded-2xl border border-indigo-200/80 bg-white/95 p-3.5 space-y-3">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5 text-xs">
          <div className="lg:col-span-2 space-y-1">
            <label className="font-bold text-slate-700 flex items-center gap-1">
              <Search className="h-3.5 w-3.5 text-indigo-600" />
              {t('Select Hotel to Inspect Platform Prices', '選擇要查看各平台明細的飯店', lang)}
            </label>
            <select
              value={selectedHotelId}
              onChange={(e) => setSelectedHotelId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {dataset.hotelsData.hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {getLocalized(h.name, lang)}
                </option>
              ))}
              <option value="custom">
                ✏️ {t('Other / Search Custom Hotel on Google Hotels...', '自行輸入其他飯店（直連 Google Hotels 查價）...', lang)}
              </option>
            </select>
            {selectedHotelId === 'custom' && (
              <input
                value={customHotelName}
                onChange={(e) => setCustomHotelName(e.target.value)}
                placeholder={t('e.g. Hotel Nikko Fukuoka / Mitsui Garden Hakata', '輸入飯店名稱（中／英／日皆可，如：博多日航飯店）', lang)}
                className="mt-1.5 w-full rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
              />
            )}
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-indigo-600" />
              {t('Check-In', '入住日期', lang)}
            </label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-indigo-600" />
              {t('Check-Out', '退房日期', lang)}
            </label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-indigo-600" />
                {t('Guests', '人數', lang)}
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-bold text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5 text-indigo-600" />
                {t('Rooms', '房數', lang)}
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={rooms}
                onChange={(e) => setRooms(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-bold text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleConfirmCompare()}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm transition cursor-pointer ${
                hasPendingChanges
                  ? 'bg-orange-600 hover:bg-orange-500 ring-2 ring-orange-300'
                  : 'bg-indigo-700 hover:bg-indigo-600'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {hasPendingChanges
                ? t('Confirm & Update Comparison', '確認變更並更新比價結果', lang)
                : t('Confirm & Show Platform Breakdown', '確認比較・查看各平台詳細報價', lang)}
            </button>

            <a
              href={googleHotelsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-600 hover:text-white transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t('Verify Live on Google Hotels', '前往 Google Hotels 查即時最新變動', lang)}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <span className="text-[11px] font-semibold text-slate-500">
            📅 {t(`Snapshot date: ${SNAPSHOTS.queriedAt}`, `實查報價基準日：${SNAPSHOTS.queriedAt}`, lang)}
          </span>
        </div>
      </div>

      {!isTripDefaultDates && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 flex items-start gap-2">
          <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            {t(
              `Note: Below prices were verified for ${SNAPSHOTS.checkIn}–${SNAPSHOTS.checkOut} and scaled to ${nights} nights. Click any "Book / Check Live" button to verify exact prices for ${confirmed.checkIn}–${confirmed.checkOut}.`,
              `提醒：下方實查報價係以 ${SNAPSHOTS.checkIn}–${SNAPSHOTS.checkOut} 查詢並按 ${nights} 晚換算；點擊右側「前往訂房／查即時價」會自動帶入你選的新日期（${confirmed.checkIn}–${confirmed.checkOut}）！`,
              lang
            )}
          </span>
        </div>
      )}

      {/* VIEW 1: ALL 9 HOTELS SIDE-BY-SIDE RANKED OVERVIEW */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-amber-600" />
            {t(
              `All 9 Curated Hotels Ranked by Lowest Price (${confirmed.guests} Guests · ${confirmed.rooms} Rooms · ${nights} Nights)`,
              `9 間候選飯店最低價總排行（${confirmed.guests} 人・${confirmed.rooms} 間房・共 ${nights} 晚含稅）— 點任一間看各平台報價`,
              lang
            )}
          </h4>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
            {(
              [
                ['all', t('All Areas', '全區', lang)],
                ['hakata', t('Hakata', '博多', lang)],
                ['nakasu', t('Nakasu', '中洲運河城', lang)],
                ['tenjin', t('Tenjin', '天神', lang)],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAreaFilter(k)}
                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                  areaFilter === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-[11px]">
                <th className="px-3 py-2.5 font-extrabold">#</th>
                <th className="px-3 py-2.5 font-extrabold">{t('Hotel & Area', '飯店名稱／區域', lang)}</th>
                <th className="px-3 py-2.5 font-extrabold">{t('Cheapest Platform', '最低價平台', lang)}</th>
                <th className="px-3 py-2.5 font-extrabold text-right">
                  {t('2-Room / Night', `${confirmed.rooms}間房／晚`, lang)}
                </th>
                <th className="px-3 py-2.5 font-extrabold text-right">
                  {t(`${nights}-Night Total`, `${nights}晚總價（含稅）`, lang)}
                </th>
                <th className="px-3 py-2.5 font-extrabold text-right">
                  {t('Per Person', '每人均攤', lang)}
                </th>
                <th className="px-3 py-2.5 font-extrabold text-center">{t('Action', '各平台明細', lang)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankedHotels.map((row, idx) => {
                const isSelected = row.hotel.id === confirmed.hotelId;
                const areaBadge =
                  row.hotel.neighborhood === 'hakata'
                    ? 'bg-orange-100 text-orange-800'
                    : row.hotel.neighborhood === 'nakasu'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-sky-100 text-sky-800';
                const areaLabel =
                  row.hotel.neighborhood === 'hakata'
                    ? '博多'
                    : row.hotel.neighborhood === 'nakasu'
                      ? '中洲'
                      : '天神';
                return (
                  <tr
                    key={row.hotel.id}
                    onClick={() => handleConfirmCompare(row.hotel.id)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-300'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-black text-slate-700">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${areaBadge}`}>
                          {areaLabel}
                        </span>
                        <span className="font-extrabold text-slate-900">
                          {getLocalized(row.hotel.name, lang)}
                        </span>
                        {row.snap.availability === 'limited' && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-800">
                            <AlertTriangle className="h-3 w-3" />
                            {t('Tight Stock', '房源緊張', lang)}
                          </span>
                        )}
                        {row.snap.singleRoomVerified && confirmed.guests === 3 && confirmed.rooms === 2 && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                            {t('2+1 Exact', '實測2+1房', lang)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {getLocalized(row.snap.cheapestTip, lang)}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-block rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-extrabold text-white">
                        {row.best?.platformName}
                      </span>
                      {row.best?.freeCancelUntil && (
                        <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                          ✓ {row.best.freeCancelUntil.slice(5)} 前免費取消
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-700">
                      NT${row.best?.nightlyCombinedTwd.toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-black text-slate-950">
                      NT${row.best?.totalTwd.toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-extrabold text-indigo-700">
                      NT${Math.round((row.best?.totalTwd ?? 0) / confirmed.guests).toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmCompare(row.hotel.id);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-700 text-white'
                            : 'border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-700 hover:text-white'
                        }`}
                      >
                        {isSelected ? t('Viewing', '檢視中', lang) : t('Compare', '看各平台', lang)}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW 2: SELECTED HOTEL PLATFORM-BY-PLATFORM BREAKDOWN */}
      <div
        ref={detailRef}
        className="rounded-2xl border-2 border-emerald-200 bg-white p-4 space-y-3.5 shadow-2xs"
      >
        {selectedEntry ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {t('PLATFORM BREAKDOWN', '單間飯店各平台實查明細', lang)}
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                    🏨 {getLocalized(selectedEntry.hotel.name, lang)}
                  </h4>
                </div>
                <p className="text-xs text-emerald-900 font-semibold mt-1">
                  💡 {getLocalized(selectedEntry.snap.cheapestTip, lang)}
                </p>
              </div>
              {selectedEntry.savingsVsHighest > 0 && (
                <span className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-1 text-xs font-extrabold text-emerald-900">
                  💰 {t('Max platform spread:', '不同平台最大價差：', lang)} NT$
                  {selectedEntry.savingsVsHighest.toLocaleString()}
                </span>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {selectedEntry.pricedQuotes.map((q, idx) => {
                const isWinner = idx === 0;
                const diffFromWinner = q.totalTwd - (selectedEntry.best?.totalTwd ?? q.totalTwd);
                const bookingUrl = buildPlatformBookingUrl(
                  q.platformId,
                  selectedEntry.hotel.name.en,
                  selectedEntry.hotel.name.ja || selectedEntry.hotel.name.en,
                  selectedEntry.hotel.platformUrls?.official,
                  confirmed,
                  nights
                );

                return (
                  <div
                    key={q.platformId + q.platformName}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition ${
                      isWinner
                        ? 'border-emerald-500 bg-emerald-50/75 ring-1 ring-emerald-400'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900 text-sm">
                          {idx === 0 ? '🥇 ' : idx === 1 ? '🥈 ' : idx === 2 ? '🥉 ' : ''}
                          {q.platformName}
                        </span>
                        {isWinner ? (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                            {t('Lowest', '最便宜', lang)}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-rose-700">
                            +NT${diffFromWinner.toLocaleString()}
                          </span>
                        )}
                      </div>

                      <div className="font-mono text-base font-black text-slate-950">
                        NT${q.totalTwd.toLocaleString()}
                        <span className="text-[11px] font-sans font-semibold text-slate-500 ml-1">
                          （{nights}晚・{confirmed.rooms}間房含稅）
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-700 space-y-0.5">
                        <p className="font-bold text-indigo-800">
                          👤 每人 {nights} 晚約 NT$
                          {Math.round(q.totalTwd / confirmed.guests).toLocaleString()}（每晚/人 NT$
                          {Math.round(q.totalTwd / confirmed.guests / nights).toLocaleString()}）
                        </p>
                        {confirmed.rooms === 2 && confirmed.guests === 3 && (
                          <p className="text-slate-500">
                            {q.isExactSingle
                              ? `實測：雙人房 NT$${q.nightly2AdultsTwd.toLocaleString()} ＋ 單人房 NT$${q.nightly1AdultTwd?.toLocaleString()}/晚`
                              : `參考：雙人房 NT$${q.nightly2AdultsTwd.toLocaleString()}/晚 × 雙房估算`}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {q.freeCancelUntil && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              ✓ {q.freeCancelUntil.slice(5)} 前免費取消
                            </span>
                          )}
                          {q.note && (
                            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                              {q.note}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <a
                      href={bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                        isWinner
                          ? 'bg-emerald-700 text-white hover:bg-emerald-600'
                          : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-900 hover:text-white'
                      }`}
                    >
                      {t('Check / Book on Platform', '前往此平台查看／訂房', lang)}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900">
              🔎 {t(`Live Comparison Links for "${hotelQueryName}"`, `「${hotelQueryName}」各平台直達比價連結（${confirmed.guests} 人・${confirmed.rooms} 間房）`, lang)}
            </h4>
            <div className="flex flex-wrap gap-2">
              {(['google', 'booking', 'agoda', 'trip', 'rakuten', 'klook', 'official'] as const).map(
                (pid) => (
                  <a
                    key={pid}
                    href={buildPlatformBookingUrl(
                      pid,
                      hotelQueryName,
                      hotelJaName,
                      undefined,
                      confirmed,
                      nights
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-900 hover:bg-indigo-700 hover:text-white transition"
                  >
                    {pid === 'google'
                      ? 'Google Hotels 總覽'
                      : pid === 'booking'
                        ? 'Booking.com'
                        : pid === 'agoda'
                          ? 'Agoda'
                          : pid === 'trip'
                            ? 'Trip.com'
                            : pid === 'rakuten'
                              ? '樂天旅遊'
                              : pid === 'klook'
                                ? 'Klook'
                                : '官方網站'}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )
              )}
            </div>
          </div>
        )}

        {/* Transparent Local Accommodation Tax & Single-Room Note */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
          <span>
            🧾{' '}
            {t(
              `Fukuoka City Accommodation Tax (paid separately at hotel check-in): est. ¥${localTaxMinYen.toLocaleString()}–¥${localTaxMaxYen.toLocaleString()} total for ${confirmed.guests} guests × ${nights} nights.`,
              `現場另付「福岡市住宿稅」估算：${confirmed.guests} 人 × ${nights} 晚共約 ¥${localTaxMinYen.toLocaleString()}–¥${localTaxMaxYen.toLocaleString()}（約 NT$750–NT$1,900，依每房每晚未稅價是否達 ¥20,000 分級）。`,
              lang
            )}
          </span>
          <span className="font-semibold text-slate-500">
            {t('Prices fluctuate daily — tap platform button to confirm before booking.', '房價隨時浮動，下訂前請以該平台即時結帳畫面為準。', lang)}
          </span>
        </div>
      </div>
    </section>
  );
};
