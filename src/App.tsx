import React, { useEffect, useState } from 'react';
import {
  Plane,
  Train,
  Building2,
  MapPin,
  Calendar,
  Globe,
  Database,
  ClipboardPaste,
  Printer,
  Languages,
  Swords,
  NotebookPen,
  RefreshCw,
  Check,
  Utensils,
} from 'lucide-react';
import type {
  AppDataset,
  ExternalItem,
  Hotel,
  ItineraryItem,
  LanguageMode,
  Place,
  ProviderConfig,
  StayRecord,
  TimeSlot,
  TripJournalEntry,
} from './types';
import { storageService } from './services/storageService';
import {
  applyCompanionSyncPackage,
  decodeCompanionSyncInput,
  type CompanionSyncPackage,
} from './services/syncService';
import { getLocalized, t } from './logic/i18n';
import { FlightHub } from './components/flights/FlightHub';
import { TransitHub } from './components/transit/TransitHub';
import { HotelHub } from './components/hotels/HotelHub';
import { PlacesDirectory } from './components/places/PlacesDirectory';
import { ItineraryOrganizer } from './components/itinerary/ItineraryOrganizer';
import { SashaItineraryView } from './components/itinerary/SashaItineraryView';
import { ExternalHub } from './components/external/ExternalHub';
import { QuickCaptureDrawer } from './components/external/QuickCaptureDrawer';
import { DataManager } from './components/data-manager/DataManager';
import { AotPilgrimageHub } from './components/pilgrimage/AotPilgrimageHub';
import { JournalHub } from './components/journal/JournalHub';
import { PracticalToolkitHub } from './components/toolkit/PracticalToolkitHub';
import { SyncModal } from './components/common/SyncModal';
import { JapaneseCardModal, type JapaneseCardData } from './components/common/JapaneseCardModal';
import { PrintSnapshotView } from './components/common/PrintSnapshotView';

type TabId =
  | 'itinerary'
  | 'sasha'
  | 'flights'
  | 'transit'
  | 'hotels'
  | 'places'
  | 'external'
  | 'toolkit'
  | 'journal'
  | 'data'
  | 'pilgrimage';

const NAV_ITEMS: { id: TabId; icon: React.ComponentType<{ className?: string }>; en: string; zh: string }[] = [
  { id: 'itinerary', icon: Calendar, en: 'Itinerary', zh: '行程規劃' },
  { id: 'sasha', icon: Utensils, en: 'Pure Titan Fukuoka', zh: '無垢巨人遊福岡之旅' },
  { id: 'flights', icon: Plane, en: 'Flights', zh: '航班退稅' },
  { id: 'transit', icon: Train, en: 'Smart Transit', zh: '智能交通' },
  { id: 'hotels', icon: Building2, en: 'Hotels', zh: '飯店訂房' },
  { id: 'places', icon: MapPin, en: 'Places', zh: '景點美食' },
  { id: 'external', icon: Globe, en: 'Platforms', zh: '平台優惠' },
  { id: 'toolkit', icon: Languages, en: 'JP & Suica', zh: '日文西瓜卡' },
  { id: 'journal', icon: NotebookPen, en: 'Journal', zh: '紀錄心得' },
  { id: 'data', icon: Database, en: 'Data', zh: '資料管理' },
  { id: 'pilgrimage', icon: Swords, en: 'AoT Pilgrimage', zh: '巨人朝聖' },
];

const FONT_SCALES = [87.5, 100, 112.5, 125] as const;
const FONT_SCALE_STORAGE_KEY = 'fukuoka_font_scale_v1';

