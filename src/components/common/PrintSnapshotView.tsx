import React from 'react';
import { Printer, X, Plane, Building2, Calendar, Train } from 'lucide-react';
import type { AppDataset, LanguageMode } from '../../types';
import { DAY_NAMES, getLocalized, t } from '../../logic/i18n';

interface PrintSnapshotViewProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onClose: () => void;
}

export const PrintSnapshotView: React.FC<PrintSnapshotViewProps> = ({
  dataset,
  lang,
  onClose,
}) => {
  const activeHotel = dataset.hotelsData.hotels.find(
    (h) => h.id === dataset.hotelsData.activeHotelId
  );
  const hotelStation = dataset.stations.find((s) => s.id === activeHotel?.nearestStationId);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-slate-900">
      {/* Screen-only toolbar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white no-print">
        <div>
          <p className="font-bold text-sm">
            {t('Offline / Printable Trip Sheet', '離線列印／PDF 隨身行程表', lang)}
          </p>
          <p className="text-xs text-slate-300">
            {t('Save as PDF to use inside Fukuoka subways with zero roaming data.', '可另存為 PDF，在地鐵站或無漫遊時也能離線查閱。', lang)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
          >
            <Printer className="h-4 w-4" />
            {t('Print / Save PDF', '列印／另存 PDF', lang)}
          </button>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold hover:bg-slate-600"
          >
            <X className="h-4 w-4" />
            {t('Back to App', '返回 App', lang)}
          </button>
        </div>
      </div>

      {/* Printable content */}
      <div className="mx-auto max-w-4xl p-6 sm:p-10 space-y-8">
        <header className="border-b-4 border-slate-900 pb-4 flex flex-wrap justify-between items-end gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              TAIWAN ↔ FUKUOKA (福岡) · OFFLINE TRAVEL SNAPSHOT
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              {getLocalized(dataset.itinerary.tripTitle, lang)}
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Generated {new Date().toISOString().slice(0, 10)} · Police 110 / Ambulance 119 · JNTO 24H 中文熱線 050-3816-2787
          </p>
        </header>

        {/* Flights */}
        <section className="print-avoid-break">
          <h2 className="flex items-center gap-2 text-base font-extrabold uppercase tracking-wide border-b border-slate-300 pb-1.5 mb-3">
            <Plane className="h-4 w-4 text-orange-600" />
            {t('Flights & Booking References', '航班與訂位代號', lang)}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {dataset.flights.map((f) => (
              <div key={f.id} className="rounded-lg border border-slate-300 p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-sm">
                  <span>
                    {f.departureAirport.code} → {f.arrivalAirport.code} ({f.flightNumber})
                  </span>
                  <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                    REF: {f.bookingReference}
                  </span>
                </div>
                <p className="text-slate-700">{getLocalized(f.airline, lang)}</p>
                <p>
                  <strong>DEP:</strong> {f.departureAirport.date} {f.departureAirport.localTime}{' '}
                  {f.departureAirport.timezone} ({f.departureAirport.terminal})
                </p>
                <p>
                  <strong>ARR:</strong> {f.arrivalAirport.date} {f.arrivalAirport.localTime}{' '}
                  {f.arrivalAirport.timezone} ({f.arrivalAirport.terminal})
                </p>
                <p className="text-slate-600">{getLocalized(f.baggageAllowance, lang)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Active Trip Hotel Japanese Taxi Card */}
        {activeHotel && (
          <section className="print-avoid-break rounded-xl border-2 border-slate-900 p-4 bg-slate-50">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide mb-2">
              <Building2 className="h-4 w-4 text-orange-600" />
              {t('Trip Hotel — Japanese Taxi / Reception Card', '本趟主飯店 — 日文地址卡', lang)}
            </h2>
            <p className="text-xl font-extrabold text-slate-950">{activeHotel.name.ja}</p>
            <p className="text-base font-bold text-slate-800 mt-1">{activeHotel.address.ja}</p>
            <p className="text-xs text-slate-600 mt-2">
              {getLocalized(activeHotel.name, lang)} ·{' '}
              {hotelStation ? `${hotelStation.name.zh} / ${hotelStation.name.en} (${hotelStation.codes.join('/')})` : ''}{' '}
              · {activeHotel.recommendedExit} · Walk {activeHotel.walkMinutes} min · Check-in{' '}
              {activeHotel.checkInTime} / Check-out {activeHotel.checkOutTime}
            </p>
          </section>
        )}

        {/* Quick Transit & Tax-Free Reminders */}
        <section className="print-avoid-break grid sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-slate-300 p-3">
            <h3 className="flex items-center gap-1.5 font-extrabold text-slate-900 mb-1.5">
              <Train className="h-4 w-4 text-orange-600" />
              {t('Fukuoka Subway Quick Notes', '福岡地下鐵必記重點', lang)}
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-slate-700">
              <li>Kuko Line (Orange): FUK Domestic ↔ Hakata (5m) ↔ Tenjin (11m)</li>
              <li>Nanakuma Line (Green): Hakata ↔ Kushida Shrine/Canal City (2m) ↔ Tenjin-Minami (5m)</li>
              <li>Contactless Credit Card Tap: Auto ¥640 daily cap (3am–3am, same card & device)</li>
            </ul>
          </div>
          <div className="rounded-lg border border-slate-300 p-3">
            <h3 className="font-extrabold text-slate-900 mb-1.5">
              {t('Post-Nov 2026 Airport Tax-Free Reminder', '2026/11 新制機場退稅提醒', lang)}
            </h3>
            <p className="text-slate-700">
              {t(
                'Arrive FUK International 3 hrs early. Verify tax-free items via Visit Japan Web (airport Wi-Fi) or Tax Refund Kiosk BEFORE checking bags.',
                '起飛前 3 小時抵福岡國際線；務必於「託運行李前」使用機場專用 Wi-Fi 透過 Visit Japan Web 或退稅機台完成海關確認。',
                lang
              )}
            </p>
          </div>
        </section>

        {/* Daily Itinerary */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold uppercase tracking-wide border-b border-slate-300 pb-1.5">
            <Calendar className="h-4 w-4 text-orange-600" />
            {t('Daily Itinerary', '每日行程總覽', lang)}
          </h2>
          {dataset.itinerary.days.map((day) => (
            <div key={day.id} className="print-avoid-break rounded-lg border border-slate-300 p-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2">
                <h3 className="font-extrabold text-sm">
                  Day {day.dayNumber} ({day.date} {getLocalized(DAY_NAMES[day.dayOfWeek], lang)}) —{' '}
                  {getLocalized(day.title, lang)}
                </h3>
              </div>
              <ol className="space-y-1.5 text-xs">
                {day.items.map((item, idx) => {
                  const place = item.placeId
                    ? dataset.places.find((p) => p.id === item.placeId)
                    : undefined;
                  const flight = item.flightId
                    ? dataset.flights.find((f) => f.id === item.flightId)
                    : undefined;
                  const hotel = item.hotelId
                    ? dataset.hotelsData.hotels.find((h) => h.id === item.hotelId)
                    : undefined;
                  const ext = item.externalItemId
                    ? dataset.externalItems.find((e) => e.id === item.externalItemId)
                    : undefined;

                  const title = place
                    ? `${getLocalized(place.name, lang)} ${place.name.ja ? `(${place.name.ja})` : ''}`
                    : flight
                      ? `Flight ${flight.flightNumber}: ${flight.departureAirport.code} → ${flight.arrivalAirport.code}`
                      : hotel
                        ? getLocalized(hotel.name, lang)
                        : ext
                          ? getLocalized(ext.title, lang)
                          : getLocalized(item.customTitle, lang) || 'Custom Stop';

                  const station = place
                    ? dataset.stations.find((s) => s.id === place.nearestStationId)
                    : undefined;

                  return (
                    <li key={item.id} className="flex gap-2">
                      <span className="font-mono font-bold text-slate-500 w-12 shrink-0">
                        {item.startTime || `#${idx + 1}`}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900">{title}</span>
                        {station && (
                          <span className="ml-2 text-slate-600">
                            [{station.codes.join('/')} {station.name.ja || station.name.en}
                            {place?.recommendedExit ? ` · ${place.recommendedExit}` : ''}]
                          </span>
                        )}
                        {item.notes && (
                          <p className="text-slate-600 mt-0.5">{getLocalized(item.notes, lang)}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
