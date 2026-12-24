// ============================================================================
// Core Bilingual & Relational Data Schema — Taiwan to Fukuoka Travel Companion
// ============================================================================

export type LanguageMode = 'en' | 'zh' | 'bilingual';

export interface LocalizedText {
  en: string;
  zh: string;
  ja?: string;
}

export interface SourceRef {
  providerId: string; // 'chictrip' | 'klook' | 'kkday' | 'booking' | 'agoda' | 'rakuten' | 'jalan' | 'official' | 'manual' | custom
  url?: string;
  externalId?: string;
  label?: LocalizedText;
  lastVerifiedAt?: string; // ISO date e.g. '2026-12-20'
}

export interface Coordinates {
  lat: number;
  lng: number;
}

// ----------------------------------------------------------------------------
// Module A: Flights
// ----------------------------------------------------------------------------
export interface FlightLeg {
  id: string;
  direction: 'outbound' | 'return';
  airline: LocalizedText;
  flightNumber: string;
  departureAirport: {
    code: string;
    name: LocalizedText;
    terminal: string;
    timezone: 'TST (UTC+8)' | 'JST (UTC+9)';
    localTime: string; // e.g. '08:10'
    date: string; // ISO date e.g. '2027-04-02'
  };
  arrivalAirport: {
    code: string;
    name: LocalizedText;
    terminal: string;
    timezone: 'TST (UTC+8)' | 'JST (UTC+9)';
    localTime: string;
    date: string;
  };
  durationMinutes: number;
  baggageAllowance: LocalizedText;
  checkInWindow: LocalizedText;
  bookingReference: string;
  seatNote?: string;
  alternativeCarriersNote?: LocalizedText;
  isSample?: boolean;
  lastVerifiedAt?: string;
}

// ----------------------------------------------------------------------------
// Module B: Transit Lines & Stations
// ----------------------------------------------------------------------------
export type TransitOperator = 'subway' | 'jr' | 'nishitetsu' | 'bus';

export interface TransitLine {
  id: string;
  code: string; // e.g. 'K', 'H', 'N', 'JR', 'T'
  operator: TransitOperator;
  name: LocalizedText;
  color: string; // Hex color matching official Fukuoka transit signage
  textColor?: string;
  description: LocalizedText;
  stationIds: string[]; // Ordered stops along the line
  typicalFrequency: LocalizedText;
  contactlessSupported: boolean;
  notes?: LocalizedText;
}

export interface StationExitInfo {
  exitNumber: string;
  landmark: LocalizedText;
  hasElevator: boolean;
  luggageFriendly: boolean;
  note?: LocalizedText;
}

export interface Station {
  id: string;
  codes: string[]; // e.g. ['K11', 'N18']
  name: LocalizedText; // ja required for Japanese station signage
  neighborhood: NeighborhoodId | 'airport' | 'daytrip';
  lineIds: string[];
  coords: Coordinates;
  mapPos: { x: number; y: number }; // Coordinates on SVG schematic (viewBox 0 0 900 480)
  exits: StationExitInfo[];
  hasCoinLockers: boolean;
  hasElevator: boolean;
  luggageFriendly: boolean;
  travelEstimates: {
    toFUKMinutes?: number;
    toFUKFareYen?: number;
    toHakataMinutes?: number;
    toHakataFareYen?: number;
    toTenjinMinutes?: number;
    toTenjinFareYen?: number;
  };
  transferNotes?: LocalizedText;
  isSampleFare?: boolean;
}

// ----------------------------------------------------------------------------
// Module C: Hotels & Neighborhoods
// ----------------------------------------------------------------------------
export type NeighborhoodId = 'hakata' | 'nakasu' | 'tenjin' | 'ohori-momochi' | 'daytrip';
export type BudgetTier = 'value' | 'mid-range' | 'splurge';
export type TravelerProfile = 'solo' | 'couple' | 'family' | 'mobility-friendly';
export type HotelPerk =
  | 'station-connected'
  | 'public-bath'
  | 'room-18m2-plus'
  | 'breakfast'
  | 'luggage-friendly';

