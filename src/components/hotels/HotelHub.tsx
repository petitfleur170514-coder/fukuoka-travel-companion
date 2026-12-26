import React, { useMemo, useState } from 'react';
import {
  Building2,
  Star,
  MapPin,
  CheckCircle2,
  Circle,
  Calculator,
  Mail,
  Copy,
  Check,
  ExternalLink,
  CarTaxiFront,
  ShieldCheck,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AppDataset,
  BudgetTier,
  Hotel,
  HotelPerk,
  LanguageMode,
  StayRecord,
  TravelerProfile,
} from '../../types';
import { BilingualText } from '../common/BilingualText';
import { SampleBadge } from '../common/SampleBadge';
import { getLocalized, PERK_LABELS, t } from '../../logic/i18n';
import { calculateAccommodationTax } from '../../logic/taxCalculator';
import { externalSourceService } from '../../services/externalSourceService';
import { buildHotelGoogleMapsUrl } from '../../logic/maps';
import { HotelPriceComparator } from './HotelPriceComparator';
import type { JapaneseCardData } from '../common/JapaneseCardModal';

interface HotelHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onSetActiveHotel: (hotelId: string) => void;
  onToggleChecklist: (stepId: string) => void;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
  onAddStay: (stay: StayRecord) => void;
  onUpdateStay: (stay: StayRecord) => void;
  onDeleteStay: (stayId: string) => void;
}

const HOTEL_PROVIDERS = ['booking', 'agoda', 'rakuten', 'jalan', 'official'];

