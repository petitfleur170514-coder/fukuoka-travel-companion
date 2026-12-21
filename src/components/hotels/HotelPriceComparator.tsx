import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Scale,
  ExternalLink,
  Calendar,
  Users,
  BedDouble,
  Trophy,
  Search,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import { calculateAccommodationTax } from '../../logic/taxCalculator';

interface HotelPriceComparatorProps {
  dataset: AppDataset;
  lang: LanguageMode;
}

const COMPARE_STORAGE_KEY = 'fukuoka_hotel_compare_quotes_v1';

interface PlatformQuotes {
  booking: string;
  agoda: string;
  trip: string;
  rakuten: string;
  jalan: string;
  official: string;
}

interface CompareCriteria {
  hotelId: string;
  customHotelName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

const EMPTY_QUOTES: PlatformQuotes = {
  booking: '',
  agoda: '',
  trip: '',
  rakuten: '',
  jalan: '',
  official: '',
};

export const HotelPriceComparator: React.FC<HotelPriceComparatorProps> = ({ dataset, lang }) => {
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  const initialHotelId = activeHotel?.id || dataset.hotelsData.hotels[0]?.id || 'custom';

  // Draft inputs (default: 3 guests, 2 rooms for Jan 28 – Feb 3, 2027)
  const [selectedHotelId, setSelectedHotelId] = useState<string>(initialHotelId);
  const [customHotelName, setCustomHotelName] = useState<string>('');
  const [checkIn, setCheckIn] = useState<string>('2027-01-28');
  const [checkOut, setCheckOut] = useState<string>('2027-02-03');
  const [guests, setGuests] = useState<number>(3);
  const [rooms, setRooms] = useState<number>(2);

  // Confirmed comparison criteria (updated when clicking "確認比較")
  const [confirmed, setConfirmed] = useState<CompareCriteria>({
    hotelId: initialHotelId,
    customHotelName: '',
    checkIn: '2027-01-28',
    checkOut: '2027-02-03',
    guests: 3,
    rooms: 2,
  });
  const [justConfirmedAt, setJustConfirmedAt] = useState<number>(0);
  const [showQuoteRanking, setShowQuoteRanking] = useState<boolean>(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const rankingRef = useRef<HTMLDivElement | null>(null);

  const [currency, setCurrency] = useState<'JPY' | 'TWD'>('JPY');
  const [quotes, setQuotes] = useState<PlatformQuotes>(() => {
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (raw) return { ...EMPTY_QUOTES, ...(JSON.parse(raw) as Partial<PlatformQuotes>) };
    } catch {
      // ignore
    }
    return EMPTY_QUOTES;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(quotes));
    } catch {
      // ignore
    }
  }, [quotes]);

  const hasPendingChanges =
    selectedHotelId !== confirmed.hotelId ||
    customHotelName.trim() !== confirmed.customHotelName.trim() ||
    checkIn !== confirmed.checkIn ||
    checkOut !== confirmed.checkOut ||
    guests !== confirmed.guests ||
    rooms !== confirmed.rooms;

  const handleConfirmCompare = () => {
    setConfirmed({
      hotelId: selectedHotelId,
      customHotelName: customHotelName.trim(),
      checkIn,
      checkOut,
      guests,
      rooms,
    });
    setJustConfirmedAt(Date.now());
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const selectedHotel =
    confirmed.hotelId === 'custom'
      ? undefined
      : dataset.hotelsData.hotels.find((h) => h.id === confirmed.hotelId);

  const hotelDisplayName =
    confirmed.hotelId === 'custom'
      ? confirmed.customHotelName || t('Custom Fukuoka Hotel', '自訂福岡飯店', lang)
      : selectedHotel
        ? getLocalized(selectedHotel.name, lang)
        : 'Hakata Hotel';

  const hotelQueryName =
    confirmed.hotelId === 'custom'
      ? confirmed.customHotelName || 'Hakata Station Hotel Fukuoka'
      : selectedHotel?.name.en || 'Hakata Hotel Fukuoka';

  const hotelJaName =
    confirmed.hotelId === 'custom'
      ? confirmed.customHotelName || '福岡 博多 ホテル'
      : selectedHotel?.name.ja || selectedHotel?.name.en || '博多 ホテル';

  const nights = useMemo(() => {
    const start = new Date(confirmed.checkIn);
    const end = new Date(confirmed.checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) && diff > 0 ? diff : 1;
  }, [confirmed.checkIn, confirmed.checkOut]);

  const encodedEn = encodeURIComponent(hotelQueryName);
  const encodedJa = encodeURIComponent(hotelJaName);

  const platforms = [
    {
      id: 'google-hotels' as const,
      name: 'Google Hotels（全網總覽）',
      badge: 'bg-emerald-700',
      desc: t('Instant side-by-side prices across all OTAs', '一次看所有訂房網即時含稅比價！', lang),
      url: `https://www.google.com/travel/hotels?q=${encodedEn}&dates=${confirmed.checkIn}_${confirmed.checkOut}&adults=${confirmed.guests}`,
    },
    {
      id: 'booking' as const,
      name: 'Booking.com',
      badge: 'bg-blue-700',
      desc: t('Free cancellation & clear room m²', '免費取消房源齊全、坪數標示清楚（已帶入房數）', lang),
      url: `https://www.booking.com/searchresults.html?ss=${encodedEn}&checkin=${confirmed.checkIn}&checkout=${confirmed.checkOut}&group_adults=${confirmed.guests}&no_rooms=${confirmed.rooms}`,
    },
    {
      id: 'agoda' as const,
      name: 'Agoda',
      badge: 'bg-purple-700',
      desc: t('Flash deals — check final tax-incl. total!', '常有快閃價，已帶入人數房數，務必點到最後看含稅總價', lang),
      url: `https://www.agoda.com/search?text=${encodedEn}&checkIn=${confirmed.checkIn}&los=${nights}&rooms=${confirmed.rooms}&adults=${confirmed.guests}`,
    },
    {
      id: 'trip' as const,
      name: 'Trip.com',
      badge: 'bg-sky-600',
      desc: t('Popular in Taiwan + extra coupon perks', '台灣常用介面，已帶入人數房數，常有信用卡折扣碼', lang),
      url: `https://tw.trip.com/hotels/list?keyword=${encodedEn}&checkin=${confirmed.checkIn}&checkout=${confirmed.checkOut}&adult=${confirmed.guests}&room=${confirmed.rooms}`,
    },
    {
      id: 'rakuten' as const,
      name: '樂天旅遊 Rakuten',
      badge: 'bg-red-600',
      desc: t('Japanese OTA early-bird & breakfast plans', '日本大型訂房網，已帶入人數房數與早鳥方案', lang),
      url: `https://travel.rakuten.com/search?keyword=${encodedEn}&checkIn=${confirmed.checkIn}&checkOut=${confirmed.checkOut}&adults=${confirmed.guests}&rooms=${confirmed.rooms}`,
    },
    {
      id: 'jalan' as const,
      name: 'Jalan じゃらん',
      badge: 'bg-orange-600',
      desc: t('Domestic Japan portal & local guest plans', '日本在地訂房網，可查日文限定方案', lang),
      url: `https://www.jalan.net/uw/uwp2011/uww2011init.do?keyword=${encodedJa}`,
    },
    {
      id: 'official' as const,
      name: t('Official Site', '飯店官方網站', lang),
      badge: 'bg-slate-800',
      desc: t('Check member early-bird & late check-out', '查官網會員價與最新公告／連住優惠', lang),
      url:
        selectedHotel?.platformUrls?.official ||
        `https://www.google.com/search?q=${encodedEn}+official+site`,
    },
  ];

  // Compute cheapest recorded quote
  const quoteEntries = (
    [
      ['booking', 'Booking.com'],
      ['agoda', 'Agoda'],
      ['trip', 'Trip.com'],
      ['rakuten', '樂天旅遊'],
      ['jalan', 'Jalan'],
      ['official', '官方網站'],
    ] as const
  ).map(([key, label]) => {
    const rawVal = Number(quotes[key]);
    const valid = Number.isFinite(rawVal) && rawVal > 0;
    const perNightRoom = valid ? rawVal / nights / Math.max(1, confirmed.rooms) : 0;
    const taxResult =
      valid && currency === 'JPY'
        ? calculateAccommodationTax({
            roomNightlyBaseYen: perNightRoom,
            guests: confirmed.guests,
            nights,
            tiers: dataset.guides.accommodationTaxConfig.tiers,
          })
        : null;
    const grandTotal = valid ? rawVal + (taxResult?.totalTaxYen ?? 0) : 0;
    return { key, label, rawVal, valid, taxYen: taxResult?.totalTaxYen ?? 0, grandTotal };
  });

  const rankedQuotes = quoteEntries
    .filter((q) => q.valid)
    .sort((a, b) => a.grandTotal - b.grandTotal);

  const bestQuote = rankedQuotes[0];
  const secondQuote = rankedQuotes[1];

  const handleConfirmQuoteCompare = () => {
    setShowQuoteRanking(true);
    setTimeout(() => {
      rankingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const formatMoney = (val: number) =>
    currency === 'JPY'
      ? `¥${Math.round(val).toLocaleString()}`
      : `NT$${Math.round(val).toLocaleString()}`;

  return (
    <section className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-orange-50/40 p-5 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
            <Scale className="h-3 w-3" />
            MULTI-PLATFORM HOTEL PRICE COMPARATOR
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-slate-900">
            💰 {t('Instant Multi-Platform Hotel Price Comparison Hub', '住宿跨平台即時比價區（輸入日期與飯店一鍵比價）', lang)}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {t(
              'Default set to 3 Guests · 2 Rooms. Adjust your hotel & dates, click "Confirm & Compare" to lock in parameters across all 7 platforms, then enter totals below to compare the cheapest deal!',
              '預設為 3 人・2 間房（1/28–2/3 共 6 晚）。選好飯店與日期後按「確認比較」，系統立即套用至 7 大平台連結；查完填入總價按「確認比價計算」自動排出最省方案！',
              lang
            )}
          </p>
        </div>

        <span className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white">
          {nights} {t('Nights', '晚', lang)} · {confirmed.guests} {t('Guests', '人', lang)} ·{' '}
          {confirmed.rooms} {t('Room(s)', '間房', lang)}
        </span>
      </div>

      {/* Input Controls */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5 text-xs">
        <div className="lg:col-span-2 space-y-1">
          <label className="font-bold text-slate-700 flex items-center gap-1">
            <Search className="h-3.5 w-3.5 text-indigo-600" />
            {t('Hotel to Compare', '選擇或自行輸入飯店名稱', lang)}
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
            <option value="custom">✏️ {t('Other / Type Custom Hotel Name...', '自行輸入其他飯店名稱...', lang)}</option>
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

      {/* Explicit Confirm & Compare Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-indigo-200/80 bg-white/90 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleConfirmCompare}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition cursor-pointer ${
              hasPendingChanges
                ? 'bg-orange-600 hover:bg-orange-500 ring-2 ring-orange-300'
                : 'bg-indigo-700 hover:bg-indigo-600'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {hasPendingChanges
              ? t('Apply Changes & Compare Now', '確認套用變更並開始比較', lang)
              : t('Confirm & Compare Platforms', '確認條件・開始跨平台比價', lang)}
          </button>

          <a
            href={platforms[0].url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (hasPendingChanges) handleConfirmCompare();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-600 hover:text-white transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t('Open Google Hotels Overview', '一鍵開啟 Google Hotels 全網總覽', lang)}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="text-[11px] font-bold text-slate-600">
          {hasPendingChanges ? (
            <span className="text-orange-700">
              ⚠️ {t('Inputs edited — click Confirm to update links!', '條件已更改，請按左側「確認套用」更新比價連結！', lang)}
            </span>
          ) : (
            <span className="text-emerald-800">
              ✓ {t('Active:', '目前比價條件：', lang)}{' '}
              <strong className="text-slate-900">{hotelDisplayName}</strong>（{confirmed.checkIn} →{' '}
              {confirmed.checkOut} · {nights}晚 · {confirmed.guests}人 · {confirmed.rooms}間房）
            </span>
          )}
        </div>
      </div>

      {/* 7 Pre-Filled One-Click Comparison Launchers */}
      <div
        ref={resultsRef}
        className={`grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl transition ${
          justConfirmedAt > 0 ? 'ring-2 ring-indigo-300/80 p-1.5 -m-1.5 bg-indigo-50/40' : ''
        }`}
      >
        {platforms.map((pf) => (
          <a
            key={pf.id}
            href={pf.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-slate-200 bg-white p-3 hover:border-slate-900 hover:shadow-sm transition flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold text-white ${pf.badge}`}>
                {pf.name}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-900 shrink-0" />
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">{pf.desc}</p>
          </a>
        ))}
      </div>

      {/* Side-by-Side Quote Recording & True Total Calculator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
              📊 {t('Log Final Checkout Totals to Compare Side-by-Side (Auto-Saved)', '查完填入各平台「最終含稅結帳總價」按確認比高低（自動保存）', lang)}
            </h4>
            <p className="text-[11px] text-slate-500">
              {t(
                'Enter the combined total for all rooms & nights; in JPY mode, Fukuoka City Accommodation Tax is automatically added!',
                `請填入 ${confirmed.rooms} 間房、共 ${nights} 晚的「總價」；選擇日圓 (JPY) 會自動加上現場福岡住宿稅並算出每人平均價！`,
                lang
              )}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-extrabold">
            {(['JPY', 'TWD'] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  currency === cur ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
              >
                {cur === 'JPY' ? '¥ JPY' : 'NT$ TWD'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {quoteEntries.map((item) => {
            const isBest = bestQuote?.key === item.key;
            return (
              <div
                key={item.key}
                className={`rounded-xl border p-2.5 space-y-1.5 transition ${
                  isBest
                    ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-400'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="font-extrabold text-slate-800">{item.label}</label>
                  {isBest && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                      <Trophy className="h-3 w-3" />
                      {t('Cheapest!', '目前最便宜', lang)}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  min={0}
                  value={quotes[item.key]}
                  onChange={(e) => setQuotes((prev) => ({ ...prev, [item.key]: e.target.value }))}
                  placeholder={
                    currency === 'JPY'
                      ? `${confirmed.rooms}間房×${nights}晚總價 (¥)`
                      : `${confirmed.rooms}間房×${nights}晚總價 (NT$)`
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-bold"
                />
                {item.valid && (
                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    {currency === 'JPY' && (
                      <p>
                        + 福岡住宿稅約 <strong>¥{item.taxYen.toLocaleString()}</strong> → 實付{' '}
                        <strong className="text-slate-950">
                          ¥{item.grandTotal.toLocaleString()}
                        </strong>
                      </p>
                    )}
                    <p className="font-bold text-indigo-800">
                      👤 每人總計約：{formatMoney(item.grandTotal / confirmed.guests)}（每晚/人{' '}
                      {formatMoney(item.grandTotal / confirmed.guests / nights)}）
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Confirm Quote Comparison Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmQuoteCompare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 shadow-xs transition cursor-pointer"
            >
              <Scale className="h-3.5 w-3.5" />
              {t('Compare Entered Prices', '確認比較各平台金額（排出最省名次）', lang)}
            </button>
            <button
              type="button"
              onClick={() => {
                setQuotes(EMPTY_QUOTES);
                setShowQuoteRanking(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('Clear Prices', '清空金額', lang)}
            </button>
          </div>
          <span className="text-[11px] text-slate-500">
            {t(
              `Entered ${rankedQuotes.length} of 6 platforms`,
              `目前已填入 ${rankedQuotes.length} / 6 個平台報價`,
              lang
            )}
          </span>
        </div>

        {/* Ranked Comparison Result Summary */}
        {showQuoteRanking && (
          <div
            ref={rankingRef}
            className="rounded-xl border-2 border-emerald-300 bg-emerald-50/80 p-3.5 space-y-2 text-xs"
          >
            {rankedQuotes.length === 0 ? (
              <p className="font-bold text-amber-900">
                ⚠️{' '}
                {t(
                  'Please enter at least one platform price above first, then click Compare!',
                  '請先在上方填入至少 1～2 個平台查到的總價，再按「確認比較」喔！',
                  lang
                )}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 text-emerald-700" />
                    {t(
                      `Winner: ${bestQuote.label} (${formatMoney(bestQuote.grandTotal)} total · ${formatMoney(bestQuote.grandTotal / confirmed.guests)}/person)`,
                      `🏆 比價結果：${bestQuote.label} 最省！實付總計 ${formatMoney(bestQuote.grandTotal)}（每人約 ${formatMoney(bestQuote.grandTotal / confirmed.guests)}）`,
                      lang
                    )}
                  </p>
                  {secondQuote && (
                    <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      {t(
                        `Saves ${formatMoney(secondQuote.grandTotal - bestQuote.grandTotal)} vs #2`,
                        `比第 2 名省下 ${formatMoney(secondQuote.grandTotal - bestQuote.grandTotal)}`,
                        lang
                      )}
                    </span>
                  )}
                </div>
                <ol className="space-y-1">
                  {rankedQuotes.map((q, idx) => (
                    <li
                      key={q.key}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/90 px-3 py-1.5 border border-emerald-200/80"
                    >
                      <span className="font-extrabold text-slate-900">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}{' '}
                        {q.label}
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {formatMoney(q.grandTotal)}
                        {currency === 'JPY' ? `（含稅 ¥${q.taxYen.toLocaleString()}）` : ''} · 每人{' '}
                        {formatMoney(q.grandTotal / confirmed.guests)}
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
