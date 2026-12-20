import flightsRaw from './flights.json';
import hotelsRaw from './hotels.json';
import transitLinesRaw from './transit-lines.json';
import stationsRaw from './stations.json';
import placesRaw from './places.json';
import itineraryRaw from './itinerary.json';
import guidesRaw from './guides.json';
import providersRaw from './providers.json';
import externalItemsRaw from './external-items.json';
import type {
  AppDataset,
  ExternalItem,
  FlightLeg,
  GuidesDataset,
  HotelsDataset,
  ItineraryDataset,
  Place,
  ProviderConfig,
  Station,
  TransitLine,
} from '../types';

export const SEED_VERSION = '1.0.0';

export function getSeedDataset(): AppDataset {
  return structuredClone({
    version: SEED_VERSION,
    flights: flightsRaw as FlightLeg[],
    hotelsData: hotelsRaw as HotelsDataset,
    transitLines: transitLinesRaw as TransitLine[],
    stations: stationsRaw as Station[],
    places: placesRaw as Place[],
    itinerary: itineraryRaw as ItineraryDataset,
    guides: guidesRaw as GuidesDataset,
    providers: providersRaw as ProviderConfig[],
    externalItems: externalItemsRaw as ExternalItem[],
    checklistState: {},
  });
}