export const HotelHub: React.FC<HotelHubProps> = ({
  dataset,
  lang,
  onSetActiveHotel,
  onToggleChecklist,
  onShowJapaneseCard,
  onAddStay,
  onUpdateStay,
  onDeleteStay,
}) => {
  const [areaFilter, setAreaFilter] = useState<'all' | 'hakata' | 'nakasu' | 'tenjin'>('all');
  const [budgetFilter, setBudgetFilter] = useState<'all' | BudgetTier>('all');
  const [profileFilter, setProfileFilter] = useState<'all' | TravelerProfile>('all');
  const [selectedPerks, setSelectedPerks] = useState<HotelPerk[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Tax Calculator inputs
  const [taxRoomRate, setTaxRoomRate] = useState<number>(24000);
  const [taxGuests, setTaxGuests] = useState<number>(3);
  const [taxNights, setTaxNights] = useState<number>(6);

  // New Stay Tracker Form
  const [showAddStay, setShowAddStay] = useState(false);
  const [stayHotelId, setStayHotelId] = useState(dataset.hotelsData.activeHotelId);
  const [stayStatus, setStayStatus] = useState<'shortlist' | 'booked'>('booked');
  const [stayCheckIn, setStayCheckIn] = useState('2027-01-28');
  const [stayCheckOut, setStayCheckOut] = useState('2027-02-03');
  const [stayGuests, setStayGuests] = useState(3);
  const [stayRoomType, setStayRoomType] = useState('FFFFFF HOTEL（確認房型・3人入住）');
  const [stayNightlyYen, setStayNightlyYen] = useState(18000);
  const [stayPlatform, setStayPlatform] = useState('booking');
  const [stayCancelDate, setStayCancelDate] = useState('2027-01-24');
  const [stayConfCode, setStayConfCode] = useState('');

  const filteredHotels = useMemo(() => {
    return dataset.hotelsData.hotels
      .filter((h) => {
        if (areaFilter !== 'all' && h.neighborhood !== areaFilter) return false;
        if (budgetFilter !== 'all' && h.budgetTier !== budgetFilter) return false;
        if (profileFilter !== 'all' && !h.travelerProfiles.includes(profileFilter)) return false;
        if (selectedPerks.length > 0 && !selectedPerks.every((p) => h.perks.includes(p))) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        a.id === dataset.hotelsData.activeHotelId
          ? -1
          : b.id === dataset.hotelsData.activeHotelId
            ? 1
            : 0
      );
  }, [
    dataset.hotelsData.hotels,
    dataset.hotelsData.activeHotelId,
    areaFilter,
    budgetFilter,
    profileFilter,
    selectedPerks,
  ]);

  const taxEstimate = useMemo(
    () =>
      calculateAccommodationTax({
        roomNightlyBaseYen: taxRoomRate,
        guests: taxGuests,
        nights: taxNights,
        tiers: dataset.guides.accommodationTaxConfig.tiers,
      }),
    [taxRoomRate, taxGuests, taxNights, dataset.guides.accommodationTaxConfig.tiers]
  );

  const togglePerk = (perk: HotelPerk) =>
    setSelectedPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleCreateStay = (e: React.FormEvent) => {
    e.preventDefault();
    const d1 = new Date(stayCheckIn);
    const d2 = new Date(stayCheckOut);
    const diffNights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000) || 3);
    onAddStay({
      id: `stay-${Date.now()}`,
      hotelId: stayHotelId,
      status: stayStatus,
      checkInDate: stayCheckIn,
      checkOutDate: stayCheckOut,
      nights: diffNights,
      guests: stayGuests,
      roomType: stayRoomType,
      nightlyBaseYen: stayNightlyYen,
      platformId: stayPlatform,
      cancellationDeadline: stayCancelDate || undefined,
      confirmationCode: stayConfCode || 'PENDING',
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
    });
    setShowAddStay(false);
    setStayConfCode('');
  };

  const renderHotelCard = (hotel: Hotel) => {
    const isActive = dataset.hotelsData.activeHotelId === hotel.id;
    const station = dataset.stations.find((s) => s.id === hotel.nearestStationId);
    const isTightRoom = hotel.typicalRoomSizeSqm < 18;

    return (
      <article
        key={hotel.id}
        className={`rounded-2xl border bg-white p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4 transition ${
          isActive ? 'border-2 border-orange-500 ring-2 ring-orange-100' : 'border-slate-200'
        }`}
      >
        <div className="space-y-3">
          {/* Badges row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                {hotel.neighborhood}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                  hotel.budgetTier === 'splurge'
                    ? 'bg-purple-100 text-purple-800'
                    : hotel.budgetTier === 'mid-range'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {hotel.budgetTier}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                  isTightRoom
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                ~{hotel.typicalRoomSizeSqm}m² {isTightRoom ? '⚠' : ''}
              </span>
            </div>
            {isActive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                <Star className="h-3 w-3 fill-white" />
                {t('My Trip Hotel', '本趟主飯店', lang)}
              </span>
            )}
          </div>

          {/* Name & Japanese Name (Clickable to Google Maps!) */}
          <div>
            <a
              href={buildHotelGoogleMapsUrl(hotel)}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-start gap-1.5 text-base font-extrabold text-slate-900 hover:text-emerald-700 transition"
              title={t('Open Hotel in Google Maps', '點擊開啟飯店 Google Maps 位置', lang)}
            >
              <span className="group-hover:underline">
                <BilingualText text={hotel.name} lang={lang} />
              </span>
              <MapPin className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
            </a>
            <p className="text-xs font-bold text-slate-500 mt-0.5">{hotel.name.ja}</p>
            <a
              href={buildHotelGoogleMapsUrl(hotel)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-emerald-700 hover:underline"
            >
              {hotel.address.ja}
              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
            </a>
          </div>

          {/* Highlights */}
          <p className="text-xs text-slate-700 leading-relaxed">
            {getLocalized(hotel.highlights, lang)}
          </p>

          {/* Station, Check-in/out & Price placeholder */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
              <span>
                {station ? `${getLocalized(station.name, lang)} (${station.codes[0]})` : hotel.nearestStationId}
                {' · '}
                {hotel.recommendedExit} · {hotel.walkMinutes} min
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
              <span>
                In {hotel.checkInTime} / Out {hotel.checkOutTime}
              </span>
              <span className="font-bold text-slate-900">
                {getLocalized(hotel.priceRangePlaceholder, lang)}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              {getLocalized(hotel.maxGuestsNote, lang)}
            </p>
          </div>

          {/* Perks */}
          <div className="flex flex-wrap gap-1">
            {hotel.perks.map((perk) => (
              <span
                key={perk}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
              >
                {getLocalized(PERK_LABELS[perk], lang)}
              </span>
            ))}
          </div>

          {/* Pros & Caveats */}
          <div className="space-y-1 text-[11px]">
            {hotel.pros.map((pro, i) => (
              <p key={i} className="text-emerald-800">
                ✓ {getLocalized(pro, lang)}
              </p>
            ))}
            {hotel.caveats.map((cav, i) => (
              <p key={i} className="text-amber-800">
                ⚠ {getLocalized(cav, lang)}
              </p>
            ))}
          </div>
        </div>

        {/* Actions Footer */}
        <div className="space-y-2.5 border-t border-slate-100 pt-3">
          {/* Platform Comparison Links */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              {t('Compare Tax-Inclusive Totals (Opens New Tab — Verify Live)', '跨平台比價（開新視窗 — 請核對最新含稅價）', lang)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {HOTEL_PROVIDERS.map((pid) => {
                const provider = dataset.providers.find((p) => p.id === pid);
                if (!provider) return null;
                const url = externalSourceService.buildSearchUrl(
                  dataset.providers,
                  pid,
                  hotel.name.en,
                  { directUrlOverride: hotel.platformUrls[pid] }
                );
                return (
                  <a
                    key={pid}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-800 transition"
                  >
                    {lang === 'en' ? provider.name.en : provider.name.zh.split(' ')[0]}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Primary CTA row */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onSetActiveHotel(hotel.id)}
              disabled={isActive}
              className={`flex-1 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                isActive
                  ? 'bg-emerald-600 text-white cursor-default'
                  : 'bg-orange-600 text-white hover:bg-orange-500'
              }`}
            >
              {isActive
                ? t('✓ Active Trip Anchor', '✓ 已設為本趟主飯店', lang)
                : t('Set as My Trip Hotel', '設為本趟主飯店', lang)}
            </button>
            <button
              onClick={() =>
                onShowJapaneseCard({
                  title: hotel.name,
                  jaName: hotel.name.ja || hotel.name.en,
                  jaAddress: hotel.address.ja || hotel.address.en,
                  stationNote: `${station?.name.ja ?? ''} · ${hotel.recommendedExit}`,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-900 hover:text-white transition"
            >
              <CarTaxiFront className="h-3.5 w-3.5" />
              {t('Taxi Card', '日文地址卡', lang)}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {/* Module Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Building2 className="h-3.5 w-3.5" />
            MODULE C · HAKATA · NAKASU · TENJIN
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('Hotel Discovery, Comparison & Step-by-Step Booking Hub', '福岡選區比較、精選飯店與訂房實戰指南', lang)}
          </h2>
        </div>
        <SampleBadge lang={lang} />
      </div>

      {/* Multi-Platform Hotel Price Comparison Hub */}
      <HotelPriceComparator dataset={dataset} lang={lang} />

      {/* 1. Neighborhood Comparison Matrix */}
      <section className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">
          {t('Neighborhood Comparison Matrix (Hakata vs. Nakasu vs. Tenjin)', '三大住宿區域對比（博多 vs. 中洲運河城 vs. 天神）', lang)}
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {dataset.hotelsData.neighborhoods.map((nb) => (
            <div
              key={nb.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <BilingualText
                    text={nb.name}
                    lang={lang}
                    showJa
                    className="text-base font-extrabold text-slate-900"
                  />
                  <button
                    onClick={() => setAreaFilter(areaFilter === nb.id ? 'all' : nb.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      areaFilter === nb.id
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {areaFilter === nb.id ? t('Filtered', '已篩選', lang) : t('Filter', '只看這區', lang)}
                  </button>
                </div>
                <p className="text-xs font-semibold text-orange-700">
                  {getLocalized(nb.tagline, lang)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {nb.bestFor.map((b, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-900"
                    >
                      {getLocalized(b, lang)}
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5 text-xs text-slate-700 pt-1">
                  <p>
                    <strong>{t('Airport:', '機場：', lang)}</strong>{' '}
                    {getLocalized(nb.airportAccess, lang)}
                  </p>
                  <p>
                    <strong>{t('Day Trips:', '近郊：', lang)}</strong>{' '}
                    {getLocalized(nb.dayTripAccess, lang)}
                  </p>
                  <p>
                    <strong>{t('Dining/Night:', '美食夜生活：', lang)}</strong>{' '}
                    {getLocalized(nb.nightlifeDining, lang)}
                  </p>
                </div>
              </div>
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
                ⚠ {getLocalized(nb.caveat, lang)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Filterable Hotel Directory */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900">
              {t('Curated Hotel Directory', '精選飯店名單', lang)} ({filteredHotels.length}/
              {dataset.hotelsData.hotels.length})
            </h3>
            {(areaFilter !== 'all' ||
              budgetFilter !== 'all' ||
              profileFilter !== 'all' ||
              selectedPerks.length > 0) && (
              <button
                onClick={() => {
                  setAreaFilter('all');
                  setBudgetFilter('all');
                  setProfileFilter('all');
                  setSelectedPerks([]);
                }}
                className="text-xs font-bold text-orange-600 hover:underline"
              >
                {t('Clear Filters', '重設篩選', lang)}
              </button>
            )}
          </div>

          {/* Filter controls */}
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div>
              <label className="block font-bold text-slate-500 mb-1">
                {t('Area', '住宿區域', lang)}
              </label>
              <select
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value as typeof areaFilter)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold"
              >
                <option value="all">{t('All Areas', '全部區域', lang)}</option>
                <option value="hakata">{t('Hakata Station', '博多站周邊', lang)}</option>
                <option value="nakasu">{t('Nakasu / Canal City', '中洲・運河城', lang)}</option>
                <option value="tenjin">{t('Tenjin', '天神商圈', lang)}</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-500 mb-1">
                {t('Budget Tier', '預算等級', lang)}
              </label>
              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value as typeof budgetFilter)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold"
              >
                <option value="all">{t('All Budgets', '全部預算', lang)}</option>
                <option value="value">{t('Value', '平價高 CP', lang)}</option>
                <option value="mid-range">{t('Mid-range', '中價位質感', lang)}</option>
                <option value="splurge">{t('Splurge', '高檔奢華', lang)}</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-500 mb-1">
                {t('Traveler Profile', '旅客類型', lang)}
              </label>
              <select
                value={profileFilter}
                onChange={(e) => setProfileFilter(e.target.value as typeof profileFilter)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold"
              >
                <option value="all">{t('All Travelers', '不限族群', lang)}</option>
                <option value="solo">{t('Solo', '獨旅', lang)}</option>
                <option value="couple">{t('Couple / Duo', '情侶／雙人', lang)}</option>
                <option value="family">{t('Family', '親子家庭', lang)}</option>
                <option value="mobility-friendly">{t('Mobility-Friendly / Seniors', '長輩／無障礙友善', lang)}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs font-bold text-slate-500 mr-1">
              {t('Perks:', '設施篩選：', lang)}
            </span>
            {(Object.keys(PERK_LABELS) as HotelPerk[]).map((perk) => {
              const active = selectedPerks.includes(perk);
              return (
                <button
                  key={perk}
                  onClick={() => togglePerk(perk)}
                  className={`rounded-full px-3 py-1 text-xs font-bold border transition ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {getLocalized(PERK_LABELS[perk], lang)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredHotels.map(renderHotelCard)}
        </div>
      </section>

      {/* 3. Interactive Booking Checklist + Configurable Fukuoka Accommodation Tax Estimator */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Booking Checklist */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-slate-900">
              {t('Step-by-Step Hotel Booking Checklist', '福岡訂房實戰 6 步驟清單', lang)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('Check off each safeguard before locking your reservation.', '下訂前後逐項確認，避免隱藏稅費、小房踩雷與旺季溢價。', lang)}
            </p>
          </div>
          <div className="space-y-2.5">
            {dataset.guides.hotelBookingChecklist.map((step) => {
              const checked = !!dataset.checklistState[step.id];
              return (
                <div
                  key={step.id}
                  className={`rounded-xl border p-3 transition ${
                    checked ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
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
                    <div className="space-y-1 text-xs">
                      <BilingualText
                        text={step.title}
                        lang={lang}
                        className={`font-extrabold text-sm ${
                          checked ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      />
                      <BilingualText text={step.summary} lang={lang} className="text-slate-700" />
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {getLocalized(step.details, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Accommodation Tax Estimator + Email Templates */}
        <div className="space-y-6">
          <section className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-orange-600" />
                  {t('Fukuoka Accommodation Tax Estimator', '福岡市住宿稅試算器', lang)}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {getLocalized(dataset.guides.accommodationTaxConfig.effectiveNote, lang)}
                </p>
              </div>
              <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-mono text-slate-600">
                guides.json
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  {t('Room Base / Night (¥)', '每晚房價基準 (¥)', lang)}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={taxRoomRate}
                  onChange={(e) => setTaxRoomRate(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  {t('Guests', '入住人數', lang)}
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={taxGuests}
                  onChange={(e) => setTaxGuests(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  {t('Nights', '住宿晚數', lang)}
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={taxNights}
                  onChange={(e) => setTaxNights(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-bold"
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4 text-white grid sm:grid-cols-2 gap-3 items-center">
              <div>
                <p className="text-[11px] text-slate-300">
                  {t('Per-person base rate:', '每人每晚基準：', lang)} ¥
                  {taxEstimate.perPersonPerNightBaseYen.toLocaleString()}
                </p>
                <p className="text-xs font-bold text-orange-300 mt-0.5">
                  ¥{taxEstimate.taxPerPersonPerNightYen} / {t('person / night', '人 / 晚', lang)}{' '}
                  (City ¥{taxEstimate.cityPartPerPersonPerNightYen} + Pref ¥
                  {taxEstimate.prefecturalPartPerPersonPerNightYen})
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  {t('Estimated Tax at Check-In', '現場櫃檯預估總住宿稅', lang)}
                </p>
                <p className="text-2xl font-black text-amber-400 signage-pill">
                  ¥{taxEstimate.totalTaxYen.toLocaleString()}
                </p>
              </div>
            </div>

            <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
              ⚙ {getLocalized(dataset.guides.accommodationTaxConfig.editableNotice, lang)} (Verified:{' '}
              {dataset.guides.accommodationTaxConfig.lastVerifiedAt})
            </p>
          </section>

          {/* EN + JA Hotel Email Templates */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              {t('Copy-Paste Hotel Email Templates (EN + 日本語)', '飯店寄放行李／晚入住英日雙語通知信範本', lang)}
            </h3>
            <div className="space-y-3">
              {dataset.guides.hotelMessageTemplates.map((tpl) => {
                const combined = `Subject: ${tpl.subjectJa} / ${tpl.subjectEn}\n\n${tpl.bodyJa}\n\n---\n${tpl.bodyEn}`;
                return (
                  <div
                    key={tpl.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <BilingualText
                        text={tpl.title}
                        lang={lang}
                        className="text-xs font-extrabold text-slate-900"
                      />
                      <button
                        onClick={() => copyText(tpl.id, combined)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                      >
                        {copiedKey === tpl.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedKey === tpl.id
                          ? t('Copied!', '已複製！', lang)
                          : t('Copy EN + JP', '複製英日文', lang)}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap rounded-lg bg-white border border-slate-200 p-2.5 text-[11px] font-sans text-slate-700 max-h-36 overflow-y-auto">
                      {tpl.bodyJa}
                    </pre>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* 4. Personal Stay Tracker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {t('Personal Stay Tracker (Shortlist & Booked)', '個人住宿追蹤清單（候選／已訂房）', lang)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              {t(
                'Privacy notice: stored locally in your browser — never enter passport numbers or credit card details.',
                '隱私提醒：資料僅存於您的瀏覽器本機，請勿輸入護照號碼或信用卡卡號。',
                lang
              )}
            </p>
          </div>
          <button
            onClick={() => setShowAddStay((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {t('Add Stay Record', '新增住宿紀錄', lang)}
          </button>
        </div>

        {showAddStay && (
          <form
            onSubmit={handleCreateStay}
            className="grid gap-3 sm:grid-cols-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
          >
            <div>
              <label className="block font-bold mb-1">{t('Hotel', '飯店', lang)}</label>
              <select
                value={stayHotelId}
                onChange={(e) => setStayHotelId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              >
                {dataset.hotelsData.hotels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name.zh} / {h.name.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Status', '狀態', lang)}</label>
              <select
                value={stayStatus}
                onChange={(e) => setStayStatus(e.target.value as 'shortlist' | 'booked')}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              >
                <option value="shortlist">Shortlist / 候選</option>
                <option value="booked">Booked / 已訂房</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Platform', '訂房平台', lang)}</label>
              <select
                value={stayPlatform}
                onChange={(e) => setStayPlatform(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              >
                {HOTEL_PROVIDERS.map((pid) => (
                  <option key={pid} value={pid}>
                    {pid}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Check-In', '入住日', lang)}</label>
              <input
                type="date"
                value={stayCheckIn}
                onChange={(e) => setStayCheckIn(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Check-Out', '退房日', lang)}</label>
              <input
                type="date"
                value={stayCheckOut}
                onChange={(e) => setStayCheckOut(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Nightly Base (¥)', '每晚房價 (¥)', lang)}</label>
              <input
                type="number"
                value={stayNightlyYen}
                onChange={(e) => setStayNightlyYen(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Guests', '人數', lang)}</label>
              <input
                type="number"
                min={1}
                value={stayGuests}
                onChange={(e) => setStayGuests(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Room Type', '房型備註', lang)}</label>
              <input
                value={stayRoomType}
                onChange={(e) => setStayRoomType(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">{t('Cancel Deadline / Ref', '免費取消日 / 訂房號', lang)}</label>
              <div className="flex gap-1.5">
                <input
                  type="date"
                  value={stayCancelDate}
                  onChange={(e) => setStayCancelDate(e.target.value)}
                  className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-2"
                />
                <input
                  value={stayConfCode}
                  onChange={(e) => setStayConfCode(e.target.value)}
                  placeholder="Ref #"
                  className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-2"
                />
              </div>
            </div>
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddStay(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold"
              >
                {t('Cancel', '取消', lang)}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-orange-600 px-4 py-1.5 font-bold text-white hover:bg-orange-500"
              >
                {t('Save Stay', '儲存紀錄', lang)}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {dataset.hotelsData.stays.map((stay) => {
            const hotel = dataset.hotelsData.hotels.find((h) => h.id === stay.hotelId);
            const tax = calculateAccommodationTax({
              roomNightlyBaseYen: stay.nightlyBaseYen,
              guests: stay.guests,
              nights: stay.nights,
              tiers: dataset.guides.accommodationTaxConfig.tiers,
            });
            const roomSubtotal = stay.nightlyBaseYen * stay.nights;

            return (
              <div
                key={stay.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        onUpdateStay({
                          ...stay,
                          status: stay.status === 'booked' ? 'shortlist' : 'booked',
                        })
                      }
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        stay.status === 'booked'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {stay.status === 'booked' ? 'BOOKED ✓' : 'SHORTLIST'}
                    </button>
                    <span className="font-extrabold text-sm text-slate-900">
                      {hotel ? getLocalized(hotel.name, lang) : stay.hotelId}
                    </span>
                    <span className="font-mono rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[11px]">
                      {stay.platformId} · {stay.confirmationCode || '—'}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    {stay.checkInDate} → {stay.checkOutDate} ({stay.nights}n · {stay.guests} guests) ·{' '}
                    {stay.roomType}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t('Cancel by:', '免費取消期限：', lang)} {stay.cancellationDeadline || '—'} ·{' '}
                    {t('Verified:', '核對日期：', lang)} {stay.lastVerifiedAt}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-extrabold text-slate-900">
                      ¥{roomSubtotal.toLocaleString()} + ¥{tax.totalTaxYen.toLocaleString()}{' '}
                      <span className="text-[10px] font-normal text-slate-500">tax</span>
                    </p>
                    <p className="text-[11px] font-bold text-orange-700">
                      Total ¥{(roomSubtotal + tax.totalTaxYen).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteStay(stay.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete stay"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
