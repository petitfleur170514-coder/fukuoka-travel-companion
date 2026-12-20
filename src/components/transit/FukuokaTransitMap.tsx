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
 * Orthogonal/45-degree Japanese metro paths engineered for viewBox 0 0 1160 620
 * so zero lines intersect any station label card or district banner.
 */
function buildLinePaths(line: TransitLine, stationMap: Map<string, Station>): string[] {
  const pt = (id: string) => {
    const s = stationMap.get(id);
    return s ? `${s.mapPos.x} ${s.mapPos.y}` : '';
  };

  if (line.id === 'line-hakozaki') {
    return [`M ${pt('st-nakasu-kawabata')} L 560 118 L 590 88 L ${pt('st-gofukumachi')} L ${pt('st-hakozaki-miyamae')}`];
  }
  if (line.id === 'line-nanakuma') {
    return [`M ${pt('st-yakuin')} L 380 345 L ${pt('st-tenjin-minami')} L ${pt('st-kushida-shrine')} L 775 345 L ${pt('st-hakata')}`];
  }
  if (line.id === 'line-nishitetsu') {
    return [
      `M ${pt('st-nishitetsu-tenjin')} L ${pt('st-yakuin')} L 305 490 L ${pt('st-yanagawa')}`,
      `M 305 485 L 385 545 L ${pt('st-dazaifu')}`,
    ];
  }
  if (line.id === 'line-jr-kyushu') {
    return [
      `M ${pt('st-hakata')} L 860 280 L 895 310 L ${pt('st-kidonanzoin')}`,
      `M ${pt('st-hakata')} L 860 440 L ${pt('st-hita')} L 920 545 L ${pt('st-yufuin')}`,
      `M 860 440 L 755 545 L ${pt('st-mojiko')}`,
    ];
  }

  const pts = line.stationIds.map((id) => pt(id)).filter(Boolean);
  if (pts.length < 2) return [];
  return [`M ${pts.join(' L ')}`];
}

type LabelPlacement = 'top' | 'bottom' | 'left' | 'right';
const LABEL_PLACEMENTS: Record<string, LabelPlacement> = {
  'st-tojinmachi': 'bottom',
  'st-ohorikoen': 'top',
  'st-tenjin': 'top',
  'st-nakasu-kawabata': 'bottom',
  'st-gion': 'top',
  'st-hakata': 'top',
  'st-fukuoka-airport': 'bottom',
  'st-gofukumachi': 'bottom',
  'st-hakozaki-miyamae': 'right',
  'st-nishitetsu-tenjin': 'left',
  'st-tenjin-minami': 'bottom',
  'st-kushida-shrine': 'bottom',
  'st-yakuin': 'left',
  'st-yanagawa': 'bottom',
  'st-dazaifu': 'bottom',
  'st-kidonanzoin': 'bottom',
  'st-hita': 'left',
  'st-yufuin': 'bottom',
  'st-mojiko': 'bottom',
};

