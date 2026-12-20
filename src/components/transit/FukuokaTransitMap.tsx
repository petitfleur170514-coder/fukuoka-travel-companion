import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import type { LanguageMode, Station, TransitLine } from '../../types';
import { t } from '../../logic/i18n';

interface FukuokaTransitMapProps {
  lines: TransitLine[];
  stations: Station[];
  selectedLineId: string | null;
  selectedStationId: string | null;
  activeHotelStationId?: string;
  onSelectLine: (lineId: string | null) => void;
  onSelectStation: (stationId: string) => void;
  lang: LanguageMode;
}

export const FukuokaTransitMap: React.FC<FukuokaTransitMapProps> = ({
  lines,
  stations,
  selectedLineId,
  selectedStationId,
  activeHotelStationId,
  onSelectLine,
  onSelectStation,
  lang,
}) => {
  const [zoom, setZoom] = useState(1);

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  const buildPolylinePoints = (line: TransitLine) =>
    line.stationIds
      .map((id) => stationMap.get(id))
      .filter((s): s is Station => Boolean(s))
      .map((s) => `${s.mapPos.x},${s.mapPos.y}`)
      .join(' ');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Map Controls & Line Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onSelectLine(null)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              selectedLineId === null
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            {t('All Lines', '全部路線', lang)}
          </button>
          {lines.map((line) => {
            const active = selectedLineId === line.id;
            return (
              <button
                key={line.id}
                onClick={() => onSelectLine(active ? null : line.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition border ${
                  active
                    ? 'ring-2 ring-white border-white'
                    : 'border-transparent opacity-90 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: line.color,
                  color: line.textColor ?? '#FFFFFF',
                }}
              >
                <span className="font-mono text-[10px] bg-black/20 rounded px-1">
                  {line.code}
                </span>
                <span>{lang === 'en' ? line.name.en.split(' ')[0] : line.name.zh.replace('地下鐵', '')}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-mono w-11 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setZoom(1);
              onSelectLine(null);
            }}
            className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
            title="Reset view"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable / Zoomable SVG Schematic Canvas */}
      <div className="overflow-x-auto bg-slate-50/70 p-2 sm:p-4">
        <div
          style={{
            width: `${zoom * 100}%`,
            minWidth: '720px',
            transition: 'width 180ms ease',
          }}
        >
          <svg
            viewBox="0 0 900 475"
            className="w-full h-auto select-none"
            role="img"
            aria-label="Fukuoka Interactive Subway and Rail Schematic Map"
          >
            {/* Subtle Transit Map Grid & Zone Labels */}
            <defs>
              <pattern id="fukGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="900" height="475" rx="14" fill="url(#fukGrid)" />

            {/* Geographic zone backdrop badges */}
            <rect x="42" y="130" width="185" height="90" rx="12" fill="#e0f2fe" fillOpacity="0.45" />
            <text x="54" y="148" fontSize="10" fontWeight="700" fill="#0369a1">
              OHORI / MOMOCHI 大濠・百道
            </text>

            <rect x="242" y="130" width="150" height="200" rx="12" fill="#fef3c7" fillOpacity="0.4" />
            <text x="254" y="148" fontSize="10" fontWeight="700" fill="#b45309">
              TENJIN 天神商圈
            </text>

            <rect x="405" y="130" width="165" height="200" rx="12" fill="#fce7f3" fillOpacity="0.35" />
            <text x="417" y="148" fontSize="10" fontWeight="700" fill="#9d174d">
              NAKASU / CANAL CITY 中洲
            </text>

            <rect x="615" y="130" width="105" height="95" rx="12" fill="#dcfce7" fillOpacity="0.45" />
            <text x="628" y="148" fontSize="10" fontWeight="700" fill="#166534">
              HAKATA 博多樞紐
            </text>

            <rect x="752" y="130" width="128" height="95" rx="12" fill="#ffedd5" fillOpacity="0.55" />
            <text x="765" y="148" fontSize="10" fontWeight="700" fill="#c2410c">
              AIRPORT 福岡機場
            </text>

            {/* Underground Walking Transfer Link at Tenjin (Chikagai) */}
            <path
              d="M 310 175 L 270 240 L 350 295"
              fill="none"
              stroke="#64748b"
              strokeWidth="3"
              strokeDasharray="5 5"
              opacity={selectedLineId ? 0.25 : 0.75}
            />
            <text x="315" y="242" fontSize="9.5" fontWeight="600" fill="#475569">
              Underground Walk (5–7m)
            </text>

            {/* Render Transit Lines */}
            {lines.map((line) => {
              const isSelected = selectedLineId === line.id;
              const isDimmed = selectedLineId !== null && !isSelected;
              const isRail = line.operator === 'jr' || line.operator === 'nishitetsu';
              return (
                <g
                  key={line.id}
                  onClick={() => onSelectLine(isSelected ? null : line.id)}
                  className="cursor-pointer"
                >
                  <polyline
                    points={buildPolylinePoints(line)}
                    fill="none"
                    stroke={line.color}
                    strokeWidth={isSelected ? 10 : isRail ? 5.5 : 7.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={isRail ? '10 6' : undefined}
                    opacity={isDimmed ? 0.16 : 0.92}
                  />
                </g>
              );
            })}

            {/* Render Stations */}
            {stations.map((st) => {
              const isSelected = selectedStationId === st.id;
              const isHotelHub = activeHotelStationId === st.id;
              const onSelectedLine =
                !selectedLineId || st.lineIds.includes(selectedLineId);
              const isTransfer = st.lineIds.length > 1;
              const primaryLine = lines.find((l) => l.id === st.lineIds[0]);

              // Label offset for neat readability
              const labelBelow =
                st.id === 'st-gion' ||
                st.id === 'st-ohorikoen' ||
                st.id === 'st-tojinmachi' ||
                st.id === 'st-kushida-shrine' ||
                st.id === 'st-tenjin-minami' ||
                st.id === 'st-dazaifu' ||
                st.id === 'st-yanagawa' ||
                st.id === 'st-yufuin';

              return (
                <g
                  key={st.id}
                  transform={`translate(${st.mapPos.x}, ${st.mapPos.y})`}
                  onClick={() => onSelectStation(st.id)}
                  className="cursor-pointer"
                  opacity={onSelectedLine ? 1 : 0.25}
                >
                  {/* Active Hotel Pulse Ring */}
                  {isHotelHub && (
                    <circle
                      r={18}
                      fill="#f97316"
                      fillOpacity="0.2"
                      stroke="#ea580c"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                  )}

                  {/* Selected Halo */}
                  {isSelected && (
                    <circle r={16} fill="#0f172a" fillOpacity="0.16" />
                  )}

                  {/* Station Node */}
                  <circle
                    r={isTransfer ? 10 : 8}
                    fill="#ffffff"
                    stroke={isSelected ? '#0f172a' : primaryLine?.color ?? '#334155'}
                    strokeWidth={isSelected ? 4.5 : 3.5}
                  />
                  {isTransfer && <circle r={3.5} fill="#0f172a" />}

                  {/* Station Code Pill */}
                  <g transform={`translate(0, ${labelBelow ? 22 : -20})`}>
                    <rect
                      x={-22}
                      y={-9}
                      width={44}
                      height={15}
                      rx={4}
                      fill={isSelected ? '#0f172a' : primaryLine?.color ?? '#334155'}
                    />
                    <text
                      textAnchor="middle"
                      y={2}
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#ffffff"
                    >
                      {st.codes[0]}
                    </text>
                  </g>

                  {/* Bilingual + JP Label */}
                  <text
                    textAnchor="middle"
                    y={labelBelow ? 40 : -34}
                    fontSize="11"
                    fontWeight="800"
                    fill="#0f172a"
                  >
                    {lang === 'en' ? st.name.en.split(' (')[0] : st.name.zh}
                  </text>
                  <text
                    textAnchor="middle"
                    y={labelBelow ? 52 : -22}
                    fontSize="9"
                    fontWeight="600"
                    fill="#475569"
                  >
                    {lang === 'bilingual'
                      ? `${st.name.en.split(' (')[0]} · ${st.name.ja ?? ''}`
                      : st.name.ja ?? st.name.en}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2.5 text-[11px] text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-3 w-3 rounded-full border-2 border-slate-900 bg-white inline-block" />
            {t('Click any station for exits, lockers & fares', '點擊任一站點查看出口、置物櫃與票價', lang)}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">
            <span className="h-3 w-3 rounded-full border-2 border-dashed border-orange-600 bg-orange-100 inline-block" />
            {t('Active Trip Hotel Station', '本趟主飯店最近車站', lang)}
          </span>
        </div>
        <span className="font-semibold text-slate-500">
          {t('Solid = Subway (¥640 Tap Cap) · Dashed = JR / Nishitetsu', '實線＝地下鐵（刷卡每日上限 ¥640）· 虛線＝JR／西鐵', lang)}
        </span>
      </div>
    </div>
  );
};
