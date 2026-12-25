import type { AppDataset } from '../types';
import { getSeedDataset } from '../data/seedData';
import { validateDataset } from './schemaValidator';

/**
 * Storage Repository Interface
 * Decoupled so localStorage can be swapped for Supabase, Firebase, or Google Sheets
 * later without touching any UI components.
 */
export interface TravelStorageRepository {
  load(): AppDataset;
  save(dataset: AppDataset): boolean;
  reset(): AppDataset;
  exportJson(dataset: AppDataset): string;
  importJson(
    rawJson: string,
    current: AppDataset,
    mode: 'merge' | 'replace'
  ): { dataset: AppDataset; errors: string[]; warnings: string[] };
}

/**
 * PERMANENT storage key — NEVER rename this on future content updates!
 * Instead, load() non-destructively merges new seed catalog items (places, stations,
 * coupons, providers) into the user's saved edits so refreshes & deployments NEVER
 * erase user itinerary adjustments, hotel choices, checklists, or journal entries.
 */
const PERMANENT_STORAGE_KEY = 'fukuoka_travel_companion_persistent_v1';

// Legacy keys checked once if PERMANENT_STORAGE_KEY does not exist yet
const LEGACY_KEYS = [
  'fukuoka_travel_companion_v14_gmaps_wishlist',
  'fukuoka_travel_companion_v13_day1_evening_only',
  'fukuoka_travel_companion_v12_coupons',
  'fukuoka_travel_companion_v11_yt_threads_aot',
  'fukuoka_travel_companion_v10_paths_to_liberty',
];

function mergeById<T extends { id: string }>(base: T[], incoming?: T[]): T[] {
  if (!Array.isArray(incoming)) return base;
  const map = new Map<string, T>();
  base.forEach((item) => map.set(item.id, item));
  incoming.forEach((item) => {
    if (item && typeof item.id === 'string') {
      map.set(item.id, item);
    }
  });
  return Array.from(map.values());
}

/**
 * Keeps all user items (preserving user edits) while appending any newly added
 * seed catalog items whose IDs don't exist in the user's saved array yet.
 */
function mergeNewSeedIntoUser<T extends { id: string }>(userItems: T[] | undefined, seedItems: T[]): T[] {
  if (!Array.isArray(userItems) || userItems.length === 0) return seedItems;
  const existingIds = new Set(userItems.map((i) => i.id));
  const newFromSeed = seedItems.filter((s) => !existingIds.has(s.id));
  return [...userItems, ...newFromSeed];
}

export class LocalStorageTravelRepository implements TravelStorageRepository {
  private readonly key: string;

  constructor(key = PERMANENT_STORAGE_KEY) {
    this.key = key;
  }

