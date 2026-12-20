# DATA_SCHEMA.md — Extensible Data & Integration Guide

This application strictly decouples **Data (`/src/data`)**, **Types (`/src/types`)**, **Services (`/src/services`)**, **Business Logic (`/src/logic`)**, and **UI (`/src/components`)**.

You can continuously feed new flights, hotels, transit stops, restaurants, day trips, external platforms, or municipal tax/refund rule updates by editing JSON files in `/src/data` **or** pasting partial JSON/CSV directly into the in-app **Manage Data** tab — with **zero UI code rewrites**.

---

## 1. Core Shared Types (`src/types/index.ts`)

```ts
type LocalizedText = {
  en: string;   // Required — English display
  zh: string;   // Required — Traditional Chinese (繁體中文)
  ja?: string;  // Optional — Japanese (日本語) for signage & Taxi Cards
};

type SourceRef = {
  providerId: string;        // 'chictrip' | 'klook' | 'kkday' | 'booking' | 'agoda' | 'rakuten' | 'jalan' | 'official' | 'manual' | custom
  url?: string;              // Optional deep link
  externalId?: string;       // Optional partner product/hotel ID
  label?: LocalizedText;     // Optional custom badge text
  lastVerifiedAt?: string;   // ISO date e.g. "2026-12-20"
};
```

---

## 2. Relational Foreign-Key Map

| File | Primary Key | Foreign Keys | Fallback Behavior if Referenced ID Missing |
| :--- | :--- | :--- | :--- |
| `flights.json` | `flight.id` | — | — |
| `transit-lines.json` | `line.id` | `stationIds[]` → `stations.json` | Unknown station IDs are skipped gracefully on the SVG map |
| `stations.json` | `station.id` | `lineIds[]` → `transit-lines.json` | Falls back to neutral slate badge |
| `hotels.json` | `hotel.id`, `stay.id` | `hotel.nearestStationId` → `stations.json`, `activeHotelId` → `hotel.id`, `stay.hotelId` → `hotel.id` | Displays raw ID string cleanly without crashing |
| `places.json` | `place.id` | `place.nearestStationId` → `stations.json`, `place.source.providerId` → `providers.json` | Displays raw provider/station label safely |
| `itinerary.json` | `day.id`, `item.id` | `hotelId`, `item.placeId`, `item.flightId`, `item.hotelId`, `item.externalItemId` | Displays `"Missing Place (<id>)"` fallback pill |
| `providers.json` | `provider.id` | — | Adding any new JSON entry immediately populates Launchers & Quick Capture |
| `external-items.json` | `item.id` | `source.providerId`, `linkedDayId`, `linkedPlaceId` | Unlinked items still display in Tracker |
| `guides.json` | `step.id` | `paymentComparison[].providerIds[]` → `providers.json` | Accommodation tax tiers dynamically power the Tax Estimator |

---

## 3. Copy-Pasteable Blank Templates (Ready for JSON Batch Import)

Paste any snippet below into **Data → JSON Batch Import (Merge mode)** or append directly to the matching file under `src/data/`.

### A. Add New Place (`places.json`)
```json
{
  "places": [
    {
      "id": "place-hakata-ramen-new",
      "name": {
        "en": "Hakata Issou Ramen",
        "zh": "博多一雙拉麵（博多站東本店）",
        "ja": "博多一双 博多駅東本店"
      },
      "description": {
        "en": "Famous foamy 'tonkotsu cappuccino' pork-bone ramen 6 min from Hakata Chikushi Exit.",
        "zh": "以綿密豚骨泡系湯頭聞名的人氣名店，距博多筑紫口步行 6 分鐘。"
      },
      "address": {
        "en": "3-1-6 Hakataeki Higashi, Hakata-ku, Fukuoka",
        "zh": "福岡市博多區博多站東 3-1-6",
        "ja": "〒812-0013 福岡県福岡市博多区博多駅東3-1-6"
      },
      "category": "food",
      "neighborhood": "hakata",
      "nearestStationId": "st-hakata",
      "recommendedExit": "Chikushi Exit",
      "walkMinutes": 6,
      "estimatedDurationMin": 50,
      "priceTier": "$",
      "openingHours": {
        "open": "11:00",
        "close": "24:00",
        "text": { "en": "11:00–24:00 (Queue expected)", "zh": "11:00–24:00（常見排隊）" }
      },
      "closedDays": [],
      "reservationRequired": false,
      "tags": ["local-food"],
      "coords": { "lat": 33.5881, "lng": 130.4275 },
      "source": {
        "providerId": "chictrip",
        "url": "https://www.chictrip.com.tw/search?keyword=博多一雙",
        "lastVerifiedAt": "2026-12-20"
      },
      "isSample": false
    }
  ]
}
```