/** Estimate crisp pill width so white background boxes frame text cleanly */
function estimatePillWidth(primary: string, secondary: string): number {
  const measure = (str: string) => {
    let w = 0;
    for (const ch of str) {
      w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 13 : 7.5;
    }
    return w;
  };
  return Math.max(86, Math.min(185, Math.ceil(Math.max(measure(primary), measure(secondary) * 0.88) + 22)));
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
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  const visibleStationsForList = selectedLineId
    ? (lines.find((l) => l.id === selectedLineId)?.stationIds ?? [])
        .map((id) => stationMap.get(id))
        .filter((s): s is Station => Boolean(s))
    : stations;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Top Bar: Map/List Toggle + Zoom + Line Filter Pills */}
      <div className="border-b border-slate-200 bg-slate-900 px-3.5 py-3 text-white space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
                <span>
                  {lang === 'en'
                    ? line.name.en.split(' (')[0]
                    : line.name.zh.replace('地下鐵', '').split('（')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: Mobile-Friendly Station List */}
      {viewMode === 'list' ? (
        <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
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
                      {st.name.ja}
                      {st.travelEstimates.toHakataMinutes !== undefined
                        ? ` · 博多 ${st.travelEstimates.toHakataMinutes}m`
                        : ''}
                      {st.travelEstimates.toFUKMinutes !== undefined
                        ? ` · 機場 ${st.travelEstimates.toFUKMinutes}m`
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
        /* VIEW 2: Zero-Overlap 1160x620 Metro Schematic with Crisp Label Cards */
        <div className="overflow-x-auto bg-slate-50 p-2 sm:p-4">
          <div
            style={{
              width: `${zoom * 100}%`,
              minWidth: '720px',
              transition: 'width 180ms ease',
            }}
          >
            <svg
              viewBox="0 0 1160 625"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Fukuoka Interactive Subway and Rail Schematic Map"
            >
              {/* Clean Canvas */}
              <rect width="1160" height="625" rx="18" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />

              {/* Soft Vertical District Columns (Headers pinned cleanly in top ribbon y=14..38!) */}
              <rect x="20" y="14" width="285" height="250" rx="14" fill="#f0f9ff" fillOpacity="0.65" />
              <rect x="315" y="14" width="195" height="430" rx="14" fill="#fffbeb" fillOpacity="0.7" />
              <rect x="520" y="14" width="245" height="430" rx="14" fill="#fdf2f8" fillOpacity="0.65" />
              <rect x="775" y="14" width="175" height="250" rx="14" fill="#f0fdf4" fillOpacity="0.75" />
              <rect x="960" y="14" width="180" height="250" rx="14" fill="#fff7ed" fillOpacity="0.8" />

              {/* Top District Header Ribbon (y=28 — 100% separated from all stations & lines!) */}
              <text x="162" y="33" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0369a1">
                OHORI / MOMOCHI 大濠・百道
              </text>
              <text x="412" y="33" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b45309">
                TENJIN 天神商圈
              </text>
              <text x="642" y="33" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#9d174d">
                NAKASU / CANAL 中洲・運河城
              </text>
              <text x="862" y="33" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#15803d">
                HAKATA 博多樞紐
              </text>
              <text x="1050" y="33" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#c2410c">
                AIRPORT 福岡機場
              </text>

              {/* Day Trips Zone Divider */}
              <line x1="25" y1="468" x2="1135" y2="468" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="6 6" />
              <rect x="495" y="456" width="240" height="24" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
              <text x="615" y="472" textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">
                DAY TRIPS 近郊一日遊（西鐵 ／ JR）
              </text>

              {/* Underground Walking Link at Tenjin */}
              <path
                d="M 405 195 L 305 290 L 455 345"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="3.5"
                strokeDasharray="5 5"
                opacity={selectedLineId ? 0.2 : 0.85}
              />
              <rect x="342" y="256" width="96" height="22" rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="390" y="271" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">
                地下街 5–7m
              </text>

              {/* Layer 1: Transit Lines */}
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
                        strokeWidth={isSelected ? 11 : isRail ? 6.5 : 8.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={isRail ? '11 7' : undefined}
                        opacity={isDimmed ? 0.14 : 0.92}
                      />
                    ))}
                  </g>
                );
              })}

              {/* Layer 2: Station Dots */}
              {stations.map((st) => {
                const isSelected = selectedStationId === st.id;
                const isHotelHub = activeHotelStationId === st.id;
                const onSelectedLine = !selectedLineId || st.lineIds.includes(selectedLineId);
                const isTransfer = st.lineIds.length > 1;
                const primaryLine = lines.find((l) => l.id === st.lineIds[0]);

                return (
                  <g
                    key={`node-${st.id}`}
                    transform={`translate(${st.mapPos.x}, ${st.mapPos.y})`}
                    onClick={() => onSelectStation(st.id)}
                    className="cursor-pointer"
                    opacity={onSelectedLine ? 1 : 0.22}
                  >
                    {isHotelHub && (
                      <circle
                        r={21}
                        fill="#f97316"
                        fillOpacity="0.18"
                        stroke="#ea580c"
                        strokeWidth="2.5"
                        strokeDasharray="4 3"
                      />
                    )}
                    {isSelected && <circle r={18} fill="#0f172a" fillOpacity="0.16" />}
                    <circle
                      r={isTransfer ? 11.5 : 9.5}
                      fill="#ffffff"
                      stroke={isSelected ? '#0f172a' : primaryLine?.color ?? '#334155'}
                      strokeWidth={isSelected ? 4.5 : 3.5}
                    />
                    {isTransfer && <circle r={4} fill="#0f172a" />}
                  </g>
                );
              })}

              {/* Layer 3 (Always on top!): Crisp White Pill Station Label Cards */}
              {stations.map((st) => {
                const isSelected = selectedStationId === st.id;
                const isHita = st.id === 'st-hita';
                const onSelectedLine = !selectedLineId || st.lineIds.includes(selectedLineId);
                const primaryLine = lines.find((l) => l.id === st.lineIds[0]);
                const placement = LABEL_PLACEMENTS[st.id] ?? 'bottom';

                const primaryLabel =
                  (lang === 'en' ? st.name.en.split(' (')[0] : st.name.zh.split('（')[0]) +
                  (isHita ? ' ⚔️' : '');
                const secondaryLabel = `[${st.codes[0]}] ${
                  lang === 'zh' ? st.name.ja ?? '' : st.name.ja ?? st.name.en.split(' (')[0]
                }`;

                const pillW = estimatePillWidth(primaryLabel, secondaryLabel);
                const pillH = 36;

                let rectX = -pillW / 2;
                let rectY = 18;
                if (placement === 'top') {
                  rectX = -pillW / 2;
                  rectY = -(pillH + 17);
                } else if (placement === 'bottom') {
                  rectX = -pillW / 2;
                  rectY = 18;
                } else if (placement === 'left') {
                  rectX = -(pillW + 18);
                  rectY = -pillH / 2;
                } else if (placement === 'right') {
                  rectX = 18;
                  rectY = -pillH / 2;
                }

                const textCenterX = rectX + pillW / 2;

                return (
                  <g
                    key={`label-${st.id}`}
                    transform={`translate(${st.mapPos.x}, ${st.mapPos.y})`}
                    onClick={() => onSelectStation(st.id)}
                    className="cursor-pointer"
                    opacity={onSelectedLine ? 1 : 0.25}
                  >
                    <rect
                      x={rectX}
                      y={rectY}
                      width={pillW}
                      height={pillH}
                      rx={8}
                      fill={isSelected ? '#0f172a' : '#ffffff'}
                      fillOpacity={0.96}
                      stroke={isSelected ? '#ea580c' : primaryLine?.color ?? '#cbd5e1'}
                      strokeWidth={isSelected ? 2.2 : 1.2}
                    />
                    <text
                      x={textCenterX}
                      y={rectY + 15.5}
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="800"
                      fill={isSelected ? '#ffffff' : '#0f172a'}
                    >
                      {primaryLabel}
                    </text>
                    <text
                      x={textCenterX}
                      y={rectY + 29}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isSelected ? '#fdba74' : '#64748b'}
                    >
                      {secondaryLabel}
                    </text>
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
