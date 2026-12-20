import type { AppDataset, LocalizedText, Place, Hotel, ValidationResult } from '../types';

export function isLocalizedText(val: unknown): val is LocalizedText {
  if (!val || typeof val !== 'object') return false;
  const obj = val as Record<string, unknown>;
  return typeof obj.en === 'string' && typeof obj.zh === 'string';
}

export function validatePlace(raw: unknown, indexLabel = 'place'): string[] {
  const errors: string[] = [];
  if (!raw || typeof raw !== 'object') {
    return [`${indexLabel}: must be an object`];
  }
  const p = raw as Partial<Place>;
  if (!p.id || typeof p.id !== 'string') errors.push(`${indexLabel}: missing string 'id'`);
  if (!isLocalizedText(p.name)) errors.push(`${indexLabel}: 'name' must have { en, zh } strings`);
  if (!isLocalizedText(p.description)) errors.push(`${indexLabel}: 'description' must have { en, zh }`);
  if (!p.category) errors.push(`${indexLabel}: missing 'category'`);
  if (!p.neighborhood) errors.push(`${indexLabel}: missing 'neighborhood'`);
  if (!p.coords || typeof p.coords.lat !== 'number' || typeof p.coords.lng !== 'number') {
    errors.push(`${indexLabel}: 'coords' must have numeric { lat, lng }`);
  }
  return errors;
}

export function validateHotel(raw: unknown, indexLabel = 'hotel'): string[] {
  const errors: string[] = [];
  if (!raw || typeof raw !== 'object') {
    return [`${indexLabel}: must be an object`];
  }
  const h = raw as Partial<Hotel>;
  if (!h.id || typeof h.id !== 'string') errors.push(`${indexLabel}: missing string 'id'`);
  if (!isLocalizedText(h.name)) errors.push(`${indexLabel}: 'name' must have { en, zh }`);
  if (!isLocalizedText(h.address)) errors.push(`${indexLabel}: 'address' must have { en, zh }`);
  if (!h.neighborhood) errors.push(`${indexLabel}: missing 'neighborhood'`);
  if (!h.nearestStationId) errors.push(`${indexLabel}: missing 'nearestStationId'`);
  if (!h.coords || typeof h.coords.lat !== 'number' || typeof h.coords.lng !== 'number') {
    errors.push(`${indexLabel}: 'coords' must have numeric { lat, lng }`);
  }
  return errors;
}

