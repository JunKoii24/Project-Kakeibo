import React, { useId, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, FilterX, SlidersHorizontal } from 'lucide-react';
import { Badge, Button, Input } from '@/design-system/components';
import { AnimatedNumber, EASE_OUT, SegmentedControl } from '@/design-system/motion';
import { formatCompactVND, formatVND } from '@/core/format';
import type { Transaction } from '@/core/types';
import { buildMonthlyExpenseSeries, type MonthlyExpensePoint } from './logic';

interface MonthlyExpenseChartProps {
  transactions: Transaction[];
  monthsCount: 6 | 12;
  onChangeMonthsCount: (next: 6 | 12) => void;
  selectedMonthKey: string | null;
  onSelectMonthKey: (monthKey: string | null) => void;
}

const LIMIT_STORAGE_KEY = 'kakeibo_monthly_spend_limit';

const RANGE_OPTIONS: { id: '6' | '12'; label: string }[] = [
  { id: '6', label: '6 tháng' },
  { id: '12', label: '12 tháng' },
];

interface WaveGeometry {
  fillPath: string;
  linePath: string;
  coords: { x: number; y: number; point: MonthlyExpensePoint }[];
  thresholdY: number | null;
  avgY: number | null;
}

const WAVE_W = 460;
const WAVE_H = 148;
const WAVE_LEFT = 46;
const WAVE_RIGHT = 442;
const WAVE_TOP = 26;
const WAVE_BASE = 122;

