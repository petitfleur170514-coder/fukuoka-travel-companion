import type { Hotel, Place, Station } from '../types';

export const GROUP_GOOGLE_MAPS_LIST_URL = 'https://maps.app.goo.gl/b9SBYFB93HgFEm3U6';

/**
 * Builds a clean, reliable Google Maps search URL for any Place, Hotel, or Station.
 * Prefers Japanese name + address for pinpoint accuracy in Japan.
 */
export function buildPlaceGoogleMapsUrl(place: Place): string {
  const existingMapLink = place.externalLinks?.find(
    (lnk) => lnk.providerId === 'google-maps' && lnk.url
  )?.url;
  if (existingMapLink) return existingMapLink;

  const query = place.name.ja
    ? `${place.name.ja} ${place.address.ja ?? ''}`.trim()
    : `${place.name.en} Fukuoka Japan`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildHotelGoogleMapsUrl(hotel: Hotel): string {
  const query = hotel.name.ja
    ? `${hotel.name.ja} ${hotel.address.ja ?? ''}`.trim()
    : `${hotel.name.en} Fukuoka Japan`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildStationGoogleMapsUrl(station: Station): string {
  const query = station.name.ja
    ? `${station.name.ja}駅`
    : `${station.name.en} Station Japan`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
