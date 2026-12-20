import React, { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  Search,
  Clock,
  ExternalLink,
  CarTaxiFront,
  CalendarCheck,
  CreditCard,
  Banknote,
  Smartphone,
  BookOpen,
  Tag,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  AppDataset,
  LanguageMode,
  NeighborhoodId,
  PaymentAcceptance,
  Place,
  PlaceCategory,
  PlaceTag,
  TimeSlot,
} from '../../types';
import { BilingualText } from '../common/BilingualText';
import { SampleBadge } from '../common/SampleBadge';
import { AddToItineraryPicker } from '../common/AddToItineraryPicker';
import { ShoppingCouponsSection } from '../external/ShoppingCouponsSection';
import {
  CATEGORY_LABELS,
  DAY_NAMES,
  getLocalized,
  NEIGHBORHOOD_LABELS,
  t,
  TAG_LABELS,
} from '../../logic/i18n';
import { externalSourceService } from '../../services/externalSourceService';
import { buildPlaceGoogleMapsUrl, GROUP_GOOGLE_MAPS_LIST_URL } from '../../logic/maps';
import type { JapaneseCardData } from '../common/JapaneseCardModal';

interface PlacesDirectoryProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onAddPlaceToItinerary: (placeId: string, dayId: string, slot?: TimeSlot) => void;
  onShowJapaneseCard: (card: JapaneseCardData) => void;
  onNavigateToItinerary?: (dayId: string) => void;
  navigationIntent?: {
    query?: string;
    nonce: number;
  } | null;
}

