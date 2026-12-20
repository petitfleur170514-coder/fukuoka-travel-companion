import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Map as MapIcon, List, ChevronRight } from 'lucide-react';
import type { LanguageMode, Station, TransitLine } from '../../types';
import { getLocalized, t } from '../../logic/i18n';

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

/**
 * Custom metro-grade SVG paths per line so branches (e.g. Nishitetsu -> Dazaifu & Yanagawa,
 * JR -> Kidonanzoin & Hita -> Yufuin) render like an authentic Japanese transit schematic
 * with crisp orthogonal/45-degree geometry and zero messy diagonal crossings.
 */
function buildLinePaths(line: TransitLine, stationMap: Map<string, Station>): string[] {
  const pt = (id: string) => {
    const s = stationMap.get(id);
    return s ? `${s.mapPos.x} ${s.mapPos.y}` : '';
  };

  if (line.id === 'line-nanakuma') {
    // Yakuin -> Tenjin-Minami -> Kushida Shrine -> elbow -> Hakata
    return [`M ${pt('st-yakuin')} L 325 295 L ${pt('st-tenjin-minami')} L ${pt('st-kushida-shrine')} L 660 295 L ${pt('st-hakata')}`];
  }
  if (line.id === 'line-hakozaki') {
    return [`M ${pt('st-nakasu-kawabata')} L 470 90 L ${pt('st-gofukumachi')} L ${pt('st-hakozaki-miyamae')}`];
  }
  if (line.id === 'line-nishitetsu') {
    // Trunk: Nishitetsu Tenjin -> Yakuin -> split cleanly to Dazaifu (east) & Yanagawa (south)
    return [
      `M ${pt('st-nishitetsu-tenjin')} L ${pt('st-yakuin')} L 240 420 L ${pt('st-yanagawa')}`,
      `M 240 415 L 330 465 L ${pt('st-dazaifu')}`,
    ];
  }
  if (line.id === 'line-jr-kyushu') {
    // Branch 1: Hakata -> Kidonanzoin (drops straight down first so it stays clear of Airport);
    // Branch 2: Hakata -> Hita (AoT) -> Yufuin
    return [
      `M ${pt('st-hakata')} L 740 240 L 790 270 L ${pt('st-kidonanzoin')}`,
      `M ${pt('st-hakata')} L 740 365 L ${pt('st-hita')} L 800 465 L ${pt('st-yufuin')}`,
    ];
  }

  // Default sequential polyline (e.g. Kuko Line straight spine)
  const pts = line.stationIds
    .map((id) => pt(id))
    .filter(Boolean);
  if (pts.length < 2) return [];
  return [`M ${pts.join(' L ')}`];
}