  load(): AppDataset {
    const seed = getSeedDataset();
    if (typeof window === 'undefined' || !window.localStorage) {
      return seed;
    }
    try {
      let raw = window.localStorage.getItem(this.key);
      let migratedFromLegacy = false;

      if (!raw) {
        for (const legacyKey of LEGACY_KEYS) {
          const legacyRaw = window.localStorage.getItem(legacyKey);
          if (legacyRaw) {
            raw = legacyRaw;
            migratedFromLegacy = true;
            break;
          }
        }
      }

      if (!raw) return seed;

      const parsed = JSON.parse(raw) as Partial<AppDataset>;
      const check = validateDataset(parsed);
      if (!check.valid) {
        return seed;
      }

      // Sync built-in station SVG map coordinates & append any newly added stations (e.g. st-mojiko)
      const seedStationMapPos = new Map(seed.stations.map((s) => [s.id, s.mapPos]));
      const mergedStations = mergeNewSeedIntoUser(parsed.stations, seed.stations).map((st) => ({
        ...st,
        mapPos: seedStationMapPos.get(st.id) ?? st.mapPos,
      }));

      // Sync built-in transit lines (keeping updated stationIds like Mojiko on JR Kyushu)
      const seedLineMap = new Map(seed.transitLines.map((l) => [l.id, l]));
      const mergedLines = mergeNewSeedIntoUser(parsed.transitLines, seed.transitLines).map((ln) => {
        const sl = seedLineMap.get(ln.id);
        return sl ? { ...ln, stationIds: sl.stationIds } : ln;
      });

      // Preserve user's flight booking references while keeping latest seed flight schedules
      const savedFlightRefMap = new Map(
        (parsed.flights ?? []).map((f) => [f.id, f.bookingReference])
      );
      const mergedFlights = mergeNewSeedIntoUser(parsed.flights, seed.flights).map((f) => ({
        ...f,
        bookingReference: savedFlightRefMap.get(f.id) || f.bookingReference,
      }));

      // Merge new seed places without deleting user-added or customized places
      const seedPlaceMap = new Map(seed.places.map((p) => [p.id, p]));
      const mergedPlaces = mergeNewSeedIntoUser(parsed.places, seed.places).map((p) => {
        const sp = seedPlaceMap.get(p.id);
        if (!sp) return p;
        // Enrich missing tags/externalLinks on built-in seed places while preserving user personalNotes
        return {
          ...sp,
          ...p,
          tags: Array.from(new Set([...(p.tags ?? []), ...(sp.tags ?? [])])),
          externalLinks:
            p.externalLinks && p.externalLinks.length > 0 ? p.externalLinks : sp.externalLinks,
        };
      });

      const isOfficialDocSyncUpgrade = parsed.version !== seed.version;

      const shouldUpgradeDefaultHotel =
        isOfficialDocSyncUpgrade &&
        parsed.hotelsData?.activeHotelId === 'hotel-blossom-hakata-central';
      const resolvedActiveHotelId = shouldUpgradeDefaultHotel
        ? seed.hotelsData.activeHotelId
        : parsed.hotelsData?.activeHotelId ?? seed.hotelsData.activeHotelId;
      const resolvedStays = (parsed.hotelsData?.stays ?? seed.hotelsData.stays).map((s) =>
        shouldUpgradeDefaultHotel &&
        s.id === 'stay-sample-1' &&
        s.hotelId === 'hotel-blossom-hakata-central' &&
        s.confirmationCode === 'PENDING-ADD-HOTEL'
          ? seed.hotelsData.stays[0] ?? s
          : s
      );

      const merged: AppDataset = {
        ...seed,
        ...parsed,
        version: seed.version,
        flights: mergedFlights,
        stations: mergedStations,
        transitLines: mergedLines,
        places: mergedPlaces,
        providers: mergeNewSeedIntoUser(parsed.providers, seed.providers),
        externalItems: parsed.externalItems ?? seed.externalItems,
        hotelsData: {
          ...seed.hotelsData,
          ...(parsed.hotelsData ?? {}),
          activeHotelId: resolvedActiveHotelId,
          hotels: mergeNewSeedIntoUser(parsed.hotelsData?.hotels, seed.hotelsData.hotels),
          stays: resolvedStays,
        },
        // Keep user's customized itinerary on normal refreshes; refresh from Path to Liberty only when official doc version upgrades
        itinerary:
          !isOfficialDocSyncUpgrade && parsed.itinerary
            ? {
                ...seed.itinerary,
                ...parsed.itinerary,
                days:
                  Array.isArray(parsed.itinerary.days) && parsed.itinerary.days.length > 0
                    ? parsed.itinerary.days
                    : seed.itinerary.days,
              }
            : {
                ...seed.itinerary,
                hotelId: resolvedActiveHotelId,
              },
        // Keep latest static guide additions (e.g. coupons, Suica, JP phrases, Path to Liberty links)
        guides: {
          ...(parsed.guides ?? {}),
          ...seed.guides,
        },
        checklistState: {
          ...(parsed.checklistState ?? {}),
        },
        journalEntries:
          Array.isArray(parsed.journalEntries) ? parsed.journalEntries : seed.journalEntries ?? [],
        sharedMemo:
          typeof parsed.sharedMemo === 'string' && parsed.sharedMemo.trim()
            ? parsed.sharedMemo
            : seed.sharedMemo ?? '',
      };

      if (migratedFromLegacy || isOfficialDocSyncUpgrade) {
        this.save(merged);
      }

      return merged;
    } catch {
      return seed;
    }
  }

