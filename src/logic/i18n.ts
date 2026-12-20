import type { LanguageMode, LocalizedText } from '../types';

export function getLocalized(text: LocalizedText | undefined, lang: LanguageMode): string {
  if (!text) return '';
  if (lang === 'en') return text.en;
  if (lang === 'zh') return text.zh;
  if (text.en === text.zh) return text.en;
  return `${text.zh} / ${text.en}`;
}

export function t(en: string, zh: string, lang: LanguageMode): string {
  if (lang === 'en') return en;
  if (lang === 'zh') return zh;
  return `${zh} · ${en}`;
}

export const DAY_NAMES: LocalizedText[] = [
  { en: 'Sun', zh: '週日' },
  { en: 'Mon', zh: '週一' },
  { en: 'Tue', zh: '週二' },
  { en: 'Wed', zh: '週三' },
  { en: 'Thu', zh: '週四' },
  { en: 'Fri', zh: '週五' },
  { en: 'Sat', zh: '週六' },
];

export const NEIGHBORHOOD_LABELS: Record<string, LocalizedText> = {
  hakata: { en: 'Hakata', zh: '博多', ja: '博多' },
  nakasu: { en: 'Nakasu / Canal City', zh: '中洲・運河城', ja: '中洲・キャナルシティ' },
  tenjin: { en: 'Tenjin', zh: '天神', ja: '天神' },
  'ohori-momochi': { en: 'Ohori / Momochi', zh: '大濠・百道濱', ja: '大濠・ももち' },
  daytrip: { en: 'Day Trips', zh: '近郊一日遊', ja: '日帰り' },
  airport: { en: 'Fukuoka Airport', zh: '福岡機場', ja: '福岡空港' },
};

export const CATEGORY_LABELS: Record<string, LocalizedText> = {
  landmark: { en: 'Landmarks & Culture', zh: '景點與地標' },
  food: { en: 'Food, Ramen & Cafes', zh: '美食・屋台・咖啡' },
  shopping: { en: 'Shopping & Malls', zh: '購物與百貨' },
  daytrip: { en: 'Day Trips', zh: '近郊一日遊' },
  essential: { en: 'Travel Essentials', zh: '實用補給・置物櫃' },
};

export const TAG_LABELS: Record<string, LocalizedText> = {
  'rainy-day': { en: 'Rainy Day', zh: '雨天備案' },
  'night-view': { en: 'Night View', zh: '夜景／夜晚' },
  'local-food': { en: 'Local Food', zh: '在地美食' },
  'tax-free': { en: 'Tax-Free', zh: '可辦退稅' },
  'luggage-friendly': { en: 'Luggage Friendly', zh: '行李友善' },
  'family-friendly': { en: 'Family Friendly', zh: '親子友善' },
  'coffee-dessert': { en: 'Coffee & Sweets', zh: '咖啡甜點' },
  'hidden-gem': { en: 'Hidden Gem', zh: '小眾特色' },
  'aot-merch': { en: '⚔️ Attack on Titan', zh: '⚔️ 進擊的巨人朝聖／周邊' },
  'viral-hit': { en: '🔥 YT / Threads Viral', zh: '🔥 YT／Threads 爆紅' },
  'group-wishlist': { en: '⭐ Our Google Maps List', zh: '⭐ 我們清單（24點）' },
};

export const PERK_LABELS: Record<string, LocalizedText> = {
  'station-connected': { en: 'Station-Connected', zh: '車站直結' },
  'public-bath': { en: 'Public Bath / Onsen', zh: '大浴場／溫泉' },
  'room-18m2-plus': { en: 'Room 18m²+', zh: '房型 18m² 以上' },
  breakfast: { en: 'Great Breakfast', zh: '口碑早餐' },
  'luggage-friendly': { en: 'Luggage Friendly', zh: '行李友善' },
};
