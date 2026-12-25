import type {
  ExternalItem,
  NeighborhoodId,
  PlaceCategory,
  ProviderConfig,
  Station,
} from '../types';

export interface SearchUrlContext {
  city?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  directUrlOverride?: string;
}

export interface ParsedSnippet {
  rawInput: string;
  providerId: string;
  detectedUrl?: string;
  suggestedTitleEn: string;
  suggestedTitleZh: string;
  suggestedNeighborhood: NeighborhoodId;
  suggestedStationId: string;
  suggestedCategory: PlaceCategory;
  suggestedTargetType: 'place' | 'hotel' | 'external' | 'itinerary';
  keywords: string[];
  notes: string;
}

export interface LiveSuggestionParams {
  providerId: string;
  query: string;
  neighborhood?: NeighborhoodId;
}

export interface LiveSuggestionResponse {
  mode: 'client' | 'proxy';
  items: ExternalItem[];
  notice: string;
}

const NEIGHBORHOOD_HINTS: {
  neighborhood: NeighborhoodId;
  stationId: string;
  terms: string[];
}[] = [
  {
    neighborhood: 'hakata',
    stationId: 'st-hakata',
    terms: ['hakata', '博多', 'amu', 'kitte', 'chikushi', '筑紫口', 'deitos', 'gion', '祇園', 'lalaport'],
  },
  {
    neighborhood: 'nakasu',
    stationId: 'st-kushida-shrine',
    terms: ['nakasu', '中洲', 'canal city', '運河城', 'kushida', '櫛田', 'kawabata', '川端', 'yatai', '屋台'],
  },
  {
    neighborhood: 'tenjin',
    stationId: 'st-tenjin',
    terms: ['tenjin', '天神', 'daimyo', '大名', 'parco', 'solaria', 'one fukuoka', 'yakuin', '藥院', 'haruyoshi', '春吉'],
  },
  {
    neighborhood: 'ohori-momochi',
    stationId: 'st-ohorikoen',
    terms: ['ohori', '大濠', 'momochi', '百道', 'fukuoka tower', '福岡塔', 'tojinmachi', '唐人町', 'paypay dome'],
  },
  {
    neighborhood: 'daytrip',
    stationId: 'st-dazaifu',
    terms: ['dazaifu', '太宰府', 'yanagawa', '柳川', 'yufuin', '由布院', 'itoshima', '糸島', 'nanzoin', '南藏院', 'beppu', '別府', 'kumamoto', '熊本'],
  },
];

const HOTEL_TERMS = ['hotel', 'inn', 'hyatt', 'okura', 'dormy', 'candeo', 'solaria', 'miyako', '飯店', '酒店', '旅館', '住宿', 'blossom', 'ffffff'];
const PASS_TOUR_TERMS = ['pass', 'ticket', 'tour', 'esim', 'sim', 'bus', 'jr kyushu', '周遊券', '一日遊', '票券', '門票', '接駁', '包車', '網卡'];
const FOOD_TERMS = ['ramen', 'yatai', 'cafe', 'coffee', 'motsunabe', 'sushi', 'izakaya', 'bakery', '拉麵', '屋台', '咖啡', '牛腸鍋', '美食', '餐廳', '明太子', '燒肉', '甜點'];
const SHOPPING_TERMS = ['mall', 'plaza', 'parco', 'donki', 'drugstore', 'outlet', 'shopping', '百貨', '商場', '地下街', '藥妝', '伴手禮', '購物'];

/**
 * Build a safe outbound search or direct URL from providers.json templates.
 * Zero scraping, zero hardcoded secret keys.
 */