export default function App() {
  const [dataset, setDataset] = useState<AppDataset>(() => storageService.load());
  const [lang, setLang] = useState<LanguageMode>('bilingual');
  const [fontScaleIdx, setFontScaleIdx] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    const saved = Number(window.localStorage.getItem(FONT_SCALE_STORAGE_KEY));
    const idx = FONT_SCALES.indexOf(saved as (typeof FONT_SCALES)[number]);
    return idx === -1 ? 1 : idx;
  });
  const [activeTab, setActiveTab] = useState<TabId>('itinerary');
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [japaneseCard, setJapaneseCard] = useState<JapaneseCardData | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<string>('');
  const [incomingSyncPkg, setIncomingSyncPkg] = useState<CompanionSyncPackage | null>(null);
  const [syncAppliedNotice, setSyncAppliedNotice] = useState<string | null>(null);

  // Cross-tab navigation intents (so Itinerary cards & Day Briefing boxes link straight into Transit/Places/Flights)
  const [transitIntent, setTransitIntent] = useState<{
    subTab: 'route' | 'map' | 'passes';
    fromStationId?: string;
    toStationId?: string;
    nonce: number;
  } | null>(null);
  const [placesIntent, setPlacesIntent] = useState<{
    query?: string;
    nonce: number;
  } | null>(null);
  const [itineraryIntent, setItineraryIntent] = useState<{
    dayId?: string;
    nonce: number;
  } | null>(null);

  const navigateToItinerary = (dayId: string) => {
    setItineraryIntent({ dayId, nonce: Date.now() });
    setActiveTab('itinerary');
  };

  const navigateToTransit = (
    subTab: 'route' | 'map' | 'passes',
    fromStationId?: string,
    toStationId?: string
  ) => {
    setTransitIntent({ subTab, fromStationId, toStationId, nonce: Date.now() });
    setActiveTab('transit');
  };

  const navigateToPlaces = (query?: string) => {
    setPlacesIntent({ query, nonce: Date.now() });
    setActiveTab('places');
  };

  const navigateToFlights = () => {
    setActiveTab('flights');
  };

  useEffect(() => {
    const saved = storageService.save(dataset);
    if (saved) {
      const now = new Date();
      setLastSavedTime(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    }
  }, [dataset]);

  // Detect companion #sync=... URL hash on load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash && window.location.hash.includes('sync=')) {
      const { pkg } = decodeCompanionSyncInput(window.location.hash);
      if (pkg) {
        setIncomingSyncPkg(pkg);
      }
    }
  }, []);

  useEffect(() => {
    const scale = FONT_SCALES[fontScaleIdx] ?? 100;
    document.documentElement.style.fontSize = `${scale}%`;
    try {
      window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(scale));
    } catch {
      // ignore storage errors
    }
  }, [fontScaleIdx]);

  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  // Handlers
  const handleToggleChecklist = (stepId: string) => {
    setDataset((prev) => ({
      ...prev,
      checklistState: {
        ...prev.checklistState,
        [stepId]: !prev.checklistState[stepId],
      },
    }));
  };

  const handleUpdateFlightRef = (flightId: string, newRef: string) => {
    setDataset((prev) => ({
      ...prev,
      flights: prev.flights.map((f) =>
        f.id === flightId ? { ...f, bookingReference: newRef } : f
      ),
    }));
  };

  const handleSetActiveHotel = (hotelId: string) => {
    setDataset((prev) => ({
      ...prev,
      hotelsData: { ...prev.hotelsData, activeHotelId: hotelId },
      itinerary: {
        ...prev.itinerary,
        hotelId,
        days: prev.itinerary.days.map((d) => ({
          ...d,
          items: d.items.map((it) => (it.kind === 'hotel' ? { ...it, hotelId } : it)),
        })),
      },
    }));
  };

  const handleAddStay = (stay: StayRecord) => {
    setDataset((prev) => ({
      ...prev,
      hotelsData: { ...prev.hotelsData, stays: [stay, ...prev.hotelsData.stays] },
    }));
  };

  const handleUpdateStay = (stay: StayRecord) => {
    setDataset((prev) => ({
      ...prev,
      hotelsData: {
        ...prev.hotelsData,
        stays: prev.hotelsData.stays.map((s) => (s.id === stay.id ? stay : s)),
      },
    }));
  };

  const handleDeleteStay = (stayId: string) => {
    setDataset((prev) => ({
      ...prev,
      hotelsData: {
        ...prev.hotelsData,
        stays: prev.hotelsData.stays.filter((s) => s.id !== stayId),
      },
    }));
  };

  const handleUpdateDayItems = (dayId: string, newItems: ItineraryItem[]) => {
    setDataset((prev) => ({
      ...prev,
      itinerary: {
        ...prev.itinerary,
        days: prev.itinerary.days.map((d) => (d.id === dayId ? { ...d, items: newItems } : d)),
      },
    }));
  };

  const handleMoveItemToDay = (fromDayId: string, itemId: string, toDayId: string) => {
    if (fromDayId === toDayId) return;
    setDataset((prev) => {
      const sourceDay = prev.itinerary.days.find((d) => d.id === fromDayId);
      const item = sourceDay?.items.find((i) => i.id === itemId);
      if (!item) return prev;
      return {
        ...prev,
        itinerary: {
          ...prev.itinerary,
          days: prev.itinerary.days.map((d) => {
            if (d.id === fromDayId) {
              return { ...d, items: d.items.filter((i) => i.id !== itemId) };
            }
            if (d.id === toDayId) {
              return { ...d, items: [...d.items, item] };
            }
            return d;
          }),
        },
      };
    });
  };

  const handleAddPlaceToDay = (placeId: string, dayId: string, slot: TimeSlot = 'afternoon') => {
    const place = dataset.places.find((p) => p.id === placeId);
    const newItem: ItineraryItem = {
      id: `it-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'place',
      slot,
      durationMin: place?.estimatedDurationMin ?? 75,
      placeId,
    };
    setDataset((prev) => ({
      ...prev,
      itinerary: {
        ...prev.itinerary,
        days: prev.itinerary.days.map((d) =>
          d.id === dayId ? { ...d, items: [...d.items, newItem] } : d
        ),
      },
    }));
  };

  const handleAddExternalToDay = (externalId: string, dayId: string) => {
    const newItem: ItineraryItem = {
      id: `it-ext-${Date.now()}`,
      kind: 'external',
      slot: 'morning',
      durationMin: 180,
      externalItemId: externalId,
    };
    setDataset((prev) => ({
      ...prev,
      itinerary: {
        ...prev.itinerary,
        days: prev.itinerary.days.map((d) =>
          d.id === dayId ? { ...d, items: [...d.items, newItem] } : d
        ),
      },
    }));
  };

  const handleSavePlace = (place: Place, alsoAddToDayId?: string) => {
    setDataset((prev) => {
      const nextDays = alsoAddToDayId
        ? prev.itinerary.days.map((d) =>
            d.id === alsoAddToDayId
              ? {
                  ...d,
                  items: [
                    ...d.items,
                    {
                      id: `it-qc-${Date.now()}`,
                      kind: 'place' as const,
                      slot: 'afternoon' as const,
                      durationMin: place.estimatedDurationMin,
                      placeId: place.id,
                    },
                  ],
                }
              : d
          )
        : prev.itinerary.days;

      return {
        ...prev,
        places: [place, ...prev.places],
        itinerary: { ...prev.itinerary, days: nextDays },
      };
    });
  };

  const handleSaveHotel = (hotel: Hotel) => {
    setDataset((prev) => ({
      ...prev,
      hotelsData: {
        ...prev.hotelsData,
        hotels: [hotel, ...prev.hotelsData.hotels],
      },
    }));
  };

  const handleSaveExternal = (item: ExternalItem, alsoAddToDayId?: string) => {
    setDataset((prev) => ({
      ...prev,
      externalItems: [item, ...prev.externalItems],
      itinerary: alsoAddToDayId
        ? {
            ...prev.itinerary,
            days: prev.itinerary.days.map((d) =>
              d.id === alsoAddToDayId
                ? {
                    ...d,
                    items: [
                      ...d.items,
                      {
                        id: `it-ext-qc-${Date.now()}`,
                        kind: 'external',
                        slot: 'morning',
                        durationMin: 180,
                        externalItemId: item.id,
                      },
                    ],
                  }
                : d
            ),
          }
        : prev.itinerary,
    }));
  };

  const handleUpdateExternal = (item: ExternalItem) => {
    setDataset((prev) => ({
      ...prev,
      externalItems: prev.externalItems.map((e) => (e.id === item.id ? item : e)),
    }));
  };

  const handleDeleteExternal = (id: string) => {
    setDataset((prev) => ({
      ...prev,
      externalItems: prev.externalItems.filter((e) => e.id !== id),
    }));
  };

  const handleAddProvider = (provider: ProviderConfig) => {
    setDataset((prev) => ({
      ...prev,
      providers: [...prev.providers, provider],
    }));
  };

  const handleResetSeed = () => {
    setDataset(storageService.reset());
  };

  const handleApplySyncPackage = (pkg: CompanionSyncPackage) => {
    setDataset((prev) => applyCompanionSyncPackage(prev, pkg));
    setIncomingSyncPkg(null);
    setSyncAppliedNotice(
      `✓ 已同步「${pkg.updatedBy}」的最新行程與心得並永久儲存！`
    );
    setTimeout(() => setSyncAppliedNotice(null), 5000);
    if (typeof window !== 'undefined' && window.location.hash.includes('sync=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleAddJournalEntry = (entry: TripJournalEntry) => {
    setDataset((prev) => ({
      ...prev,
      journalEntries: [entry, ...(prev.journalEntries ?? [])],
    }));
  };

  const handleUpdateJournalEntry = (entry: TripJournalEntry) => {
    setDataset((prev) => ({
      ...prev,
      journalEntries: (prev.journalEntries ?? []).map((e) => (e.id === entry.id ? entry : e)),
    }));
  };

  const handleDeleteJournalEntry = (id: string) => {
    setDataset((prev) => ({
      ...prev,
      journalEntries: (prev.journalEntries ?? []).filter((e) => e.id !== id),
    }));
  };

  const handleUpdateSharedMemo = (memo: string) => {
    setDataset((prev) => ({
      ...prev,
      sharedMemo: memo,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col cat-paw-page-bg text-slate-900 pb-20 md:pb-8">
      {/* Persistent Japanese Transit Signage Top Header */}
      <header className="sticky top-0 z-40 border-b-2 border-slate-900 bg-white/95 backdrop-blur-md no-print">
        {/* Thin Fukuoka 3-line subway color bar */}
        <div className="grid grid-cols-3 h-1.5">
          <div className="bg-[#EA580C]" />
          <div className="bg-[#2563EB]" />
          <div className="bg-[#15803D]" />
        </div>

        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white font-black text-sm tracking-tighter">
              FUK
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                  FUKUOKA GO
                </h1>
                <span className="hidden sm:inline-block rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-800">
                  台灣 ↔ 福岡
                </span>
              </div>
              {activeHotel && (
                <button
                  onClick={() => setActiveTab('hotels')}
                  className="text-[11px] font-semibold text-slate-500 hover:text-orange-600 truncate max-w-[200px] sm:max-w-xs block text-left"
                >
                  🏨 {getLocalized(activeHotel.name, lang)}
                </button>
              )}
            </div>
          </div>

          {/* Right Controls: Font Size + Language Mode Switcher + Quick Capture + Offline Snapshot */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Global Font Size Zoom Controls (A- / 100% / A+) */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-100 p-0.5 text-[11px] font-extrabold"
              role="group"
              aria-label={t('Font Size', '字體大小調整', lang)}
            >
              <button
                onClick={() => setFontScaleIdx((i) => Math.max(0, i - 1))}
                disabled={fontScaleIdx === 0}
                className="rounded-lg px-2 py-1 text-slate-700 hover:bg-white hover:text-slate-950 disabled:opacity-35 transition"
                title={t('Decrease font size', '縮小字體', lang)}
              >
                A-
              </button>
              <button
                onClick={() => setFontScaleIdx(1)}
                className="rounded-lg px-1.5 py-1 font-mono text-[10px] text-slate-600 hover:bg-white hover:text-slate-950 transition"
                title={t('Reset font size to 100%', '重設為標準字體 (100%)', lang)}
              >
                {Math.round(FONT_SCALES[fontScaleIdx])}%
              </button>
              <button
                onClick={() => setFontScaleIdx((i) => Math.min(FONT_SCALES.length - 1, i + 1))}
                disabled={fontScaleIdx === FONT_SCALES.length - 1}
                className="rounded-lg px-2 py-1 text-slate-700 hover:bg-white hover:text-slate-950 disabled:opacity-35 transition"
                title={t('Increase font size', '放大字體', lang)}
              >
                A+
              </button>
            </div>

            {/* Persistent 3-Mode Bilingual Switcher */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-100 p-0.5 text-[11px] font-extrabold"
              role="group"
              aria-label="Language Switcher"
            >
              <Languages className="h-3.5 w-3.5 text-slate-500 mx-1.5 hidden sm:block" />
              {(
                [
                  ['en', 'EN'],
                  ['zh', '繁體中文'],
                  ['bilingual', 'EN+中文'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  onClick={() => setLang(mode)}
                  className={`rounded-lg px-2 sm:px-2.5 py-1 transition ${
                    lang === mode
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {lastSavedTime && (
              <span
                className="hidden xl:inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800"
                title={t('Auto-saved locally — survives refresh!', '已自動儲存於本機，重新整理不會消失', lang)}
              >
                <Check className="h-3.5 w-3.5" />
                {t(`Saved ${lastSavedTime}`, `已儲存 ${lastSavedTime}`, lang)}
              </span>
            )}

            <button
              onClick={() => setSyncModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-2.5 sm:px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-600 transition"
              title={t('Sync edits & journal with companions', '一鍵複製同步連結給旅伴', lang)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('Sync', '同步旅伴', lang)}</span>
            </button>

            <button
              onClick={() => setQuickCaptureOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-2.5 sm:px-3 py-1.5 text-xs font-extrabold text-white hover:bg-orange-500 transition"
              title="Paste ChicTrip / Klook / KKday / Booking URL"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('Quick Capture', '快速擷取', lang)}</span>
            </button>

            <button
              onClick={() => setPrintOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
              title="Offline Printable Snapshot"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">{t('Offline Print', '離線列印', lang)}</span>
            </button>
          </div>
        </div>

        {/* Desktop Primary Module Navigation */}
        <nav className="hidden md:block border-t border-slate-200 bg-slate-50/90">
          <div className="mx-auto max-w-7xl px-6 flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map(({ id, icon: Icon, en, zh }) => {
              const active = activeTab === id;
              const isAot = id === 'pilgrimage';
              const isSasha = id === 'sasha';
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-extrabold transition shrink-0 ${
                    active
                      ? isAot
                        ? 'border-emerald-700 text-emerald-950 bg-emerald-50/70'
                        : isSasha
                          ? 'border-amber-600 text-amber-950 bg-amber-50/80'
                          : 'border-orange-600 text-slate-950 bg-white'
                      : isAot
                        ? 'border-transparent text-emerald-800 hover:text-emerald-950 hover:bg-emerald-50/50'
                        : isSasha
                          ? 'border-transparent text-amber-800 hover:text-amber-950 hover:bg-amber-50/60'
                          : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? isAot
                          ? 'text-emerald-700'
                          : isSasha
                            ? 'text-amber-700'
                            : 'text-orange-600'
                        : isAot
                          ? 'text-emerald-600'
                          : isSasha
                            ? 'text-amber-600'
                            : 'text-slate-400'
                    }`}
                  />
                  <span>{t(en, zh, lang)}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Incoming Companion Sync Link Banner */}
      {incomingSyncPkg && (
        <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 pt-3 no-print">
          <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-3.5 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs sm:text-sm">
              <p className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-emerald-700" />
                {t(
                  `Sync update shared by ${incomingSyncPkg.updatedBy}!`,
                  `收到旅伴「${incomingSyncPkg.updatedBy}」分享的最新行程與心得同步！`,
                  lang
                )}
              </p>
              <p className="text-xs text-emerald-800">
                {t(
                  `Includes ${incomingSyncPkg.itinerary.days.reduce((s, d) => s + d.items.length, 0)} stops & ${incomingSyncPkg.journalEntries.length} journal notes (your own notes will be merged safely).`,
                  `包含 ${incomingSyncPkg.itinerary.days.reduce((s, d) => s + d.items.length, 0)} 個行程站點與 ${incomingSyncPkg.journalEntries.length} 則紀錄心得（會智慧合併，不覆蓋你自己的筆記！）。`,
                  lang
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleApplySyncPackage(incomingSyncPkg)}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 transition"
              >
                {t('Apply & Save Sync', '一鍵套用並永久儲存', lang)}
              </button>
              <button
                onClick={() => {
                  setIncomingSyncPkg(null);
                  window.history.replaceState(
                    null,
                    '',
                    window.location.pathname + window.location.search
                  );
                }}
                className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                {t('Dismiss', '略過', lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {syncAppliedNotice && (
        <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 pt-3 no-print">
          <div className="rounded-xl border border-emerald-300 bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm">
            {syncAppliedNotice}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 sm:px-6 py-5 sm:py-6 no-print">
        {activeTab === 'itinerary' && (
          <ItineraryOrganizer
            dataset={dataset}
            lang={lang}
            onUpdateDayItems={handleUpdateDayItems}
            onMoveItemToDay={handleMoveItemToDay}
            onAddPlaceToDay={handleAddPlaceToDay}
            onAddExternalToDay={handleAddExternalToDay}
            onShowJapaneseCard={setJapaneseCard}
            onNavigateToTransit={navigateToTransit}
            onNavigateToPlaces={navigateToPlaces}
            onNavigateToFlights={navigateToFlights}
            onAddJournalEntry={handleAddJournalEntry}
            onOpenJournalTab={() => setActiveTab('journal')}
            navigationIntent={itineraryIntent}
          />
        )}
        {activeTab === 'sasha' && (
          <SashaItineraryView
            dataset={dataset}
            lang={lang}
            onNavigateToItinerary={navigateToItinerary}
            onOpenPrintView={() => setPrintOpen(true)}
          />
        )}
        {activeTab === 'flights' && (
          <FlightHub
            dataset={dataset}
            lang={lang}
            onToggleChecklist={handleToggleChecklist}
            onUpdateFlightRef={handleUpdateFlightRef}
            onShowJapaneseCard={setJapaneseCard}
          />
        )}
        {activeTab === 'transit' && (
          <TransitHub
            dataset={dataset}
            lang={lang}
            onShowJapaneseCard={setJapaneseCard}
            navigationIntent={transitIntent}
          />
        )}
        {activeTab === 'hotels' && (
          <HotelHub
            dataset={dataset}
            lang={lang}
            onSetActiveHotel={handleSetActiveHotel}
            onToggleChecklist={handleToggleChecklist}
            onShowJapaneseCard={setJapaneseCard}
            onAddStay={handleAddStay}
            onUpdateStay={handleUpdateStay}
            onDeleteStay={handleDeleteStay}
          />
        )}
        {activeTab === 'places' && (
          <PlacesDirectory
            dataset={dataset}
            lang={lang}
            onAddPlaceToItinerary={handleAddPlaceToDay}
            onShowJapaneseCard={setJapaneseCard}
            onNavigateToItinerary={navigateToItinerary}
            navigationIntent={placesIntent}
          />
        )}
        {activeTab === 'external' && (
          <ExternalHub
            dataset={dataset}
            lang={lang}
            onOpenQuickCapture={() => setQuickCaptureOpen(true)}
            onUpdateExternalItem={handleUpdateExternal}
            onDeleteExternalItem={handleDeleteExternal}
          />
        )}
        {activeTab === 'toolkit' && (
          <PracticalToolkitHub
            dataset={dataset}
            lang={lang}
            onShowJapaneseCard={setJapaneseCard}
          />
        )}
        {activeTab === 'journal' && (
          <JournalHub
            dataset={dataset}
            lang={lang}
            onAddEntry={handleAddJournalEntry}
            onUpdateEntry={handleUpdateJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
            onUpdateSharedMemo={handleUpdateSharedMemo}
            onOpenSyncModal={() => setSyncModalOpen(true)}
          />
        )}
        {activeTab === 'data' && (
          <DataManager
            dataset={dataset}
            lang={lang}
            onReplaceDataset={setDataset}
            onResetSeed={handleResetSeed}
            onOpenPrintView={() => setPrintOpen(true)}
            onAddPlace={(p) => handleSavePlace(p)}
            onAddProvider={handleAddProvider}
          />
        )}
        {activeTab === 'pilgrimage' && (
          <AotPilgrimageHub
            dataset={dataset}
            lang={lang}
            onToggleChecklist={handleToggleChecklist}
            onShowJapaneseCard={setJapaneseCard}
            onAddPlaceToItinerary={handleAddPlaceToDay}
            onNavigateToItinerary={navigateToItinerary}
            onNavigateToTransit={navigateToTransit}
            onNavigateToPlaces={navigateToPlaces}
          />
        )}
      </main>

      {/* Mobile-First Bottom Navigation Bar (Scrollable so all 9 tabs stay crisp & tappable) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden no-print">
        <div className="flex overflow-x-auto">
          {NAV_ITEMS.map(({ id, icon: Icon, en, zh }) => {
            const active = activeTab === id;
            const isAot = id === 'pilgrimage';
            const isSasha = id === 'sasha';
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 min-w-[54px] flex flex-col items-center justify-center py-2 text-[9px] font-bold transition shrink-0 ${
                  active
                    ? isAot
                      ? 'text-emerald-700'
                      : isSasha
                        ? 'text-amber-700'
                        : 'text-orange-600'
                    : isAot
                      ? 'text-emerald-700/80'
                      : isSasha
                        ? 'text-amber-700/80'
                        : 'text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4 mb-0.5" />
                <span className="truncate max-w-full px-0.5">
                  {lang === 'en'
                    ? isAot
                      ? 'AoT'
                      : isSasha
                        ? 'Titan'
                        : en.split(' ')[0]
                    : isSasha
                      ? '無垢巨人'
                      : zh.slice(0, 2)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Drawers */}
      <SyncModal
        open={syncModalOpen}
        dataset={dataset}
        lang={lang}
        onClose={() => setSyncModalOpen(false)}
        onApplySync={handleApplySyncPackage}
      />

      <QuickCaptureDrawer
        open={quickCaptureOpen}
        dataset={dataset}
        lang={lang}
        onClose={() => setQuickCaptureOpen(false)}
        onSavePlace={handleSavePlace}
        onSaveHotel={handleSaveHotel}
        onSaveExternal={handleSaveExternal}
      />

      <JapaneseCardModal
        card={japaneseCard}
        lang={lang}
        onClose={() => setJapaneseCard(null)}
      />

      {printOpen && (
        <PrintSnapshotView
          dataset={dataset}
          lang={lang}
          onClose={() => setPrintOpen(false)}
        />
      )}
    </div>
  );
}