export function validateDataset(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: ['Dataset root must be a JSON object.'], warnings };
  }

  const d = raw as Partial<AppDataset>;

  if (d.flights !== undefined && !Array.isArray(d.flights)) {
    errors.push("'flights' must be an array.");
  }
  if (d.stations !== undefined && !Array.isArray(d.stations)) {
    errors.push("'stations' must be an array.");
  }
  if (d.transitLines !== undefined && !Array.isArray(d.transitLines)) {
    errors.push("'transitLines' must be an array.");
  }
  if (d.places !== undefined) {
    if (!Array.isArray(d.places)) {
      errors.push("'places' must be an array.");
    } else {
      d.places.forEach((p, idx) => {
        errors.push(...validatePlace(p, `places[${idx}]`));
      });
    }
  }
  if (d.hotelsData !== undefined) {
    if (!d.hotelsData || typeof d.hotelsData !== 'object' || !Array.isArray(d.hotelsData.hotels)) {
      errors.push("'hotelsData.hotels' must be an array.");
    } else {
      d.hotelsData.hotels.forEach((h, idx) => {
        errors.push(...validateHotel(h, `hotels[${idx}]`));
      });
    }
  }

  // Relational FK integrity checks (non-fatal warnings so UI gracefully falls back)
  if (Array.isArray(d.stations) && Array.isArray(d.places)) {
    const stationIds = new Set(d.stations.map((s) => s.id));
    for (const p of d.places) {
      if (p.nearestStationId && !stationIds.has(p.nearestStationId)) {
        warnings.push(`Place '${p.id}' references unknown nearestStationId '${p.nearestStationId}'.`);
      }
    }
  }
  if (Array.isArray(d.stations) && d.hotelsData?.hotels) {
    const stationIds = new Set(d.stations.map((s) => s.id));
    for (const h of d.hotelsData.hotels) {
      if (h.nearestStationId && !stationIds.has(h.nearestStationId)) {
        warnings.push(`Hotel '${h.id}' references unknown nearestStationId '${h.nearestStationId}'.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Simple CSV parser supporting quoted fields for batch importing places.
 * Expected headers:
 * id,name_en,name_zh,name_ja,category,neighborhood,nearestStationId,walkMinutes,estimatedDurationMin,priceTier,lat,lng,description_en,description_zh,address_en,address_zh,address_ja,providerId,url
 */
export function parsePlacesCsv(csvText: string): { places: Place[]; errors: string[] } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { places: [], errors: ['CSV must include a header row and at least one data row.'] };
  }

  const splitRow = (row: string): string[] => {
    const cols: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  };

  const headers = splitRow(lines[0]).map((h) => h.trim());
  const places: Place[] = [];
  const errors: string[] = [];

  for (let r = 1; r < lines.length; r++) {
    const cols = splitRow(lines[r]);
    const rowMap: Record<string, string> = {};
    headers.forEach((h, i) => {
      rowMap[h] = cols[i] ?? '';
    });

    const nameEn = rowMap.name_en || rowMap.name || '';
    const nameZh = rowMap.name_zh || nameEn;
    if (!nameEn) {
      errors.push(`Row ${r + 1}: missing 'name_en'.`);
      continue;
    }

    const lat = parseFloat(rowMap.lat || '33.5902');
    const lng = parseFloat(rowMap.lng || '130.4017');
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      errors.push(`Row ${r + 1}: invalid lat/lng coordinates.`);
      continue;
    }

    const id =
      rowMap.id ||
      `place-csv-${Date.now()}-${r}-${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20)}`;

    const category = (['landmark', 'food', 'shopping', 'daytrip', 'essential'].includes(rowMap.category)
      ? rowMap.category
      : 'landmark') as Place['category'];

    const neighborhood = (['hakata', 'nakasu', 'tenjin', 'ohori-momochi', 'daytrip'].includes(rowMap.neighborhood)
      ? rowMap.neighborhood
      : 'hakata') as Place['neighborhood'];

    const priceTier = (['$', '$$', '$$$', 'Free'].includes(rowMap.priceTier)
      ? rowMap.priceTier
      : '$$') as Place['priceTier'];

    places.push({
      id,
      name: {
        en: nameEn,
        zh: nameZh,
        ja: rowMap.name_ja || undefined,
      },
      description: {
        en: rowMap.description_en || 'Imported place — add your bilingual notes anytime.',
        zh: rowMap.description_zh || '由 CSV 匯入之景點 — 可隨時編輯補充雙語筆記。',
      },
      address: {
        en: rowMap.address_en || 'Fukuoka, Japan',
        zh: rowMap.address_zh || '日本福岡市',
        ja: rowMap.address_ja || undefined,
      },
      category,
      neighborhood,
      nearestStationId: rowMap.nearestStationId || 'st-hakata',
      recommendedExit: rowMap.recommendedExit || undefined,
      walkMinutes: Math.max(1, parseInt(rowMap.walkMinutes || '5', 10) || 5),
      estimatedDurationMin: Math.max(15, parseInt(rowMap.estimatedDurationMin || '60', 10) || 60),
      priceTier,
      openingHours: {
        open: rowMap.open || '10:00',
        close: rowMap.close || '20:00',
        text: {
          en: rowMap.hours_en || '10:00–20:00 (Verify live hours)',
          zh: rowMap.hours_zh || '10:00–20:00（請核對最新營業時間）',
        },
      },
      closedDays: [],
      reservationRequired: rowMap.reservationRequired === 'true',
      tags: (rowMap.tags ? rowMap.tags.split('|').filter(Boolean) : []) as Place['tags'],
      coords: { lat, lng },
      source: {
        providerId: rowMap.providerId || 'manual',
        url: rowMap.url || undefined,
        lastVerifiedAt: new Date().toISOString().slice(0, 10),
      },
      isSample: false,
    });
  }

  return { places, errors };
}
