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
  save(dataset: AppDataset): void;
  reset(): AppDataset;
  exportJson(dataset: AppDataset): string;
  importJson(
    rawJson: string,
    current: AppDataset,
    mode: 'merge' | 'replace'
  ): { dataset: AppDataset; errors: string[]; warnings: string[] };
}

const STORAGE_KEY = 'fukuoka_travel_companion_v13_day1_evening_only';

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

export class LocalStorageTravelRepository implements TravelStorageRepository {
  private readonly key: string;

  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  load(): AppDataset {
    const seed = getSeedDataset();
    if (typeof window === 'undefined' || !window.localStorage) {
      return seed;
    }
    try {
      const saved = window.localStorage.getItem(this.key);
      if (!saved) return seed;
      const parsed = JSON.parse(saved) as Partial<AppDataset>;
      const check = validateDataset(parsed);
      if (!check.valid) {
        return seed;
      }
      const seedStationMapPos = new Map(seed.stations.map((s) => [s.id, s.mapPos]));
      const syncedStations = (parsed.stations ?? seed.stations).map((st) => ({
        ...st,
        mapPos: seedStationMapPos.get(st.id) ?? st.mapPos,
      }));

      return {
        ...seed,
        ...parsed,
        stations: syncedStations,
        hotelsData: {
          ...seed.hotelsData,
          ...(parsed.hotelsData ?? {}),
        },
        itinerary: {
          ...seed.itinerary,
          ...(parsed.itinerary ?? {}),
        },
        guides: {
          ...seed.guides,
          ...(parsed.guides ?? {}),
        },
        checklistState: {
          ...(parsed.checklistState ?? {}),
        },
      };
    } catch {
      return seed;
    }
  }

  save(dataset: AppDataset): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(dataset));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  reset(): AppDataset {
    const seed = getSeedDataset();
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(this.key);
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
    };

    this.save(merged);
    return { dataset: merged, errors: [], warnings: validation.warnings };
  }
}

export const storageService: TravelStorageRepository = new LocalStorageTravelRepository();