### B. Add New Hotel (`hotels.json`)
```json
{
  "hotelsData": {
    "hotels": [
      {
        "id": "hotel-richmond-tenjin",
        "name": {
          "en": "Richmond Hotel Tenjin Nishi-Dori",
          "zh": "里士滿飯店 天神西通",
          "ja": "リッチモンドホテル天神西通"
        },
        "address": {
          "en": "2-6-16 Tenjin, Chuo-ku, Fukuoka",
          "zh": "福岡市中央區天神 2-6-16",
          "ja": "〒810-0001 福岡県福岡市中央区天神2-6-16"
        },
        "neighborhood": "tenjin",
        "budgetTier": "mid-range",
        "priceRangePlaceholder": {
          "en": "¥15,000–¥26,000 / night (Sample — Verify Live)",
          "zh": "¥15,000–¥26,000 / 晚（範例 — 請查即時價）"
        },
        "travelerProfiles": ["solo", "couple", "family"],
        "perks": ["room-18m2-plus", "breakfast", "luggage-friendly"],
        "nearestStationId": "st-tenjin",
        "recommendedExit": "Exit 2",
        "walkMinutes": 4,
        "typicalRoomSizeSqm": 20,
        "checkInTime": "14:00",
        "checkOutTime": "11:00",
        "maxGuestsNote": { "en": "20m² rooms with separate bath/toilet options.", "zh": "20m² 舒適房型，部分具乾濕分離衛浴。" },
        "highlights": { "en": "Right in Tenjin shopping core next to Daimyo cafes.", "zh": "緊鄰天神鬧區與大名商圈，逛街吃美食都超近。" },
        "pros": [{ "en": "14:00 check-in & spacious desks", "zh": "14:00 提早入住、房間寬敞" }],
        "caveats": [{ "en": "Verify live weekend rates early", "zh": "週末房價波動大建議早訂" }],
        "coords": { "lat": 33.5890, "lng": 130.3970 },
        "platformUrls": {},
        "isSample": false,
        "lastVerifiedAt": "2026-12-20"
      }
    ]
  }
}
```

### C. Add New External Platform (`providers.json`)
```json
{
  "providers": [
    {
      "id": "tabelog",
      "name": { "en": "Tabelog", "zh": "Tabelog 食評網" },
      "category": "planning",
      "badgeColor": "#D97706",
      "hostPatterns": ["tabelog.com"],
      "searchUrlTemplate": "https://tabelog.com/fukuoka/rstLst/?sw={{query}}",
      "homepageUrl": "https://tabelog.com/fukuoka/",
      "description": {
        "en": "Japan's top restaurant rating & reservation site.",
        "zh": "日本最具公信力餐廳評分與線上預約網站。"
      },
      "supportsActivities": true
    }
  ]
}
```

### D. Update Fukuoka Accommodation Tax Tiers (`guides.json`)
If Fukuoka City updates municipal accommodation tax tiers in 2027+, update only `guides.accommodationTaxConfig.tiers`:
```json
{
  "maxNightlyRateYen": 19999,
  "taxPerPersonPerNightYen": 200,
  "includesPrefecturalYen": 50,
  "label": { "en": "Under ¥20,000 / person / night", "zh": "每人每晚未滿 ¥20,000" }
}
```

---

## 4. Plugging In Future Live APIs / Backend Unfurl Proxy (Zero UI Rewrites)

The app ships in 100% offline-safe **Client-Side Mode** (`VITE_EXTERNAL_MODE=client`) with zero client-side HTML scraping.
To add live partner suggestions (e.g., authorized Klook/KKday affiliate API) or an OpenGraph metadata unfurl proxy later:

1. Copy `.env.example` to `.env.local` and set:
   ```env
   VITE_EXTERNAL_MODE=proxy
   VITE_SUGGESTIONS_API_URL=https://your-backend.example.com/api/suggestions
   VITE_UNFURL_PROXY_URL=https://your-backend.example.com/api/unfurl
   ```
2. Keep all partner API keys on your backend (Cloudflare Worker / Vercel Edge / Node API).
3. `src/services/externalSourceService.ts` already exposes `fetchLiveSuggestions(params)` ready to consume `{ items: ExternalItem[] }` with automatic graceful fallback to local data.
4. To switch persistence from `localStorage` to Supabase, Firebase, or Google Sheets, implement the `TravelStorageRepository` interface in `src/services/storageService.ts` and swap the exported instance.
