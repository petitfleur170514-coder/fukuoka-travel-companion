import type {
  AppDataset,
  ExternalItem,
  ItineraryDataset,
  Place,
  StayRecord,
  TripJournalEntry,
} from '../types';
import { getSeedDataset } from '../data/seedData';

export interface CompanionSyncPackage {
  v: 1;
  updatedAt: string;
  updatedBy: string;
  activeHotelId: string;
  itinerary: ItineraryDataset;
  checklistState: Record<string, boolean>;
  stays: StayRecord[];
  flightRefs: Record<string, string>;
  customPlaces: Place[];
  externalItems: ExternalItem[];
  journalEntries: TripJournalEntry[];
  sharedMemo: string;
}

const SYNC_PREFIX = 'FG1.';

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Extracts ONLY the lightweight user-editable diff so the sync link / code stays
 * compact and fast to share in LINE with travel companions.
 */
export function buildCompanionSyncPackage(
  dataset: AppDataset,
  updatedBy = '旅伴'
): CompanionSyncPackage {
  const seed = getSeedDataset();
  const seedPlaceIds = new Set(seed.places.map((p) => p.id));

  const flightRefs: Record<string, string> = {};
  for (const f of dataset.flights) {
    if (f.bookingReference) {
      flightRefs[f.id] = f.bookingReference;
    }
  }

  return {
    v: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy.trim() || '旅伴',
    activeHotelId: dataset.hotelsData.activeHotelId,
    itinerary: dataset.itinerary,
    checklistState: dataset.checklistState,
    stays: dataset.hotelsData.stays,
    flightRefs,
    customPlaces: dataset.places.filter((p) => !seedPlaceIds.has(p.id)),
    externalItems: dataset.externalItems,
    journalEntries: dataset.journalEntries ?? [],
    sharedMemo: dataset.sharedMemo ?? '',
  };
}

export function encodeCompanionSyncCode(pkg: CompanionSyncPackage): string {
  return `${SYNC_PREFIX}${utf8ToBase64Url(JSON.stringify(pkg))}`;
}

export function buildCompanionSyncUrl(dataset: AppDataset, updatedBy = '旅伴'): {
  url: string;
  code: string;
  pkg: CompanionSyncPackage;
} {
  const pkg = buildCompanionSyncPackage(dataset, updatedBy);
  const code = encodeCompanionSyncCode(pkg);
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://petitfleur170514-coder.github.io/fukuoka-travel-companion/';
  return {
    url: `${baseUrl}#sync=${code}`,
    code,
    pkg,
  };
}

export function decodeCompanionSyncInput(
  rawInput: string
): { pkg: CompanionSyncPackage | null; error: string | null } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { pkg: null, error: 'Empty sync input / 請貼上同步連結或同步碼' };
  }

  let code = trimmed;
  const hashIdx = trimmed.indexOf('#sync=');
  if (hashIdx !== -1) {
    code = trimmed.slice(hashIdx + 6).split('&')[0].trim();
  } else if (trimmed.startsWith('sync=')) {
    code = trimmed.slice(5).trim();
  }

  try {
    let jsonText: string;
    if (code.startsWith(SYNC_PREFIX)) {
      jsonText = base64UrlToUtf8(code.slice(SYNC_PREFIX.length));
    } else if (code.startsWith('{')) {
      jsonText = code;
    } else {
      jsonText = base64UrlToUtf8(code);
    }

    const parsed = JSON.parse(jsonText) as Partial<CompanionSyncPackage>;
    if (parsed.v !== 1 || !parsed.itinerary || !Array.isArray(parsed.itinerary.days)) {
      return {
        pkg: null,
        error: 'Invalid sync package format / 同步碼格式不正確，請確認已完整複製！',
      };
    }
    return { pkg: parsed as CompanionSyncPackage, error: null };
  } catch {
    return {
      pkg: null,
      error: 'Could not decode sync link / 無法解析同步連結，請確認沒有遺漏字元。',
    };
  }
}

export function applyCompanionSyncPackage(
  current: AppDataset,
  pkg: CompanionSyncPackage
): AppDataset {
  // Merge custom places by ID without duplicating
  const placeMap = new Map(current.places.map((p) => [p.id, p]));
  for (const cp of pkg.customPlaces ?? []) {
    if (cp && cp.id) placeMap.set(cp.id, cp);
  }

  // Merge journal entries by ID (newest updatedAt wins, never deletes your own distinct entries!)
  const journalMap = new Map((current.journalEntries ?? []).map((j) => [j.id, j]));
  for (const je of pkg.journalEntries ?? []) {
    const existing = journalMap.get(je.id);
    if (!existing || je.updatedAt >= existing.updatedAt) {
      journalMap.set(je.id, je);
    }
  }
  const mergedJournals = Array.from(journalMap.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  // Merge checklist states (union of checked boxes + incoming updates)
  const mergedChecklist = {
    ...current.checklistState,
    ...(pkg.checklistState ?? {}),
  };

  // Merge stays by ID
  const stayMap = new Map(current.hotelsData.stays.map((s) => [s.id, s]));
  for (const st of pkg.stays ?? []) {
    stayMap.set(st.id, st);
  }

  // Merge flight booking references
  const updatedFlights = current.flights.map((f) => ({
    ...f,
    bookingReference: pkg.flightRefs?.[f.id] || f.bookingReference,
  }));

  return {
    ...current,
    flights: updatedFlights,
    places: Array.from(placeMap.values()),
    externalItems: pkg.externalItems ?? current.externalItems,
    hotelsData: {
      ...current.hotelsData,
      activeHotelId: pkg.activeHotelId || current.hotelsData.activeHotelId,
      stays: Array.from(stayMap.values()),
    },
    itinerary: pkg.itinerary,
    checklistState: mergedChecklist,
    journalEntries: mergedJournals,
    sharedMemo: typeof pkg.sharedMemo === 'string' ? pkg.sharedMemo : current.sharedMemo ?? '',
  };
}