export function buildSearchUrl(
  providers: ProviderConfig[],
  providerId: string,
  query: string,
  context: SearchUrlContext = {}
): string {
  if (context.directUrlOverride && /^https?:\/\//i.test(context.directUrlOverride)) {
    return context.directUrlOverride;
  }

  const provider = providers.find((p) => p.id === providerId);
  if (!provider) {
    return `https://www.google.com/search?q=${encodeURIComponent(`Fukuoka ${query}`)}`;
  }

  const city = context.city ?? 'Fukuoka';
  const fullQuery = query.toLowerCase().includes('fukuoka') || query.includes('福岡')
    ? query
    : `${query} ${city}`;

  let url = provider.searchUrlTemplate
    .replace('{{query}}', encodeURIComponent(fullQuery.trim()))
    .replace('{{city}}', encodeURIComponent(city));

  // Append optional check-in / check-out query params for Booking/Agoda when provided
  if (providerId === 'booking' && context.checkIn && context.checkOut) {
    url += `&checkin=${encodeURIComponent(context.checkIn)}&checkout=${encodeURIComponent(context.checkOut)}`;
    if (context.guests) url += `&group_adults=${context.guests}`;
  }
  if (providerId === 'agoda' && context.checkIn && context.checkOut) {
    url += `&checkIn=${encodeURIComponent(context.checkIn)}&checkOut=${encodeURIComponent(context.checkOut)}`;
  }

  return url;
}

/**
 * Safely detect providerId from any pasted URL or share snippet text.
 */
export function detectProvider(input: string, providers: ProviderConfig[]): string {
  const lower = input.toLowerCase();
  for (const p of providers) {
    if (p.hostPatterns.some((pattern) => pattern && lower.includes(pattern.toLowerCase()))) {
      return p.id;
    }
  }
  if (lower.includes('去趣')) return 'chictrip';
  if (lower.includes('客路')) return 'klook';
  if (lower.includes('樂天')) return 'rakuten';
  if (lower.includes('じゃらん')) return 'jalan';
  return 'manual';
}

/**
 * Client-side heuristic parser for Quick Capture (paste-to-import).
 * Extracts URL, provider, likely title, neighborhood/station match, and entity type
 * without performing any blocked CORS fetches or scraping.
 */