  save(dataset: AppDataset): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(dataset));
      return true;
    } catch {
      return false;
    }
  }

  reset(): AppDataset {
    const seed = getSeedDataset();
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(this.key);
      for (const legacyKey of LEGACY_KEYS) {
        window.localStorage.removeItem(legacyKey);
      }
    }
    return seed;
  }

  exportJson(dataset: AppDataset): string {
    return JSON.stringify(dataset, null, 2);
  }

  importJson(
    rawJson: string,
    current: AppDataset,
    mode: 'merge' | 'replace'
  ): { dataset: AppDataset; errors: string[]; warnings: string[] } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch (e) {
      return {
        dataset: current,
        errors: [`Invalid JSON syntax: ${(e as Error).message}`],
        warnings: [],
      };
    }

    const validation = validateDataset(parsed);
    if (!validation.valid) {
      return {
        dataset: current,
        errors: validation.errors,
        warnings: validation.warnings,
      };
    }

    const incoming = parsed as Partial<AppDataset>;

    if (mode === 'replace') {
      const seed = getSeedDataset();
      const replaced: AppDataset = {
        ...seed,
        ...incoming,
        hotelsData: incoming.hotelsData
          ? { ...seed.hotelsData, ...incoming.hotelsData }
          : seed.hotelsData,
        itinerary: incoming.itinerary
          ? { ...seed.itinerary, ...incoming.itinerary }
          : seed.itinerary,
        guides: incoming.guides ? { ...seed.guides, ...incoming.guides } : seed.guides,
        checklistState: incoming.checklistState ?? {},
        journalEntries: incoming.journalEntries ?? seed.journalEntries ?? [],
        sharedMemo: incoming.sharedMemo ?? seed.sharedMemo ?? '',
      };
      this.save(replaced);
      return { dataset: replaced, errors: [], warnings: validation.warnings };
    }

    // Non-destructive merge by entity ID
    const merged: AppDataset = {
      ...current,
      flights: mergeById(current.flights, incoming.flights),
      transitLines: mergeById(current.transitLines, incoming.transitLines),
      stations: mergeById(current.stations, incoming.stations),
      places: mergeById(current.places, incoming.places),
      providers: mergeById(current.providers, incoming.providers),
      externalItems: mergeById(current.externalItems, incoming.externalItems),
      hotelsData: {
        ...current.hotelsData,
        activeHotelId: incoming.hotelsData?.activeHotelId ?? current.hotelsData.activeHotelId,
        neighborhoods: incoming.hotelsData?.neighborhoods ?? current.hotelsData.neighborhoods,
        hotels: mergeById(current.hotelsData.hotels, incoming.hotelsData?.hotels),
        stays: mergeById(current.hotelsData.stays, incoming.hotelsData?.stays),
      },
      itinerary: incoming.itinerary
        ? {
            ...current.itinerary,
            ...incoming.itinerary,
            days: incoming.itinerary.days ?? current.itinerary.days,
          }
        : current.itinerary,
      guides: incoming.guides ? { ...current.guides, ...incoming.guides } : current.guides,
      checklistState: {
        ...current.checklistState,
        ...(incoming.checklistState ?? {}),
      },
      journalEntries: mergeById(current.journalEntries ?? [], incoming.journalEntries),
      sharedMemo:
        typeof incoming.sharedMemo === 'string' && incoming.sharedMemo.trim()
          ? incoming.sharedMemo
          : current.sharedMemo ?? '',
    };

    this.save(merged);
    return { dataset: merged, errors: [], warnings: validation.warnings };
  }
}

export const storageService: TravelStorageRepository = new LocalStorageTravelRepository();
