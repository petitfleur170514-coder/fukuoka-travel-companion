import React, { useEffect, useMemo, useState } from 'react';
import { Scale, ExternalLink, Calendar, Users, BedDouble, Trophy, Search } from 'lucide-react';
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

  const [selectedHotelId, setSelectedHotelId] = useState<string>(
    activeHotel?.id || dataset.hotelsData.hotels[0]?.id || 'custom'
  );
  const [customHotelName, setCustomHotelName] = useState<string>('');
  const [checkIn, setCheckIn] = useState<string>('2027-01-28');
  const [checkOut, setCheckOut] = useState<string>('2027-02-03');
  const [guests, setGuests] = useState<number>(3);
  const [rooms, setRooms] = useState<number>(1);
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

  const selectedHotel =
    selectedHotelId === 'custom'
      ? undefined
      : dataset.hotelsData.hotels.find((h) => h.id === selectedHotelId);

  const hotelQueryName =
    selectedHotelId === 'custom'
      ? customHotelName.trim() || 'Hakata Station Hotel Fukuoka'
      : selectedHotel?.name.en || 'Hakata Hotel Fukuoka';

  const hotelJaName =
    selectedHotelId === 'custom'
      ? customHotelName.trim() || '福岡 博多 ホテル'
      : selectedHotel?.name.ja || selectedHotel?.name.en || '博多 ホテル';

  const nights = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) && diff > 0 ? diff : 1;
  }, [checkIn, checkOut]);

  const encodedEn = encodeURIComponent(hotelQueryName);
  const encodedJa = encodeURIComponent(hotelJaName);

  const platforms = [
    {
      id: 'google-hotels' as const,
      name: 'Google Hotels（全網總覽）',
      badge: 'bg-emerald-700',
      desc: t('Instant side-by-side prices across all OTAs', '一次看所有訂房網即時含稅比價！', lang),
      url: `https://www.google.com/travel/hotels?q=${encodedEn}&dates=${checkIn}_${checkOut}&adults=${guests}`,
    },
    {
      id: 'booking' as const,
      name: 'Booking.com',
      badge: 'bg-blue-700',
      desc: t('Free cancellation & clear room m²', '免費取消房源齊全、坪數標示清楚', lang),
      url: `https://www.booking.com/searchresults.html?ss=${encodedEn}&checkin=${checkIn}&checkout=${checkOut}&group_adults=${guests}&no_rooms=${rooms}`,
    },
    {
      id: 'agoda' as const,
      name: 'Agoda',
      badge: 'bg-purple-700',
      desc: t('Flash deals — check final tax-incl. total!', '常有快閃價，務必點到最後看含稅總價', lang),
      url: `https://www.agoda.com/search?text=${encodedEn}&checkIn=${checkIn}&los=${nights}&rooms=${rooms}&adults=${guests}`,
    },
    {
      id: 'trip' as const,
      name: 'Trip.com',
      badge: 'bg-sky-600',
      desc: t('Popular in Taiwan + extra coupon perks', '台灣常用介面，常有信用卡折扣碼', lang),
      url: `https://tw.trip.com/hotels/list?keyword=${encodedEn}&checkin=${checkIn}&checkout=${checkOut}&adult=${guests}&room=${rooms}`,
    },
    {
      id: 'rakuten' as const,
      name: '樂天旅遊 Rakuten',
      badge: 'bg-red-600',
      desc: t('Japanese OTA early-bird & breakfast plans', '日本大型訂房網，常有日系早鳥方案', lang),
      url: `https://travel.rakuten.com/search?keyword=${encodedEn}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${guests}&rooms=${rooms}`,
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
    const perNightRoom = valid ? rawVal / nights / Math.max(1, rooms) : 0;
    const taxResult =
      valid && currency === 'JPY'
        ? calculateAccommodationTax({
            roomNightlyBaseYen: perNightRoom,
            guests,
            nights,
            tiers: dataset.guides.accommodationTaxConfig.tiers,
          })
        : null;
    const grandTotal = valid ? rawVal + (taxResult?.totalTaxYen ?? 0) : 0;
    return { key, label, rawVal, valid, taxYen: taxResult?.totalTaxYen ?? 0, grandTotal };
  });

  const bestQuote = quoteEntries
    .filter((q) => q.valid)
    .sort((a, b) => a.grandTotal - b.grandTotal)[0];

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
              'Enter your dates, guests, and hotel once — open pre-filled searches across Google Hotels, Booking, Agoda, Trip.com, Rakuten, Jalan & Official Site, then log totals below to find the true cheapest deal!',
              '輸入入住日期、人數、房數與飯店名稱，自動帶入參數一鍵開啟 7 大平台比價；還能把查到的含稅總價填進下方比價表，自動加上福岡住宿稅算出每人最省價！',
              lang
            )}
          </p>
        </div>

        <span className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white">
          {nights} {t('Nights', '晚', lang)} · {guests} {t('Guests', '人', lang)} · {rooms}{' '}
          {t('Room(s)', '間房', lang)}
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

      {/* 7 Pre-Filled One-Click Comparison Launchers */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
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
              📊 {t('Log Final Checkout Totals to Compare Side-by-Side (Auto-Saved)', '查完填入各平台「最終含稅結帳總價」自動比高低（自動保存）', lang)}
            </h4>
            <p className="text-[11px] text-slate-500">
              {t(
                'When using JPY, automatically adds estimated Fukuoka City Accommodation Tax paid at check-in!',
                '選擇日圓 (JPY) 時，會自動幫你加上退房／入住現場收的福岡市住宿稅並算出每人平均價！',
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
                      ? `${nights}晚總價 (¥ 日圓)`
                      : `${nights}晚總價 (NT$ 台幣)`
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
                      👤 每人總計約：
                      {currency === 'JPY'
                        ? `¥${Math.round(item.grandTotal / guests).toLocaleString()}`
                        : `NT$${Math.round(item.grandTotal / guests).toLocaleString()}`}{' '}
                      （每晚/人{' '}
                      {currency === 'JPY'
                        ? `¥${Math.round(item.grandTotal / guests / nights).toLocaleString()}`
                        : `NT$${Math.round(item.grandTotal / guests / nights).toLocaleString()}`}
                      ）
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