export function parsePastedSnippet(
  input: string,
  providers: ProviderConfig[],
  stations: Station[] = []
): ParsedSnippet {
  const trimmed = input.trim();
  const urlMatch = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
  const detectedUrl = urlMatch ? urlMatch[0].replace(/[),.;]+$/, '') : undefined;
  const providerId = detectProvider(trimmed, providers);

  // Clean text without the raw URL to extract a readable title
  const textWithoutUrl = detectedUrl ? trimmed.replace(detectedUrl, '').trim() : trimmed;
  const firstLine = textWithoutUrl
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)[0];

  let inferredTitle = firstLine || '';
  if (!inferredTitle && detectedUrl) {
    try {
      const parsedUrl = new URL(detectedUrl);
      const q =
        parsedUrl.searchParams.get('query') ||
        parsedUrl.searchParams.get('keyword') ||
        parsedUrl.searchParams.get('ss') ||
        parsedUrl.searchParams.get('q');
      if (q) {
        inferredTitle = decodeURIComponent(q.replace(/\+/g, ' '));
      } else {
        const segments = parsedUrl.pathname
          .split('/')
          .filter((s) => s && !/^(zh-tw|zh-hk|en|en-us|ja|product|activity|hotel|city|search)$/i.test(s));
        const slug = segments[segments.length - 1] || parsedUrl.hostname;
        inferredTitle = decodeURIComponent(slug).replace(/[-_]+/g, ' ').trim();
      }
    } catch {
      inferredTitle = 'Imported Fukuoka Item';
    }
  }

  if (!inferredTitle) {
    inferredTitle = 'Fukuoka Saved Spot';
  }

  const lower = `${trimmed} ${inferredTitle}`.toLowerCase();

  // Match neighborhood & station
  let suggestedNeighborhood: NeighborhoodId = 'hakata';
  let suggestedStationId = 'st-hakata';

  for (const hint of NEIGHBORHOOD_HINTS) {
    if (hint.terms.some((term) => lower.includes(term))) {
      suggestedNeighborhood = hint.neighborhood;
      suggestedStationId = hint.stationId;
      break;
    }
  }

  // Refine station match specifically for Yufuin / Yanagawa / Nanzoin / Tojinmachi
  if (lower.includes('yufuin') || lower.includes('由布院')) suggestedStationId = 'st-yufuin';
  else if (lower.includes('yanagawa') || lower.includes('柳川')) suggestedStationId = 'st-yanagawa';
  else if (lower.includes('nanzoin') || lower.includes('南藏院')) suggestedStationId = 'st-kidonanzoin';
  else if (lower.includes('fukuoka tower') || lower.includes('福岡塔') || lower.includes('momochi') || lower.includes('百道')) {
    suggestedStationId = 'st-tojinmachi';
  } else if (stations.length > 0) {
    const directStation = stations.find(
      (s) =>
        lower.includes(s.name.en.toLowerCase()) ||
        lower.includes(s.name.zh) ||
        (s.name.ja && trimmed.includes(s.name.ja))
    );
    if (directStation) {
      suggestedStationId = directStation.id;
      if (directStation.neighborhood !== 'airport') {
        suggestedNeighborhood = directStation.neighborhood;
      }
    }
  }

  // Infer target entity type & category
  const isHotel =
    ['booking', 'agoda', 'rakuten', 'jalan'].includes(providerId) ||
    HOTEL_TERMS.some((t) => lower.includes(t));
  const isExternalPass =
    ['klook', 'kkday'].includes(providerId) && PASS_TOUR_TERMS.some((t) => lower.includes(t));

  let suggestedTargetType: ParsedSnippet['suggestedTargetType'] = 'place';
  if (isHotel) suggestedTargetType = 'hotel';
  else if (isExternalPass || PASS_TOUR_TERMS.some((t) => lower.includes(t))) suggestedTargetType = 'external';

  let suggestedCategory: PlaceCategory = 'landmark';
  if (suggestedNeighborhood === 'daytrip') suggestedCategory = 'daytrip';
  else if (FOOD_TERMS.some((t) => lower.includes(t))) suggestedCategory = 'food';
  else if (SHOPPING_TERMS.some((t) => lower.includes(t))) suggestedCategory = 'shopping';

  const keywords: string[] = [];
  if (providerId !== 'manual') keywords.push(providerId);
  keywords.push(suggestedNeighborhood);
  if (isHotel) keywords.push('hotel');
  if (suggestedCategory) keywords.push(suggestedCategory);

  const hasCjk = /[\u4e00-\u9fff]/.test(inferredTitle);

  return {
    rawInput: trimmed,
    providerId,
    detectedUrl,
    suggestedTitleEn: hasCjk ? inferredTitle : inferredTitle.slice(0, 80),
    suggestedTitleZh: inferredTitle.slice(0, 80),
    suggestedNeighborhood,
    suggestedStationId,
    suggestedCategory,
    suggestedTargetType,
    keywords: Array.from(new Set(keywords)),
    notes: textWithoutUrl.length > inferredTitle.length ? textWithoutUrl : '',
  };
}

/**
 * Typed future integration hook for authorized Klook/KKday affiliate APIs
 * or a lightweight backend OpenGraph metadata unfurl proxy.
 * In default Client-Side Mode (VITE_EXTERNAL_MODE !== 'proxy'), returns cleanly
 * without making unauthorized cross-origin calls.
 */
export async function fetchLiveSuggestions(
  params: LiveSuggestionParams
): Promise<LiveSuggestionResponse> {
  const mode = (import.meta.env?.VITE_EXTERNAL_MODE as string | undefined) || 'client';
  const endpoint = import.meta.env?.VITE_SUGGESTIONS_API_URL as string | undefined;

  if (mode !== 'proxy' || !endpoint) {
    return {
      mode: 'client',
      items: [],
      notice:
        'Running in offline-safe Client-Side Mode. Configure VITE_EXTERNAL_MODE=proxy and VITE_SUGGESTIONS_API_URL in .env to connect an authorized backend partner proxy.',
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      throw new Error(`Proxy returned HTTP ${res.status}`);
    }
    const data = (await res.json()) as { items?: ExternalItem[] };
    return {
      mode: 'proxy',
      items: Array.isArray(data.items) ? data.items : [],
      notice: 'Loaded live suggestions from configured backend proxy.',
    };
  } catch (err) {
    return {
      mode: 'proxy',
      items: [],
      notice: `Backend proxy unavailable (${(err as Error).message}). Falling back to local curated items.`,
    };
  }
}

export const externalSourceService = {
  buildSearchUrl,
  detectProvider,
  parsePastedSnippet,
  fetchLiveSuggestions,
};