// Explicit per-station label placement to guarantee ZERO overlapping text
type LabelPlacement = 'top' | 'bottom' | 'left' | 'right';
const LABEL_PLACEMENTS: Record<string, LabelPlacement> = {
  'st-tojinmachi': 'bottom',
  'st-ohorikoen': 'top',
  'st-tenjin': 'top',
  'st-nakasu-kawabata': 'bottom',
  'st-gion': 'top',
  'st-hakata': 'top',
  'st-fukuoka-airport': 'top',
  'st-gofukumachi': 'top',
  'st-hakozaki-miyamae': 'top',
  'st-nishitetsu-tenjin': 'left',
  'st-tenjin-minami': 'bottom',
  'st-kushida-shrine': 'bottom',
  'st-yakuin': 'left',
  'st-yanagawa': 'bottom',
  'st-dazaifu': 'bottom',
  'st-kidonanzoin': 'right',
  'st-hita': 'left',
  'st-yufuin': 'top',
};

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
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  const visibleStationsForList = selectedLineId
    ? (lines.find((l) => l.id === selectedLineId)?.stationIds ?? [])
        .map((id) => stationMap.get(id))
        .filter((s): s is Station => Boolean(s))
    : stations;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Top Bar: Line Filter Chips + Map/List Mode Toggle */}
      <div className="border-b border-slate-200 bg-slate-900 px-3.5 py-3 text-white space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Map vs List Toggle (Huge UX win on phones!) */}
          <div className="inline-flex rounded-xl bg-white/10 p-0.5 text-xs font-bold">
            <button
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                viewMode === 'map' ? 'bg-white text-slate-900' : 'text-slate-200 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              {t('Map View', '路線圖', lang)}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                viewMode === 'list' ? 'bg-white text-slate-900' : 'text-slate-200 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              {t('Station List', '車站清單', lang)}
            </button>
          </div>

          {viewMode === 'map' && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
                title="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-xs font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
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
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Line Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            onClick={() => onSelectLine(null)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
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
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition border ${
                  active ? 'ring-2 ring-white border-white' : 'border-transparent opacity-90 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: line.color,
                  color: line.textColor ?? '#FFFFFF',
                }}
              >
                <span className="font-mono text-[10px] bg-black/25 rounded px-1">{line.code}</span>
                <span>{lang === 'en' ? line.name.en.split(' (')[0] : line.name.zh.replace('地下鐵', '').split('（')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: Mobile-Friendly Station List */}
      {viewMode === 'list' ? (
        <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
          {visibleStationsForList.map((st) => {
            const isSelected = selectedStationId === st.id;
            const isHotelHub = activeHotelStationId === st.id;
            const primaryLine = lines.find((l) => l.id === st.lineIds[0]);
            return (
              <button
                key={st.id}
                onClick={() => onSelectStation(st.id)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition ${
                  isSelected ? 'bg-orange-50' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="shrink-0 w-11 text-center rounded-lg py-1 font-mono text-xs font-extrabold text-white"
                    style={{ backgroundColor: primaryLine?.color ?? '#334155' }}
                  >
                    {st.codes[0]}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm text-slate-900 truncate">
                        {getLocalized(st.name, lang)}
                      </span>
                      {isHotelHub && (
                        <span className="shrink-0 rounded bg-orange-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          🏨
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {st.name.ja} ·{' '}
                      {st.travelEstimates.toHakataMinutes !== undefined
                        ? `博多 ${st.travelEstimates.toHakataMinutes}m`
                        : ''}{' '}
                      {st.travelEstimates.toFUKMinutes !== undefined
                        ? `· 機場 ${st.travelEstimates.toFUKMinutes}m`
                        : ''}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 ${
                    isSelected ? 'text-orange-600' : 'text-slate-300'
                  }`}
                />
              </button>
            );
          })}
        </div>
      ) : (
        /* VIEW 2: Redesigned Zero-Overlap SVG Metro Schematic */
        <div className="overflow-x-auto bg-slate-50 p-2 sm:p-4">
          <div
            style={{
              width: `${zoom * 100}%`,
              minWidth: '760px',
              transition: 'width 180ms ease',
            }}
          >
            <svg
              viewBox="0 0 1000 540"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Fukuoka Interactive Subway and Rail Schematic Map"
            >
              <rect width="1000" height="540" rx="16" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />

              {/* Soft Region Shading */}
              <rect x="25" y="95" width="230" height="110" rx="14" fill="#f0f9ff" />
              <text x="38" y="114" fontSize="10.5" fontWeight="800" fill="#0369a1">
                OHORI / MOMOCHI 大濠・百道
              </text>

              <rect x="275" y="95" width="160" height="255" rx="14" fill="#fffbeb" />
              <text x="288" y="114" fontSize="10.5" fontWeight="800" fill="#b45309">
                TENJIN 天神
              </text>

              <rect x="445" y="115" width="205" height="235" rx="14" fill="#fdf2f8" />
              <text x="500" y="134" fontSize="10.5" fontWeight="800" fill="#9d174d">
                NAKASU / CANAL 中洲・運河城
              </text>

              <rect x="680" y="95" width="120" height="110" rx="14" fill="#f0fdf4" />
              <text x="694" y="114" fontSize="10.5" fontWeight="800" fill="#15803d">
                HAKATA 博多
              </text>

              <rect x="835" y="95" width="145" height="110" rx="14" fill="#fff7ed" />
              <text x="850" y="114" fontSize="10.5" fontWeight="800" fill="#c2410c">
                AIRPORT 機場
              </text>

              {/* Day Trip Zone Separator */}
              <line x1="30" y1="395" x2="970" y2="395" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="6 6" />
              <rect x="405" y="384" width="295" height="20" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <text x="552" y="398" textAnchor="middle" fontSize="10" fontWeight="800" fill="#475569">
                DAY TRIPS 近郊一日遊（西鐵：太宰府・柳川 ／ JR：日田・由布院）
              </text>

              {/* Underground Walking Link inside Tenjin */}
              <path
                d="M 335 150 L 240 240 L 395 295"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="3"
                strokeDasharray="4 4"
                opacity={selectedLineId ? 0.2 : 0.85}
              />
              <rect x="295" y="216" width="84" height="18" rx="6" fill="#f1f5f9" stroke="#cbd5e1" />
              <text x="337" y="228" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">
                地下街 5–7m
              </text>

              {/* Transit Lines */}
              {lines.map((line) => {
                const isSelected = selectedLineId === line.id;
                const isDimmed = selectedLineId !== null && !isSelected;
                const isRail = line.operator === 'jr' || line.operator === 'nishitetsu';
                const paths = buildLinePaths(line, stationMap);

                return (
                  <g
                    key={line.id}
                    onClick={() => onSelectLine(isSelected ? null : line.id)}
                    className="cursor-pointer"
                  >
                    {paths.map((d, idx) => (
                      <path
                        key={idx}
                        d={d}
                        fill="none"
                        stroke={line.color}
                        strokeWidth={isSelected ? 10 : isRail ? 6 : 8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={isRail ? '10 6' : undefined}
                        opacity={isDimmed ? 0.14 : 0.92}
                      />
                    ))}
                  </g>
                );
              })}

              {/* Stations */}
              {stations.map((st) => {
                const isSelected = selectedStationId === st.id;
                const isHotelHub = activeHotelStationId === st.id;
                const isHita = st.id === 'st-hita';
                const onSelectedLine = !selectedLineId || st.lineIds.includes(selectedLineId);
                const isTransfer = st.lineIds.length > 1;
                const primaryLine = lines.find((l) => l.id === st.lineIds[0]);
                const placement = LABEL_PLACEMENTS[st.id] ?? 'bottom';

                const primaryLabel =
                  lang === 'en' ? st.name.en.split(' (')[0] : st.name.zh.split('（')[0];
                const subLabel =
                  lang === 'zh' ? st.name.ja ?? '' : st.name.ja ?? st.name.en.split(' (')[0];

                // Compute clean non-overlapping anchor offsets
                let tx = 0;
                let ty = 28;
                let anchor: 'middle' | 'start' | 'end' = 'middle';
                if (placement === 'top') {
                  tx = 0;
                  ty = -30;
                  anchor = 'middle';
                } else if (placement === 'bottom') {
                  tx = 0;
                  ty = 28;
                  anchor = 'middle';
                } else if (placement === 'left') {
                  tx = -18;
                  ty = -2;
                  anchor = 'end';
                } else if (placement === 'right') {
                  tx = 18;
                  ty = -2;
                  anchor = 'start';
                }

                return (
                  <g
                    key={st.id}
                    transform={`translate(${st.mapPos.x}, ${st.mapPos.y})`}
                    onClick={() => onSelectStation(st.id)}
                    className="cursor-pointer"
                    opacity={onSelectedLine ? 1 : 0.22}
                  >
                    {/* Active Hotel Ring */}
                    {isHotelHub && (
                      <circle
                        r={20}
                        fill="#f97316"
                        fillOpacity="0.18"
                        stroke="#ea580c"
                        strokeWidth="2.5"
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Selected Halo */}
                    {isSelected && <circle r={17} fill="#0f172a" fillOpacity="0.16" />}

                    {/* Station Circle */}
                    <circle
                      r={isTransfer ? 11 : 9}
                      fill="#ffffff"
                      stroke={isSelected ? '#0f172a' : primaryLine?.color ?? '#334155'}
                      strokeWidth={isSelected ? 4.5 : 3.5}
                    />
                    {isTransfer && <circle r={4} fill="#0f172a" />}

                    {/* Code badge + Station name */}
                    <g transform={`translate(${tx}, ${ty})`}>
                      <text
                        textAnchor={anchor}
                        y={0}
                        fontSize="12"
                        fontWeight="800"
                        fill={isSelected ? '#ea580c' : '#0f172a'}
                      >
                        {primaryLabel}
                        {isHita ? ' ⚔️' : ''}
                      </text>
                      <text
                        textAnchor={anchor}
                        y={13}
                        fontSize="9.5"
                        fontWeight="700"
                        fill="#64748b"
                      >
                        [{st.codes[0]}] {subLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* Clean Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2.5 text-[11px] text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-3 w-3 rounded-full border-2 border-slate-900 bg-white inline-block" />
            {t('Tap any station to inspect or route', '點任一站查看出口或設為起訖點', lang)}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">
            <span className="h-3 w-3 rounded-full border-2 border-dashed border-orange-600 bg-orange-100 inline-block" />
            {t('Trip Hotel Hub', '主飯店最近車站', lang)}
          </span>
        </div>
        <span className="font-semibold text-slate-500">
          {t('Solid = Subway (¥640 Cap) · Dashed = JR / Nishitetsu', '實線＝地下鐵（刷卡每日上限 ¥640）· 虛線＝JR／西鐵', lang)}
        </span>
      </div>
    </div>
  );
};