export interface NeighborhoodProfile {
  id: 'hakata' | 'nakasu' | 'tenjin';
  name: LocalizedText;
  tagline: LocalizedText;
  bestFor: LocalizedText[];
  airportAccess: LocalizedText;
  dayTripAccess: LocalizedText;
  nightlifeDining: LocalizedText;
  caveat: LocalizedText;
}

export interface Hotel {
  id: string;
  name: LocalizedText; // ja required for taxi card
  address: LocalizedText; // ja required for taxi card
  neighborhood: 'hakata' | 'nakasu' | 'tenjin';
  budgetTier: BudgetTier;
  priceRangePlaceholder: LocalizedText; // e.g. '¥16,000–¥26,000 / night (Sample — Verify Live)'
  travelerProfiles: TravelerProfile[];
  perks: HotelPerk[];
  nearestStationId: string;
  recommendedExit: string;
  walkMinutes: number;
  typicalRoomSizeSqm: number;
  checkInTime: string;
  checkOutTime: string;
  maxGuestsNote: LocalizedText;
  highlights: LocalizedText;
  pros: LocalizedText[];
  caveats: LocalizedText[];
  coords: Coordinates;
  platformUrls: Record<string, string>; // providerId -> direct URL or search override
  sources?: SourceRef[];
  isSample?: boolean;
  lastVerifiedAt?: string;
}

export interface StayRecord {
  id: string;
  hotelId: string;
  status: 'shortlist' | 'booked';
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guests: number;
  roomType: string;
  nightlyBaseYen: number; // Used for Fukuoka accommodation tax estimator
  platformId: string;
  cancellationDeadline?: string;
  confirmationCode?: string;
  notes?: string;
  lastVerifiedAt: string;
}

export interface HotelsDataset {
  activeHotelId: string;
  neighborhoods: NeighborhoodProfile[];
  hotels: Hotel[];
  stays: StayRecord[];
}

// ----------------------------------------------------------------------------
// Module D: Places & Discovery Directory
// ----------------------------------------------------------------------------
export type PlaceCategory = 'landmark' | 'food' | 'shopping' | 'daytrip' | 'essential';
export type PaymentAcceptance = 'card-ok' | 'cash-only' | 'cashless-only' | 'free';
export type PlaceTag =
  | 'rainy-day'
  | 'night-view'
  | 'local-food'
  | 'tax-free'
  | 'luggage-friendly'
  | 'family-friendly'
  | 'coffee-dessert'
  | 'hidden-gem'
  | 'aot-merch'
  | 'viral-hit'
  | 'group-wishlist';

export interface Place {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  address: LocalizedText;
  category: PlaceCategory;
  neighborhood: NeighborhoodId;
  nearestStationId: string;
  recommendedExit?: string;
  walkMinutes: number;
  estimatedDurationMin: number;
  priceTier: '$' | '$$' | '$$$' | 'Free';
  paymentMethod?: PaymentAcceptance;
  paymentNote?: LocalizedText;
  openingHours: {
    open: string; // '09:00'
    close: string; // '21:00'
    text: LocalizedText;
  };
  closedDays: number[]; // 0=Sun, 1=Mon, ... 6=Sat (empty if open daily)
  reservationRequired: boolean;
  tags: PlaceTag[];
  coords: Coordinates;
  source: SourceRef;
  externalLinks?: SourceRef[];
  personalNotes?: string;
  isSample?: boolean;
}

// ----------------------------------------------------------------------------
// Module E: Smart Itinerary Organizer
// ----------------------------------------------------------------------------
export type TimeSlot = 'morning' | 'afternoon' | 'evening';
export type ItineraryItemKind = 'place' | 'flight' | 'hotel' | 'external' | 'custom';

export interface ItineraryItem {
  id: string;
  kind: ItineraryItemKind;
  slot: TimeSlot;
  startTime?: string; // '10:30'
  durationMin: number;
  locked?: boolean; // Anchors (flights, hotel check-in, timed reservations) preserved during optimization
  placeId?: string;
  flightId?: string;
  hotelId?: string;
  externalItemId?: string;
  customTitle?: LocalizedText;
  customStationId?: string;
  customCoords?: Coordinates;
  notes?: LocalizedText;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  date: string; // ISO date e.g. '2027-04-02'
  dayOfWeek: number; // 0=Sun .. 6=Sat
  title: LocalizedText;
  items: ItineraryItem[];
}