function buildSmoothWaveGeometry(
  points: MonthlyExpensePoint[],
  warningThreshold: number,
  averageExpense: number,
): WaveGeometry {
  const maxVal = Math.max(
    1,
    warningThreshold * 1.12,
    ...points.map((p) => p.expense * 1.12),
  );
  const spanX = WAVE_RIGHT - WAVE_LEFT;
  const usableH = WAVE_BASE - WAVE_TOP;

  const toY = (val: number) => WAVE_BASE - Math.min(1, Math.max(0, val / maxVal)) * usableH;

  // Map points onto smooth wave coordinates anchored gently at baseline edges
  const coords = points.map((p, idx) => {
    const t = points.length <= 1 ? 0.5 : (idx + 0.5) / points.length;
    return {
      x: WAVE_LEFT + t * spanX,
      y: toY(p.expense),
      point: p,
    };
  });

  const anchors = [
    { x: WAVE_LEFT, y: WAVE_BASE },
    ...coords.map((c) => ({ x: c.x, y: c.y })),
    { x: WAVE_RIGHT, y: WAVE_BASE },
  ];

  // Smooth monotone cubic curve segments
  let linePath = `M ${anchors[0].x.toFixed(1)} ${anchors[0].y.toFixed(1)}`;
  for (let i = 0; i < anchors.length - 1; i++) {
    const p0 = anchors[i];
    const p1 = anchors[i + 1];
    const midX = (p0.x + p1.x) / 2;
    linePath += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const fillPath = `${linePath} L ${WAVE_RIGHT} ${WAVE_BASE} L ${WAVE_LEFT} ${WAVE_BASE} Z`;

  return {
    fillPath,
    linePath,
    coords,
    thresholdY: warningThreshold > 0 ? toY(warningThreshold) : null,
    avgY: averageExpense > 0 ? toY(averageExpense) : null,
  };
}

export const MonthlyExpenseChart: React.FC<MonthlyExpenseChartProps> = ({
  transactions,
  monthsCount,
  onChangeMonthsCount,
  selectedMonthKey,
  onSelectMonthKey,
}) => {
  const arcLeftId = useId();
  const arcRightId = useId();
  const rainbowFillId = useId();
  const shouldReduceMotion = useReducedMotion();

  const [hoveredWaveIdx, setHoveredWaveIdx] = useState<number | null>(null);
  const [hoveredBarKey, setHoveredBarKey] = useState<string | null>(null);
  const [showThresholdInput, setShowThresholdInput] = useState(false);
  const [customLimitInput, setCustomLimitInput] = useState<string>(() => {
    try {
      return localStorage.getItem(LIMIT_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const parsedCustomLimit = useMemo(() => {
    const n = Number(customLimitInput.replace(/[^0-9]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [customLimitInput]);

  const series = useMemo(
    () => buildMonthlyExpenseSeries(transactions, monthsCount, new Date(), parsedCustomLimit),
    [transactions, monthsCount, parsedCustomLimit],
  );

  const selectedPoint = useMemo(
    () => series.points.find((p) => p.monthKey === selectedMonthKey) ?? null,
    [series.points, selectedMonthKey],
  );

  const maxExpense = useMemo(
    () => Math.max(1, series.warningThreshold, ...series.points.map((p) => p.expense)),
    [series.points, series.warningThreshold],
  );

  const waveGeo = useMemo(
    () => buildSmoothWaveGeometry(series.points, series.warningThreshold, series.averageExpense),
    [series.points, series.warningThreshold, series.averageExpense],
  );

  const handleLimitChange = (val: string) => {
    setCustomLimitInput(val);
    try {
      if (val.trim()) localStorage.setItem(LIMIT_STORAGE_KEY, val.trim());
      else localStorage.removeItem(LIMIT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const toggleMonth = (monthKey: string) => {
    onSelectMonthKey(selectedMonthKey === monthKey ? null : monthKey);
  };

  const hoveredWavePoint =
    hoveredWaveIdx !== null && waveGeo.coords[hoveredWaveIdx]
      ? waveGeo.coords[hoveredWaveIdx]
      : null;

  return (
    <div className="glass-bento-frame p-4 sm:p-5 space-y-3.5">
      {/* TILE 1 (Top Hero — matches "Daily Steps / 13,256" with curved red-yellow side arcs) */}
      <div className="glass-bento-tile relative px-5 py-6 sm:py-7 overflow-hidden">
        {/* Top-right compact range & threshold controls */}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:absolute sm:top-3.5 sm:right-3.5 z-10 mb-3 sm:mb-0">
          <button
            type="button"
            onClick={() => setShowThresholdInput((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors duration-150 ${
              showThresholdInput || series.isCustomThreshold
                ? 'border-expense/45 bg-expense/15 text-expense'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            Ngưỡng
          </button>
          <SegmentedControl
            layoutId="finance-monthly-range"
            options={RANGE_OPTIONS}
            value={String(monthsCount) as '6' | '12'}
            onChange={(v) => {
              const next = v === '12' ? 12 : 6;
              onChangeMonthsCount(next);
              if (next === 6 && selectedMonthKey) {
                const sixSeries = buildMonthlyExpenseSeries(
                  transactions,
                  6,
                  new Date(),
                  parsedCustomLimit,
                );
                if (!sixSeries.points.some((p) => p.monthKey === selectedMonthKey)) {
                  onSelectMonthKey(null);
                }
              }
            }}
          />
        </div>

        <div className="relative flex items-center justify-center min-h-[112px]">
          {/* Left Curved Arc */}
          <svg
            viewBox="0 0 60 120"
            className="hidden sm:block w-11 h-28 shrink-0 mr-4 sm:mr-10 drop-shadow-[0_0_8px_rgba(255,120,80,0.28)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={arcLeftId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF5757" />
                <stop offset="55%" stopColor="#FF9F43" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
            </defs>
            <path
              d="M 46 10 Q 10 60 46 110"
              fill="none"
              stroke={`url(#${arcLeftId})`}
              strokeWidth="7"
              strokeLinecap="round"
            />
          </svg>

          {/* Center Hero Total */}
          <div className="text-center space-y-1">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Tổng chi {monthsCount} tháng hiển thị
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono text-[var(--text-primary)]">
              <AnimatedNumber value={series.totalShownExpense} format={formatVND} />
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] tabular-nums">
              TB/tháng: {formatVND(series.averageExpense)}
              {series.highSpendMonths.length > 0 && (
                <span className="ml-2 text-expense font-semibold">
                  · {series.highSpendMonths.length} tháng chi mạnh
                </span>
              )}
            </div>
          </div>

          {/* Right Curved Arc */}
          <svg
            viewBox="0 0 60 120"
            className="hidden sm:block w-11 h-28 shrink-0 ml-4 sm:ml-10 drop-shadow-[0_0_8px_rgba(255,120,80,0.28)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={arcRightId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF5757" />
                <stop offset="55%" stopColor="#FF9F43" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
            </defs>
            <path
              d="M 14 10 Q 50 60 14 110"
              fill="none"
              stroke={`url(#${arcRightId})`}
              strokeWidth="7"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Custom Threshold Input Drawer */}
        <AnimatePresence initial={false}>
          {showThresholdInput && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-[var(--bg-app)]/80 border border-[var(--border-color)] px-3 py-2 text-xs"
            >
              <span className="text-[var(--text-secondary)]">Ngưỡng cảnh báo / tháng (VND):</span>
              <Input
                type="number"
                min={0}
                className="w-44 min-h-[32px] py-1 text-xs"
                placeholder="Để trống = tự động (1.35× TB)"
                value={customLimitInput}
                onChange={(e) => handleLimitChange(e.target.value)}
              />
              {customLimitInput && (
                <Button size="sm" variant="ghost" onClick={() => handleLimitChange('')}>
                  Về tự động
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* MIDDLE ROW: Peak Tile (4 cols) + Smooth Rainbow Wave Ridge Tile (8 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
        {/* TILE 2 (Matches "Calories / 3:87, 32") */}
        <div className="glass-bento-tile sm:col-span-4 p-5 flex flex-col justify-between min-h-[175px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-lg font-medium text-[var(--text-secondary)]">
              {series.peakMonth?.isHighSpend ? 'Chi cao nhất' : 'Tháng đỉnh'}
            </span>
            {series.peakMonth?.isHighSpend && (
              <Badge tone="expense">+{series.peakMonth.overThresholdPct}%</Badge>
            )}
          </div>

          <div className="pt-3">
            {series.peakMonth ? (
              <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
                <span
                  className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${
                    series.peakMonth.isHighSpend ? 'text-expense' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatCompactVND(series.peakMonth.expense).replace(' ₫', '')}
                </span>
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  ₫ · {series.peakMonth.label}
                </span>
              </div>
            ) : (
              <div className="text-2xl font-bold font-mono text-[var(--text-secondary)]">0 ₫</div>
            )}
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              {series.peakMonth
                ? `${series.peakMonth.fullLabel} (${series.peakMonth.txCount} giao dịch)`
                : 'Chưa có khoản chi'}
            </div>
          </div>
        </div>

        {/* TILE 3 (Matches "Heart Rate" rainbow smooth wave + floating red dots) */}
        <div className="glass-bento-tile sm:col-span-8 p-4 flex flex-col justify-between relative">
          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
              className="w-full h-40 overflow-visible select-none"
              role="img"
              aria-label="Biểu đồ sóng nối đỉnh chi tiêu từng tháng"
            >
              <defs>
                <linearGradient id={rainbowFillId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FF4D4F" stopOpacity="0.88" />
                  <stop offset="22%" stopColor="#FF9F43" stopOpacity="0.86" />
                  <stop offset="46%" stopColor="#4ADE80" stopOpacity="0.85" />
                  <stop offset="68%" stopColor="#2DD4BF" stopOpacity="0.85" />
                  <stop offset="86%" stopColor="#38BDF8" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.9" />
                </linearGradient>
              </defs>

              {/* 3 horizontal dotted guide lines matching Limit / Email / Tip */}
              {waveGeo.thresholdY !== null && (
                <g>
                  <line
                    x1={WAVE_LEFT}
                    x2={WAVE_RIGHT}
                    y1={waveGeo.thresholdY}
                    y2={waveGeo.thresholdY}
                    stroke="#EF4444"
                    strokeOpacity="0.35"
                    strokeDasharray="2 4"
                  />
                  <text
                    x={WAVE_LEFT - 6}
                    y={waveGeo.thresholdY + 3}
                    textAnchor="end"
                    fontSize="9"
                    fill="#EF4444"
                    fontWeight="600"
                  >
                    Ngưỡng
                  </text>
                </g>
              )}

              {waveGeo.avgY !== null && (
                <g>
                  <line
                    x1={WAVE_LEFT}
                    x2={WAVE_RIGHT}
                    y1={waveGeo.avgY}
                    y2={waveGeo.avgY}
                    stroke="currentColor"
                    strokeOpacity="0.16"
                    strokeDasharray="2 4"
                  />
                  <text
                    x={WAVE_LEFT - 6}
                    y={waveGeo.avgY + 3}
                    textAnchor="end"
                    fontSize="9"
                    fill="var(--text-secondary)"
                  >
                    TB
                  </text>
                </g>
              )}

              <g>
                <line
                  x1={WAVE_LEFT}
                  x2={WAVE_RIGHT}
                  y1={WAVE_BASE}
                  y2={WAVE_BASE}
                  stroke="currentColor"
                  strokeOpacity="0.25"
                />
                <text
                  x={WAVE_LEFT - 6}
                  y={WAVE_BASE + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--text-secondary)"
                >
                  0
                </text>
              </g>

              {/* Rainbow gradient ridge fill */}
              <motion.path
                d={waveGeo.fillPath}
                fill={`url(#${rainbowFillId})`}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 0.92 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
              />

              {/* Inner dark-blue smooth contour line connecting peaks */}
              <motion.path
                d={waveGeo.linePath}
                fill="none"
                stroke="#1E40AF"
                strokeWidth="2"
                strokeLinecap="round"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
              />

              {/* Floating red/coral dots above spike peaks + interactive hit zones */}
              {waveGeo.coords.map((c, idx) => {
                const isHigh = c.point.isHighSpend;
                const isHovered = hoveredWaveIdx === idx;
                return (
                  <g
                    key={c.point.monthKey}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredWaveIdx(idx)}
                    onMouseLeave={() => setHoveredWaveIdx(null)}
                    onClick={() => toggleMonth(c.point.monthKey)}
                  >
                    {/* Invisible generous hover target */}
                    <rect
                      x={c.x - 16}
                      y={WAVE_TOP - 16}
                      width={32}
                      height={WAVE_BASE - WAVE_TOP + 22}
                      fill="transparent"
                    />

                    {/* Floating coral/red dot above peaks like Heart Rate reference */}
                    {c.point.expense > 0 && (
                      <>
                        {isHigh && (
                          <circle
                            cx={c.x}
                            cy={Math.max(10, c.y - 14)}
                            r={9}
                            fill="#EF4444"
                            fillOpacity={0.22}
                          />
                        )}
                        <circle
                          cx={c.x}
                          cy={Math.max(10, c.y - 14)}
                          r={isHigh ? 4.5 : isHovered ? 3.8 : 2.5}
                          fill={isHigh ? '#EF4444' : '#FB7185'}
                          opacity={isHigh || isHovered ? 1 : 0.75}
                        />
                      </>
                    )}

                    {/* Node on the line */}
                    {(isHovered || selectedMonthKey === c.point.monthKey) && (
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={4.5}
                        fill="#ffffff"
                        stroke={isHigh ? '#EF4444' : '#1E40AF'}
                        strokeWidth={2.2}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Wave Hover Tooltip */}
            {hoveredWavePoint && (
              <div className="pointer-events-none absolute top-1 right-2 rounded-xl bg-[var(--bg-surface)]/95 border border-[var(--border-color)] px-3 py-1.5 shadow-md text-xs space-y-0.5">
                <div className="font-semibold flex items-center gap-2">
                  <span>{hoveredWavePoint.point.fullLabel}</span>
                  {hoveredWavePoint.point.isHighSpend && (
                    <Badge tone="expense">+{hoveredWavePoint.point.overThresholdPct}%</Badge>
                  )}
                </div>
                <div
                  className={`font-mono font-bold tabular-nums ${
                    hoveredWavePoint.point.isHighSpend ? 'text-expense' : 'text-[#0EA5E9]'
                  }`}
                >
                  -{formatVND(hoveredWavePoint.point.expense)}
                </div>
              </div>
            )}
          </div>

          <div className="text-center text-xs font-medium text-[var(--text-secondary)] pt-1">
            Xu hướng nối đỉnh ({monthsCount} tháng)
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: Pill Bar Chart (6 cols) + High-Spend Warning & Threshold Tile (6 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
        {/* TILE 4 (Matches "Workout Streak" vertical rounded pill bars) */}
        <div className="glass-bento-tile sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Chi tiêu từng tháng
            </span>
            {selectedPoint && (
              <Button size="sm" variant="ghost" onClick={() => onSelectMonthKey(null)}>
                <FilterX className="w-3.5 h-3.5" /> {selectedPoint.label}
              </Button>
            )}
          </div>

          <div className="relative h-40 pt-5 pb-1 flex flex-col justify-end">
            {/* 4 faint horizontal dotted guide lines */}
            <div className="pointer-events-none absolute inset-x-0 top-5 bottom-6 flex flex-col justify-between">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="w-full border-b border-dashed border-[var(--border-color)]"
                />
              ))}
            </div>

            {/* Pill Bars */}
            <div className="relative z-10 flex items-end justify-between gap-1.5 sm:gap-2.5 h-full px-1">
              {series.points.map((p) => {
                const ratio = p.expense > 0 ? p.expense / maxExpense : 0;
                const barHeightPx = p.expense > 0 ? Math.max(16, Math.round(ratio * 102)) : 12;
                const isSelected = selectedMonthKey === p.monthKey;
                const isDimmed = selectedMonthKey !== null && !isSelected;
                const isHovered = hoveredBarKey === p.monthKey;

                return (
                  <button
                    key={p.monthKey}
                    type="button"
                    onClick={() => toggleMonth(p.monthKey)}
                    onMouseEnter={() => setHoveredBarKey(p.monthKey)}
                    onMouseLeave={() => setHoveredBarKey(null)}
                    className="relative flex-1 h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group focus:outline-none"
                    title={`${p.fullLabel}: ${formatVND(p.expense)}`}
                  >
                    {/* Hover floating value */}
                    {isHovered && (
                      <div className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--bg-surface)] border border-[var(--border-color)] px-1.5 py-0.5 text-[10px] font-mono font-semibold shadow-sm z-20">
                        {p.expense > 0 ? formatCompactVND(p.expense) : '0 ₫'}
                      </div>
                    )}

                    {/* Pill Bar (rounded both ends like Workout Streak) */}
                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleY: 0.2, opacity: 0.4 }}
                      animate={{
                        scaleY: 1,
                        opacity: isDimmed ? 0.35 : 1,
                      }}
                      transition={{ duration: 0.35, ease: EASE_OUT }}
                      style={{
                        height: `${barHeightPx}px`,
                        transformOrigin: 'bottom',
                        background: p.isHighSpend
                          ? 'linear-gradient(180deg, #FB7185 0%, #EF4444 100%)'
                          : p.expense > 0
                            ? 'linear-gradient(180deg, #22B8F0 0%, #0EA5E9 100%)'
                            : 'rgba(56, 189, 248, 0.28)',
                      }}
                      className={`rounded-full transition-[box-shadow,opacity] duration-150 ${
                        monthsCount === 12 ? 'w-2.5 sm:w-3' : 'w-3.5 sm:w-4'
                      } ${
                        p.isHighSpend
                          ? 'shadow-[0_4px_12px_rgba(239,68,68,0.4)]'
                          : p.expense > 0
                            ? 'shadow-[0_3px_10px_rgba(14,165,233,0.25)]'
                            : ''
                      } ${isSelected ? 'ring-2 ring-gold ring-offset-2 ring-offset-[var(--bg-app)]' : ''}`}
                    />

                    <span
                      className={`text-[10px] tabular-nums ${
                        p.isHighSpend
                          ? 'text-expense font-bold'
                          : isSelected
                            ? 'text-gold font-bold'
                            : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* TILE 5 (Matches "Water Intake: 1.8L" — clean status & red alert summary) */}
        <div className="glass-bento-tile sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between min-h-[175px]">
          {series.highSpendMonths.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-expense">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Cảnh báo chi tiêu mạnh ({series.highSpendMonths.length} tháng vượt ngưỡng)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {series.highSpendMonths.map((m) => (
                  <button
                    key={m.monthKey}
                    type="button"
                    onClick={() => toggleMonth(m.monthKey)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-[filter] duration-150 tabular-nums ${
                      selectedMonthKey === m.monthKey
                        ? 'bg-expense text-white ring-2 ring-gold'
                        : 'bg-expense/15 text-expense border border-expense/30 hover:brightness-110'
                    }`}
                  >
                    {m.fullLabel}: {formatCompactVND(m.expense)} (+{m.overThresholdPct}%)
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[var(--text-secondary)] space-y-1">
              <div className="font-medium text-[var(--text-primary)]">Mức chi tiêu ổn định</div>
              <div>Chưa có tháng nào vượt ngưỡng cảnh báo trong {monthsCount} tháng đang xem.</div>
            </div>
          )}

          {/* Bottom row styled like "Water Intake: 1.8L" */}
          <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-[var(--border-color)]/60">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              {series.highSpendMonths.length > 0 ? 'Ngưỡng cảnh báo:' : 'Mức giới hạn:'}
            </span>
            <span
              className={`text-lg font-bold font-mono tabular-nums ${
                series.highSpendMonths.length > 0 ? 'text-expense' : 'text-[#0EA5E9]'
              }`}
            >
              {series.warningThreshold > 0 ? formatVND(series.warningThreshold) : 'Chưa kích hoạt'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
