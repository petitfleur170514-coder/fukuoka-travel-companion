import { describe, it, expect } from 'vitest';
import { getSeedDataset } from '../../data/seedData';
import { optimizeDayRoute, findPointToPointRoute } from '../routeOptimizer';
import { analyzeDayDiagnostics } from '../diagnostics';
import { calculateAccommodationTax } from '../taxCalculator';
import { externalSourceService } from '../../services/externalSourceService';
import { parsePlacesCsv, validateDataset } from '../../services/schemaValidator';
import { getAllRouteEndpoints, planSmartRoute } from '../smartRoutePlanner';
import {
  applyCompanionSyncPackage,
  buildCompanionSyncUrl,
  decodeCompanionSyncInput,
} from '../../services/syncService';

describe('Fukuoka Travel Companion — Core Logic & Services', () => {
  const dataset = getSeedDataset();
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );

  it('validates the full seed dataset with zero schema errors and zero broken FKs', () => {
    const result = validateDataset(dataset);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('optimizes a Fukuoka city zigzag route and reduces travel distance while preserving locked anchors', () => {
    const zigzagDay = {
      id: 'day-zigzag-test',
      dayNumber: 5,
      date: '2027-02-01',
      dayOfWeek: 1,
      title: { en: 'Synthetic Zigzag Day', zh: '測試折返日' },
      items: [
        { id: 'z1', kind: 'place' as const, slot: 'morning' as const, startTime: '09:30', durationMin: 60, placeId: 'place-ohori-park' },
        { id: 'z2', kind: 'place' as const, slot: 'morning' as const, startTime: '11:00', durationMin: 45, placeId: 'place-kushida-shrine' },
        { id: 'z3', kind: 'place' as const, slot: 'afternoon' as const, startTime: '12:15', durationMin: 60, placeId: 'place-shinshin-ramen' },
        { id: 'z4', kind: 'place' as const, slot: 'afternoon' as const, startTime: '13:45', durationMin: 90, placeId: 'place-one-fukuoka-parco' },
        { id: 'z5', kind: 'place' as const, slot: 'evening' as const, startTime: '17:15', durationMin: 90, placeId: 'place-fukuoka-tower' },
      ],
    };
    const diff = optimizeDayRoute(zigzagDay, dataset, activeHotel);
    expect(diff.changed).toBe(true);
    expect(diff.distanceAfterKm).toBeLessThan(diff.distanceBeforeKm);
    expect(diff.savedKm).toBeGreaterThan(0);

    // Day 1 has locked arrival flight & hotel anchors — must stay fixed
    const day1 = dataset.itinerary.days.find((d) => d.id === 'day-1')!;
    const diff1 = optimizeDayRoute(day1, dataset, activeHotel);
    expect(diff1.afterOrder[0].id).toBe('it-d1-khh');
    expect(diff1.afterOrder[0].locked).toBe(true);
  });

  it('detects zigzag on a backtracking day and closed-day conflict when a Monday-closed place is scheduled on Monday (Day 5)', () => {
    const zigzagDay = {
      id: 'day-zigzag-test',
      dayNumber: 5,
      date: '2027-02-01',
      dayOfWeek: 1,
      title: { en: 'Synthetic Zigzag Day', zh: '測試折返日' },
      items: [
        { id: 'z1', kind: 'place' as const, slot: 'morning' as const, startTime: '09:30', durationMin: 60, placeId: 'place-ohori-park' },
        { id: 'z2', kind: 'place' as const, slot: 'morning' as const, startTime: '11:00', durationMin: 45, placeId: 'place-kushida-shrine' },
        { id: 'z3', kind: 'place' as const, slot: 'evening' as const, startTime: '17:15', durationMin: 90, placeId: 'place-fukuoka-tower' },
      ],
    };
    const zigzagWarnings = analyzeDayDiagnostics(zigzagDay, dataset, activeHotel);
    expect(zigzagWarnings.some((w) => w.type === 'zigzag')).toBe(true);

    const day5 = dataset.itinerary.days.find((d) => d.id === 'day-5')!; // Monday 2027-02-01 (dayOfWeek = 1)
    const modifiedDay5 = {
      ...day5,
      items: [
        ...day5.items,
        {
          id: 'test-art-museum',
          kind: 'place' as const,
          slot: 'morning' as const,
          startTime: '10:00',
          durationMin: 60,
          placeId: 'place-fukuoka-art-museum', // Closed Mondays
        },
      ],
    };
    const day5Warnings = analyzeDayDiagnostics(modifiedDay5, dataset, activeHotel);
    expect(day5Warnings.some((w) => w.type === 'closed-day')).toBe(true);
  });

  it('finds direct Nanakuma Line route from Hakata to Kushida Shrine and 1-transfer route to Dazaifu', () => {
    const direct = findPointToPointRoute(
      'st-hakata',
      'st-kushida-shrine',
      dataset.transitLines,
      dataset.stations
    );
    expect(direct).not.toBeNull();
    expect(direct!.legs.length).toBe(1);
    expect(direct!.legs[0].line.id).toBe('line-nanakuma');
    expect(direct!.legs[0].stopCount).toBe(1);

    const dazaifu = findPointToPointRoute(
      'st-hakata',
      'st-dazaifu',
      dataset.transitLines,
      dataset.stations
    );
    expect(dazaifu).not.toBeNull();
    expect(dazaifu!.legs.length).toBe(2);
  });

  it('calculates Fukuoka City & Prefecture accommodation tax accurately from guides.json tiers', () => {
    const tiers = dataset.guides.accommodationTaxConfig.tiers;
    // ¥24,000 room for 2 guests = ¥12,000/person (< ¥20,000) -> ¥200/person/night * 2 * 3 = ¥1,200
    const lowTier = calculateAccommodationTax({
      roomNightlyBaseYen: 24000,
      guests: 2,
      nights: 3,
      tiers,
    });
    expect(lowTier.taxPerPersonPerNightYen).toBe(200);
    expect(lowTier.prefecturalPartPerPersonPerNightYen).toBe(50);
    expect(lowTier.totalTaxYen).toBe(1200);

    // ¥46,000 room for 2 guests = ¥23,000/person (>= ¥20,000) -> ¥500/person/night * 2 * 2 = ¥2,000
    const highTier = calculateAccommodationTax({
      roomNightlyBaseYen: 46000,
      guests: 2,
      nights: 2,
      tiers,
    });
    expect(highTier.taxPerPersonPerNightYen).toBe(500);
    expect(highTier.totalTaxYen).toBe(2000);
  });

  it('detects ChicTrip / Klook / Booking providers and parses pasted snippets cleanly', () => {
    const parsedChic = externalSourceService.parsePastedSnippet(
      '去趣推薦 天神大名咖啡 https://www.chictrip.com.tw/place/daimyo-cafe',
      dataset.providers,
      dataset.stations
    );
    expect(parsedChic.providerId).toBe('chictrip');
    expect(parsedChic.suggestedNeighborhood).toBe('tenjin');
    expect(parsedChic.detectedUrl).toBe('https://www.chictrip.com.tw/place/daimyo-cafe');

    const parsedBooking = externalSourceService.parsePastedSnippet(
      'https://www.booking.com/hotel/jp/miyako-hakata.html',
      dataset.providers,
      dataset.stations
    );
    expect(parsedBooking.providerId).toBe('booking');
    expect(parsedBooking.suggestedTargetType).toBe('hotel');
    expect(parsedBooking.suggestedNeighborhood).toBe('hakata');
  });

  it('parses batch CSV places into valid Place records', () => {
    const csv = `name_en,name_zh,name_ja,category,neighborhood,nearestStationId,walkMinutes,estimatedDurationMin,priceTier,lat,lng,providerId
Ichiran Main Shop,一蘭拉麵總本店,一蘭 本社総本店,food,nakasu,st-nakasu-kawabata,2,45,$,33.5934,130.4055,chictrip`;
    const { places, errors } = parsePlacesCsv(csv);
    expect(errors).toEqual([]);
    expect(places.length).toBe(1);
    expect(places[0].name.zh).toBe('一蘭拉麵總本店');
    expect(places[0].source.providerId).toBe('chictrip');
  });

  it('plans multi-modal smart routes for Airport->Hotel, Hotel->Hita AoT, and flags Cash-Only destinations', () => {
    const endpoints = getAllRouteEndpoints(dataset);
    const airport = endpoints.find((e) => e.id === 'ep-airport-intl')!;
    const hotel = endpoints.find((e) => e.isActiveHotel)!;
    const hitaAnnex = endpoints.find((e) => e.id === 'ep-place-place-hita-aot-annex')!;
    const sofuren = endpoints.find((e) => e.id === 'ep-place-place-hita-sofuren')!;

    // 3 travelers Airport -> Hotel recommends 3-person Taxi + Bus + Shuttle/Subway
    const arrPlan = planSmartRoute(airport, hotel, dataset, 3);
    expect(arrPlan.options.length).toBe(3);
    expect(arrPlan.options[0].recommended).toBe(true);
    expect(arrPlan.options[0].id).toBe('opt-airport-taxi');

    // Hotel -> Hita AoT compares Car (w/ snow tires) + JR + SUNQ Bus
    const hitaPlan = planSmartRoute(hotel, hitaAnnex, dataset, 3);
    expect(hitaPlan.options.length).toBe(3);
    expect(hitaPlan.options.some((o) => o.id === 'opt-fuk-hita-car')).toBe(true);
    expect(hitaPlan.options.some((o) => o.id === 'opt-fuk-hita-jr')).toBe(true);
    expect(hitaPlan.options.some((o) => o.id === 'opt-fuk-hita-bus')).toBe(true);

    // Destination Sofuren automatically triggers CASH ONLY alert
    const foodPlan = planSmartRoute(hitaAnnex, sofuren, dataset, 3);
    expect(foodPlan.destinationPaymentAlert).toBeDefined();
    expect(foodPlan.destinationPaymentAlert!.zh).toContain('僅收現金');
  });

  it('encodes & decodes companion sync link and merges journal entries without erasing local notes', () => {
    const aliceDataset = {
      ...dataset,
      journalEntries: [
        ...(dataset.journalEntries ?? []),
        {
          id: 'j-alice-1',
          dayId: 'day-2',
          category: 'aot' as const,
          author: '建亨',
          title: '兵長銅像超帥！',
          content: '一出日田站就看到里維兵長！',
          rating: 5,
          createdAt: '2027-01-29T02:00:00.000Z',
          updatedAt: '2027-01-29T02:00:00.000Z',
        },
      ],
      sharedMemo: '公費先墊 ¥10,000',
    };

    const { url } = buildCompanionSyncUrl(aliceDataset, '建亨');
    const { pkg, error } = decodeCompanionSyncInput(url);
    expect(error).toBeNull();
    expect(pkg).not.toBeNull();
    expect(pkg!.updatedBy).toBe('建亨');

    const bobDataset = {
      ...dataset,
      journalEntries: [
        ...(dataset.journalEntries ?? []),
        {
          id: 'j-bob-1',
          dayId: 'day-4',
          category: 'food' as const,
          author: '又瑄',
          title: '唐戶市場河豚壽司超新鮮',
          content: '週日 10 點去剛剛好！',
          rating: 5,
          createdAt: '2027-01-31T02:00:00.000Z',
          updatedAt: '2027-01-31T02:00:00.000Z',
        },
      ],
    };

    const syncedBob = applyCompanionSyncPackage(bobDataset, pkg!);
    const entryIds = (syncedBob.journalEntries ?? []).map((j) => j.id);
    expect(entryIds).toContain('j-alice-1');
    expect(entryIds).toContain('j-bob-1');
    expect(syncedBob.sharedMemo).toBe('公費先墊 ¥10,000');
  });

  it('schedules Plan A across Days 4–7 with zero closed-day, opening-hours, tight-transfer, or zigzag warnings', () => {
    for (const dayId of ['day-4', 'day-5', 'day-6', 'day-7']) {
      const day = dataset.itinerary.days.find((d) => d.id === dayId)!;
      expect(day.items.length).toBeGreaterThanOrEqual(5);
      const conflicts = analyzeDayDiagnostics(day, dataset, activeHotel).filter(
        (w) => w.severity !== 'info'
      );
      expect(conflicts, `Unexpected diagnostics on ${dayId}: ${JSON.stringify(conflicts)}`).toEqual([]);
    }
  });
});