export interface ItineraryDataset {
  tripTitle: LocalizedText;
  hotelId: string; // Mirrors active trip hotel
  days: ItineraryDay[];
}

// ----------------------------------------------------------------------------
// Module F: External Providers & Tracked Items
// ----------------------------------------------------------------------------
export interface ProviderConfig {
  id: string;
  name: LocalizedText;
  category: 'activity' | 'hotel' | 'planning' | 'official' | 'map';
  badgeColor: string;
  hostPatterns: string[]; // For detectProvider
  searchUrlTemplate: string; // Uses {{query}} and optional {{city}}
  homepageUrl: string;
  description: LocalizedText;
  supportsHotels?: boolean;
  supportsActivities?: boolean;
}

export type ExternalItemStatus = 'wishlist' | 'booked' | 'used';
export type ExternalItemType = 'pass' | 'tour' | 'ticket' | 'transfer' | 'esim' | 'idea';

export interface ExternalItem {
  id: string;
  title: LocalizedText;
  itemType: ExternalItemType;
  status: ExternalItemStatus;
  source: SourceRef;
  neighborhood?: NeighborhoodId;
  linkedDayId?: string;
  linkedPlaceId?: string;
  pricePlaceholder?: LocalizedText;
  meetingPoint?: LocalizedText;
  cancellationDeadline?: string;
  confirmationCode?: string;
  notes?: LocalizedText;
  isSample?: boolean;
}

// ----------------------------------------------------------------------------
// Guides & Configurable Rules (guides.json)
// ----------------------------------------------------------------------------
export interface WorkflowStep {
  id: string;
  stepNumber: number;
  title: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  tip?: LocalizedText;
  badge?: LocalizedText;
}

export interface AccommodationTaxTier {
  maxNightlyRateYen: number | null; // null means unlimited upper bound
  taxPerPersonPerNightYen: number;
  includesPrefecturalYen: number;
  label: LocalizedText;
}

export interface HotelMessageTemplate {
  id: string;
  title: LocalizedText;
  subjectEn: string;
  subjectJa: string;
  bodyEn: string;
  bodyJa: string;
}

export interface PaymentComparisonItem {
  id: string;
  name: LocalizedText;
  bestFor: LocalizedText;
  dailyCapOrCost: LocalizedText;
  coverage: LocalizedText;
  pros: LocalizedText;
  caveat: LocalizedText;
  providerIds?: string[];
  isSample?: boolean;
}

export interface PracticalCaution {
  id: string;
  icon: string;
  severity: 'critical' | 'tip' | 'seasonal';
  title: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  linkUrl?: string;
  linkLabel?: LocalizedText;
}

export interface GroupTimelineSlot {
  time: string;
  label: LocalizedText;
  detail: LocalizedText;
  highlight?: boolean;
}

export interface GroupCoordinationGuide {
  arrivalTitle: LocalizedText;
  meetingSpotName: LocalizedText;
  meetingSpotLocation: LocalizedText;
  meetingSpotHoursNote: LocalizedText;
  backupSpot: LocalizedText;
  arrivalTimeline: GroupTimelineSlot[];
  departureTitle: LocalizedText;
  recommendedLeaveCityTime: LocalizedText;
  departureTimeline: GroupTimelineSlot[];
}

export interface ShoppingCoupon {
  id: string;
  storeName: LocalizedText;
  category: 'drugstore' | 'electronics' | 'department' | 'airport' | 'card-perk';
  discountBadge: LocalizedText;
  tiers: LocalizedText;
  howToUse: LocalizedText;
  fukuokaLocations: LocalizedText;
  caution?: LocalizedText;
  couponUrl: string;
  couponLinkLabel: LocalizedText;
  lastVerifiedAt: string;
}

export type JapanesePhraseCategory = 'hotel' | 'food' | 'transit' | 'shopping' | 'aot';

