import React, { useEffect, useMemo, useState } from 'react';
import {
  Train,
  CreditCard,
  Accessibility,
  Briefcase,
  Lock,
  ExternalLink,
  MapPin,
  Building2,
  Map as MapIcon,
  CarTaxiFront,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { FukuokaTransitMap } from './FukuokaTransitMap';
import { SmartRoutePlanner } from './SmartRoutePlanner';
import { SuicaGuideSection } from '../toolkit/SuicaGuideSection';
import { BilingualText } from '../common/BilingualText';
import { SampleBadge } from '../common/SampleBadge';
import { getLocalized, t } from '../../logic/i18n';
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

  // Route preset handoff from Map or Itinerary
  const [fromStationId, setFromStationId] = useState<string>('st-fukuoka-airport');
  const [toStationId, setToStationId] = useState<string>(
    activeHotel?.nearestStationId || 'st-hakata'
  );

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

  const filteredExits = selectedStation?.exits ?? [];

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
            {t('Smart Route Planner, Subway Map & Passes', '智能路線規劃・福岡地鐵地圖與票券指南', lang)}
          </h2>
        </div>

        {/* Clean Segmented Sub-Tab Switcher (Eliminates vertical clutter!) */}
        <div
          className="grid grid-cols-3 w-full sm:w-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-xs"
          role="tablist"
        >
          {(
            [
              ['route', Sparkles, t('Smart Planner', '智能規劃路線', lang)],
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
      {/* SUB-TAB 1: SMART MULTI-MODAL ROUTE PLANNER (ANY 2 PLACES!)        */}
      {/* ================================================================= */}
      {subTab === 'route' && (
        <div className="space-y-5">
          <SmartRoutePlanner
            dataset={dataset}
            lang={lang}
            onShowJapaneseCard={onShowJapaneseCard}
            presetFromStationId={fromStationId}
            presetToStationId={toStationId}
          />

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
                  💳 {t('Subway ¥640 Credit Card Cap vs. JR & SUNQ Passes', '地鐵刷信用卡 ¥640 上限 vs. JR／SUNQ 周遊券攻略', lang)}
                </p>
                <p className="text-xs text-orange-800 mt-0.5">
                  {t('2026 verified pass prices & Golden Payment Rule', '2026 最新票價與最省錢刷卡教學', lang)}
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

          {/* First-Time Fukuoka Transit Pitfalls (Verified Dec 2026) */}
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/60 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-rose-950">
                🚨{' '}
                {t(
                  'First-Time Fukuoka Transit Traps — Verified Before You Go!',
                  '第一次去福岡最常犯的 3 大交通地雷（出發前必看・2026/12 已查證）',
                  lang
                )}
              </p>
              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                {t('VERIFIED FOR JAN 2027', '2027/1 行程適用', lang)}
              </span>
            </div>
            <div className="grid gap-2.5 md:grid-cols-3 text-xs">
              <div className="rounded-xl border border-rose-200 bg-white p-3 space-y-1">
                <p className="font-extrabold text-slate-900">
                  🚇 {t('1. Subway Is NOT at Int’l Terminal', '1. 機場地鐵站不在國際線', lang)}
                </p>
                <p className="text-slate-700 leading-relaxed">
                  {t(
                    'Fukuoka Airport Subway (K13) is in Domestic B2F only. From Int’l 1F, ride Berth #5 Free Shuttle (~10–15m + queue) to Domestic, OR take Direct Bus / Taxi.',
                    '地鐵「福岡空港站 (K13)」只在國內線 B2F！台灣抵達國際線要搭地鐵須先到 1F 5 號月台搭免費接駁車（車程 10–15 分＋排隊），或改搭直達巴士／計程車。',
                    lang
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-white p-3 space-y-1">
                <p className="font-extrabold text-slate-900">
                  🚌 {t('2. Hakata Direct Bus Is Cashless', '2. 直達博多巴士原則不收現金', lang)}
                </p>
                <p className="text-slate-700 leading-relaxed">
                  {t(
                    'Nishitetsu Cashless Trial (through Mar 2027) covers Hakata↔FUK Int’l, BRT & Dazaifu Tabito: tap IC/credit card on & off (¥380) or pre-buy ¥400 ticket (emergency cash only by telling driver).',
                    '西鐵完全無現金實證至 2027/3（涵蓋博多⇄機場國際線、BRT、太宰府旅人）：車上原則不投現，請上下車刷 IC 卡／信用卡（¥380）或先買 ¥400 票！',
                    lang
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-white p-3 space-y-1">
                <p className="font-extrabold text-slate-900">
                  🚄 {t('3. JR Kyushu Pass ≠ Kokura Shinkansen', '3. 有 JR 九州 PASS 也不能搭新幹線去小倉', lang)}
                </p>
                <p className="text-slate-700 leading-relaxed">
                  {t(
                    'Hakata–Kokura Shinkansen is JR WEST (Sanyo)! With JR Kyushu Pass on Day 3, take JR Sonic Express (~45m) or Rapid instead. (JR West / Nationwide Pass OK.)',
                    '博多–小倉新幹線屬「JR 西日本」！持 JR 九州 Pass（Day 3 去小倉／門司港）請改搭在來線特急「音速號 Sonic（約 45 分）」或快速。（JR 西日本／全日本 Pass 才可搭。）',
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

          {/* Dedicated Suica / IC Card Setup & Top-Up Guide */}
          {dataset.guides.suicaGuide && (
            <SuicaGuideSection
              guide={dataset.guides.suicaGuide}
              lang={lang}
              onShowJapaneseCard={onShowJapaneseCard}
            />
          )}
        </div>
      )}
    </div>
  );
};