export const PlacesDirectory: React.FC<PlacesDirectoryProps> = ({
  dataset,
  lang,
  onAddPlaceToItinerary,
  onShowJapaneseCard,
  onNavigateToItinerary,
  navigationIntent,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | PlaceCategory>('all');
  const [neighborhoodFilter, setNeighborhoodFilter] = useState<'all' | NeighborhoodId>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentAcceptance>('all');
  const [selectedTags, setSelectedTags] = useState<PlaceTag[]>([]);
  const [targetDayId, setTargetDayId] = useState<string>(
    dataset.itinerary.days.find((d) => d.id === 'day-4')?.id ||
      dataset.itinerary.days[2]?.id ||
      dataset.itinerary.days[0]?.id ||
      'day-4'
  );
  const [showCoupons, setShowCoupons] = useState(false);

  useEffect(() => {
    if (!navigationIntent) return;
    setQuery(navigationIntent.query ?? '');
    setCategoryFilter('all');
    setNeighborhoodFilter('all');
    setSourceFilter('all');
    setPaymentFilter('all');
    setSelectedTags([]);
  }, [navigationIntent]);

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.places.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (neighborhoodFilter !== 'all' && p.neighborhood !== neighborhoodFilter) return false;
      if (sourceFilter !== 'all' && p.source.providerId !== sourceFilter) return false;
      if (paymentFilter !== 'all' && p.paymentMethod !== paymentFilter) return false;
      if (selectedTags.length > 0 && !selectedTags.every((tg) => p.tags.includes(tg))) {
        return false;
      }
      if (q) {
        const hay = `${p.name.en} ${p.name.zh} ${p.name.ja ?? ''} ${p.description.en} ${p.description.zh}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dataset.places, query, categoryFilter, neighborhoodFilter, sourceFilter, paymentFilter, selectedTags]);

  const toggleTag = (tg: PlaceTag) =>
    setSelectedTags((prev) =>
      prev.includes(tg) ? prev.filter((x) => x !== tg) : [...prev, tg]
    );

  const handleAdd = (place: Place, dayId: string, slot: TimeSlot) => {
    setTargetDayId(dayId);
    onAddPlaceToItinerary(place.id, dayId, slot);
  };

  const buildSocialQuery = (place: Place) => {
    const clean = (place.name.zh || place.name.en).split('（')[0].trim();
    const hasRegion = /福岡|博多|天神|日田|太宰府|柳川|由布院|糸島|中洲|藥院|九州/.test(clean);
    return hasRegion ? clean : `福岡 ${clean}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <MapPin className="h-3.5 w-3.5" />
            MODULE D · {dataset.places.length} PLACES & ESSENTIALS
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('Fukuoka Places, Food, Shopping & Day-Trip Directory', '福岡景點、美食、購物與近郊一日遊總覽', lang)}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={GROUP_GOOGLE_MAPS_LIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-600 hover:text-white transition"
          >
            <MapPin className="h-3.5 w-3.5" />
            {t('Our Google Maps List (24)', '我們的 Google Maps 清單 (24點)', lang)}
            <ExternalLink className="h-3 w-3" />
          </a>
          {dataset.guides.shoppingCoupons && dataset.guides.shoppingCoupons.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCoupons((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                showCoupons
                  ? 'border-rose-600 bg-rose-600 text-white'
                  : 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-600 hover:text-white'
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              {t(
                `Shopping Coupons (${dataset.guides.shoppingCoupons.length})`,
                `購物優惠券／折扣碼（${dataset.guides.shoppingCoupons.length} 家）`,
                lang
              )}
              {showCoupons ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
          <SampleBadge lang={lang} />
        </div>
      </div>

      {/* Expandable Fukuoka Shopping Coupons Drawer */}
      {showCoupons && dataset.guides.shoppingCoupons && (
        <ShoppingCouponsSection coupons={dataset.guides.shoppingCoupons} lang={lang} />
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search ramen, shrine, Dazaifu, 運河城...', '搜尋拉麵、屋台、太宰府、運河城...', lang)}
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
          >
            <option value="all">{t('All Categories', '全部分類', lang)}</option>
            {(Object.keys(CATEGORY_LABELS) as PlaceCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {getLocalized(CATEGORY_LABELS[cat], lang)}
              </option>
            ))}
          </select>

          <select
            value={neighborhoodFilter}
            onChange={(e) => setNeighborhoodFilter(e.target.value as typeof neighborhoodFilter)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
          >
            <option value="all">{t('All Neighborhoods', '全部區域', lang)}</option>
            {(['hakata', 'nakasu', 'tenjin', 'ohori-momochi', 'daytrip'] as NeighborhoodId[]).map(
              (nb) => (
                <option key={nb} value={nb}>
                  {getLocalized(NEIGHBORHOOD_LABELS[nb], lang)}
                </option>
              )
            )}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as typeof paymentFilter)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
          >
            <option value="all">{t('All Payments', '全部付款方式', lang)}</option>
            <option value="card-ok">💳 {t('Card OK', '可刷卡', lang)}</option>
            <option value="cash-only">💴 {t('Cash Only!', '僅收現金！', lang)}</option>
            <option value="cashless-only">📱 {t('Cashless Only!', '無現金(不收現)！', lang)}</option>
            <option value="free">🆓 {t('Free', '免費參觀', lang)}</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
          >
            <option value="all">{t('All Sources', '全部來源', lang)}</option>
            <option value="manual">{t('Curated / My Notes', '內建／我的筆記', lang)}</option>
            <option value="chictrip">ChicTrip 去趣</option>
            <option value="klook">Klook 客路</option>
            <option value="kkday">KKday</option>
          </select>
        </div>

        {/* Tags + Target Day Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(TAG_LABELS) as PlaceTag[]).map((tg) => {
              const active = selectedTags.includes(tg);
              const isSpotlight = tg === 'aot-merch' || tg === 'viral-hit' || tg === 'group-wishlist';
              return (
                <button
                  key={tg}
                  onClick={() => toggleTag(tg)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : isSpotlight
                        ? 'bg-orange-50 text-orange-900 border-orange-300 hover:border-orange-500'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {getLocalized(TAG_LABELS[tg], lang)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-500">
              {t('Default Day:', '預設天數：', lang)}
            </span>
            <select
              value={targetDayId}
              onChange={(e) => setTargetDayId(e.target.value)}
              className="rounded-lg border border-orange-300 bg-orange-50 px-2.5 py-1 font-bold text-orange-900"
            >
              {dataset.itinerary.days.map((d) => (
                <option key={d.id} value={d.id}>
                  Day {d.dayNumber} ({d.date})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Places Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredPlaces.map((place) => {
          const station = dataset.stations.find((s) => s.id === place.nearestStationId);
          const provider = dataset.providers.find((pr) => pr.id === place.source.providerId);

          return (
            <article
              key={place.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2.5">
                {/* Badges */}
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                      {getLocalized(CATEGORY_LABELS[place.category], lang)}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {getLocalized(NEIGHBORHOOD_LABELS[place.neighborhood], lang)}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                      {place.priceTier}
                    </span>
                    {place.paymentMethod === 'cash-only' && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 border border-rose-300 px-2 py-0.5 text-[10px] font-extrabold text-rose-800">
                        <Banknote className="h-3 w-3" />
                        {t('Cash Only', '僅收現金', lang)}
                      </span>
                    )}
                    {place.paymentMethod === 'cashless-only' && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-purple-100 border border-purple-300 px-2 py-0.5 text-[10px] font-extrabold text-purple-800">
                        <Smartphone className="h-3 w-3" />
                        {t('Cashless Only', '無現金(不收現)', lang)}
                      </span>
                    )}
                    {place.paymentMethod === 'card-ok' && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        <CreditCard className="h-3 w-3" />
                        {t('Card OK', '可刷卡', lang)}
                      </span>
                    )}
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: provider?.badgeColor ?? '#475569' }}
                  >
                    {provider ? provider.name.en : place.source.providerId}
                  </span>
                </div>

                {/* Title (Clickable to Google Maps!) */}
                <div>
                  <a
                    href={buildPlaceGoogleMapsUrl(place)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-1.5 text-base font-extrabold text-slate-900 hover:text-emerald-700 transition"
                    title={t('Open in Google Maps', '點擊開啟 Google Maps 導航', lang)}
                  >
                    <span className="group-hover:underline">
                      <BilingualText text={place.name} lang={lang} />
                    </span>
                    <MapPin className="h-4 w-4 text-emerald-600 shrink-0 mt-1 opacity-75 group-hover:opacity-100" />
                  </a>
                  {place.name.ja && (
                    <p className="text-xs font-semibold text-slate-500">{place.name.ja}</p>
                  )}
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {getLocalized(place.description, lang)}
                </p>

                {/* Logistics box */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-[11px] space-y-1 text-slate-700">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                    <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                    <span>
                      {station
                        ? `${getLocalized(station.name, lang)} (${station.codes[0]})`
                        : place.nearestStationId}
                      {place.recommendedExit ? ` · ${place.recommendedExit}` : ''} ·{' '}
                      {place.walkMinutes} min
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>
                      {getLocalized(place.openingHours.text, lang)} · ~{place.estimatedDurationMin}{' '}
                      min
                    </span>
                  </div>
                  {place.paymentNote && (
                    <p
                      className={`font-semibold ${
                        place.paymentMethod === 'cash-only'
                          ? 'text-rose-700'
                          : place.paymentMethod === 'cashless-only'
                            ? 'text-purple-700'
                            : 'text-emerald-800'
                      }`}
                    >
                      {place.paymentMethod === 'cash-only'
                        ? '💴 '
                        : place.paymentMethod === 'cashless-only'
                          ? '📱 '
                          : '💳 '}
                      {getLocalized(place.paymentNote, lang)}
                    </p>
                  )}
                  {place.closedDays.length > 0 && (
                    <p className="font-bold text-rose-700">
                      ⚠ {t('Closed:', '公休日：', lang)}{' '}
                      {place.closedDays.map((d) => getLocalized(DAY_NAMES[d], lang)).join(', ')}
                    </p>
                  )}
                  {place.reservationRequired && (
                    <p className="font-bold text-amber-800 flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" />
                      {t('Reservation Recommended / Required', '建議提前預約', lang)}
                    </p>
                  )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {place.tags.map((tg) => (
                    <span
                      key={tg}
                      className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                    >
                      #{getLocalized(TAG_LABELS[tg], lang)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Footer */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-start gap-1.5">
                  <div className="flex-1 min-w-0">
                    <AddToItineraryPicker
                      days={dataset.itinerary.days}
                      lang={lang}
                      defaultDayId={targetDayId}
                      onAdd={(dayId, slot) => handleAdd(place, dayId, slot)}
                      onViewDay={onNavigateToItinerary}
                    />
                  </div>
                  <button
                    onClick={() =>
                      onShowJapaneseCard({
                        title: place.name,
                        jaName: place.name.ja || place.name.en,
                        jaAddress: place.address.ja || place.address.en,
                        stationNote: station
                          ? `${station.name.ja ?? station.name.en} · ${place.recommendedExit ?? ''}`
                          : undefined,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-900 hover:text-white transition shrink-0"
                    title="Show Japanese Taxi Card"
                  >
                    <CarTaxiFront className="h-3.5 w-3.5" />
                    JP
                  </button>
                </div>

                {/* Curated Official Guides, Articles, YouTube Vlogs & Threads Posts */}
                <div className="flex flex-wrap items-center gap-1 text-[10px]">
                  <span className="inline-flex items-center gap-0.5 font-bold text-indigo-600 mr-0.5">
                    <BookOpen className="h-3 w-3" />
                    {t('Guides & Social:', '攻略／社群分享：', lang)}
                  </span>
                  {(place.externalLinks ?? [])
                    .filter((lnk) => lnk.url)
                    .map((lnk, idx) => (
                      <a
                        key={`${lnk.providerId}-${idx}`}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 font-bold text-indigo-800 hover:bg-indigo-600 hover:text-white transition"
                      >
                        {lnk.label ? getLocalized(lnk.label, lang) : lnk.providerId}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  <a
                    href={externalSourceService.buildSearchUrl(
                      dataset.providers,
                      'youtube',
                      buildSocialQuery(place)
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 rounded bg-red-50 border border-red-200 px-1.5 py-0.5 font-bold text-red-700 hover:bg-red-600 hover:text-white transition"
                  >
                    ▶ YouTube
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                  <a
                    href={externalSourceService.buildSearchUrl(
                      dataset.providers,
                      'threads',
                      buildSocialQuery(place)
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 rounded bg-slate-900 border border-slate-900 px-1.5 py-0.5 font-bold text-white hover:bg-slate-700 transition"
                  >
                    @ Threads
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                  <a
                    href={externalSourceService.buildSearchUrl(
                      dataset.providers,
                      'blog-reviews',
                      (place.name.zh || place.name.en).split('（')[0].trim()
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 rounded bg-violet-50 border border-violet-200 px-1.5 py-0.5 font-bold text-violet-800 hover:bg-violet-600 hover:text-white transition"
                  >
                    {place.category === 'food'
                      ? t('Food Blogs', '網友食記', lang)
                      : t('Traveler Reviews', '心得／遊記', lang)}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                  {place.category === 'food' && (
                    <a
                      href={externalSourceService.buildSearchUrl(
                        dataset.providers,
                        'tabelog',
                        (place.name.ja || place.name.en).split('（')[0].trim()
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 font-bold text-amber-800 hover:bg-amber-600 hover:text-white transition"
                    >
                      ⭐ Tabelog
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>

                {/* External Launchers (ChicTrip · Klook · KKday · Google Maps) */}
                <div className="flex flex-wrap items-center gap-1 text-[10px]">
                  <span className="font-bold text-slate-400 mr-0.5">
                    {t('Ideas / Tickets:', '票券／靈感：', lang)}
                  </span>
                  {(['chictrip', 'klook', 'kkday', 'google-maps'] as const).map((pid) => {
                    const pr = dataset.providers.find((x) => x.id === pid);
                    if (!pr) return null;
                    const url = externalSourceService.buildSearchUrl(
                      dataset.providers,
                      pid,
                      place.name.zh || place.name.en
                    );
                    return (
                      <a
                        key={pid}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700 hover:bg-orange-100 hover:text-orange-800"
                      >
                        {pid === 'google-maps' ? 'Maps' : pr.name.en}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