export interface JapanesePhrase {
  id: string;
  category: JapanesePhraseCategory;
  zh: string;
  en: string;
  ja: string;
  kana: string;
  romaji: string;
  zhPronunciation: string;
  audioFile?: string;
  note?: LocalizedText;
}

export interface SuicaGuideSection {
  id: string;
  title: LocalizedText;
  badge: LocalizedText;
  steps: LocalizedText[];
  tip?: LocalizedText;
}

export interface SuicaGuide {
  intro: LocalizedText;
  fukuokaGoldenRule: LocalizedText;
  sections: SuicaGuideSection[];
  whereToUse: LocalizedText[];
  cannotUseWarnings: LocalizedText[];
}

export interface PathToLibertyLink {
  id: string;
  group: 'prep' | 'hita' | 'mojiko' | 'food';
  label: LocalizedText;
  url: string;
  note?: LocalizedText;
}

export interface GuidesDataset {
  groupCoordination?: GroupCoordinationGuide;
  shoppingCoupons?: ShoppingCoupon[];
  suicaGuide?: SuicaGuide;
  japanesePhrases?: JapanesePhrase[];
  pathToLibertyLinks?: PathToLibertyLink[];
  arrivalSteps: WorkflowStep[];
  arrivalTransferOptions: {
    id: string;
    name: LocalizedText;
    duration: LocalizedText;
    farePlaceholder: LocalizedText;
    bestFor: LocalizedText;
    steps: LocalizedText[];
    isSample?: boolean;
  }[];
  returnTransferOptions?: {
    id: string;
    name: LocalizedText;
    duration: LocalizedText;
    farePlaceholder: LocalizedText;
    bestFor: LocalizedText;
    steps: LocalizedText[];
    warning?: LocalizedText;
  }[];
  practicalCautions?: PracticalCaution[];
  departureTaxFreeRuleEffectiveDate: string;
  departureTaxFreeIntro: LocalizedText;
  departureSteps: WorkflowStep[];
  hotelBookingChecklist: WorkflowStep[];
  accommodationTaxConfig: {
    municipality: LocalizedText;
    effectiveNote: LocalizedText;
    editableNotice: LocalizedText;
    lastVerifiedAt: string;
    tiers: AccommodationTaxTier[];
  };
  hotelMessageTemplates: HotelMessageTemplate[];
  paymentComparison: PaymentComparisonItem[];
}

// ----------------------------------------------------------------------------
// Module G: Travel Journal & Reflections (旅途紀錄與心得)
// ----------------------------------------------------------------------------
export type JournalCategory = 'general' | 'food' | 'aot' | 'shopping' | 'transit' | 'prep';

export interface TripJournalEntry {
  id: string;
  dayId: string; // 'day-1'..'day-7' | 'prep' | 'overall'
  category: JournalCategory;
  author: string;
  title: string;
  content: string;
  rating?: number; // 1-5
  linkedPlaceId?: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

// ----------------------------------------------------------------------------
// Complete App Dataset & Diagnostics
// ----------------------------------------------------------------------------
export interface AppDataset {
  version: string;
  flights: FlightLeg[];
  hotelsData: HotelsDataset;
  transitLines: TransitLine[];
  stations: Station[];
  places: Place[];
  itinerary: ItineraryDataset;
  guides: GuidesDataset;
  providers: ProviderConfig[];
  externalItems: ExternalItem[];
  checklistState: Record<string, boolean>; // Tracks checked workflow & booking steps
  journalEntries?: TripJournalEntry[];
  sharedMemo?: string;
}

export interface DiagnosticWarning {
  id: string;
  severity: 'high' | 'medium' | 'info';
  type: 'closed-day' | 'opening-hours' | 'tight-transfer' | 'zigzag' | 'luggage-timing';
  dayId: string;
  itemIds: string[];
  message: LocalizedText;
  suggestion: LocalizedText;
}

export interface RouteOptimizationDiff {
  dayId: string;
  beforeOrder: ItineraryItem[];
  afterOrder: ItineraryItem[];
  distanceBeforeKm: number;
  distanceAfterKm: number;
  savedKm: number;
  estimatedHopsSaved: number;
  changed: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
