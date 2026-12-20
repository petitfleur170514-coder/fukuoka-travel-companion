import type { AccommodationTaxTier } from '../types';

export interface TaxEstimateInput {
  roomNightlyBaseYen: number; // Total room base rate per night (excl. meals/consumption tax)
  guests: number;
  nights: number;
  tiers: AccommodationTaxTier[];
}

export interface TaxEstimateResult {
  perPersonPerNightBaseYen: number;
  taxPerPersonPerNightYen: number;
  prefecturalPartPerPersonPerNightYen: number;
  cityPartPerPersonPerNightYen: number;
  totalTaxYen: number;
  matchedTier: AccommodationTaxTier | null;
}

/**
 * Configurable Fukuoka City & Prefecture Accommodation Tax Estimator.
 * Reads tiers dynamically from guides.json so future municipal updates require zero UI changes.
 */
export function calculateAccommodationTax(input: TaxEstimateInput): TaxEstimateResult {
  const guests = Math.max(1, Math.floor(input.guests || 1));
  const nights = Math.max(1, Math.floor(input.nights || 1));
  const roomRate = Math.max(0, Number(input.roomNightlyBaseYen) || 0);
  const perPersonRate = Math.floor(roomRate / guests);

  const sortedTiers = [...input.tiers].sort((a, b) => {
    if (a.maxNightlyRateYen === null) return 1;
    if (b.maxNightlyRateYen === null) return -1;
    return a.maxNightlyRateYen - b.maxNightlyRateYen;
  });

  const matchedTier =
    sortedTiers.find(
      (tier) => tier.maxNightlyRateYen === null || perPersonRate <= tier.maxNightlyRateYen
    ) ?? null;

  const taxPerPerson = matchedTier?.taxPerPersonPerNightYen ?? 0;
  const prefPart = matchedTier?.includesPrefecturalYen ?? 0;
  const cityPart = Math.max(0, taxPerPerson - prefPart);

  return {
    perPersonPerNightBaseYen: perPersonRate,
    taxPerPersonPerNightYen: taxPerPerson,
    prefecturalPartPerPersonPerNightYen: prefPart,
    cityPartPerPersonPerNightYen: cityPart,
    totalTaxYen: taxPerPerson * guests * nights,
    matchedTier,
  };
}
