import React, { useMemo, useState } from 'react';
import type { ExerciseDefinition, WorkoutSession } from '../types/workout';
import {
  formatWeight,
  getExerciseProgressTimeline,
  type ExerciseSessionPoint,
} from '../utils/analytics';
import { formatRussianDate, formatShortDate } from '../utils/date';

type MetricMode = 'weight' | 'volume' | 'e1rm';

interface ExerciseProgressChartProps {
  exercise: ExerciseDefinition;
  workouts: WorkoutSession[];
  showHistoryList?: boolean;
}

export const ExerciseProgressChart: React.FC<ExerciseProgressChartProps> = ({
  exercise,
  workouts,
  showHistoryList = true,
}) => {
  const [metric, setMetric] = useState<MetricMode>('weight');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const timeline = useMemo(
    () => getExerciseProgressTimeline(exercise.id, workouts, exercise.isCardio),
    [exercise.id, exercise.isCardio, workouts]
  );

  const isBodyweightOnly = useMemo(
    () => timeline.length > 0 && timeline.every((p) => p.maxWeight === 0),
    [timeline]
  );

  const getMetricValue = (pt: ExerciseSessionPoint): number => {
    if (exercise.isCardio || isBodyweightOnly) {
      return pt.repsAtMaxWeight;
    }
    if (metric === 'volume') return pt.totalVolume;
    if (metric === 'e1rm') return pt.estimated1RM;
    return pt.maxWeight;
  };

  const getUnit = (): string => {
    if (exercise.isCardio) return 'мин';
    if (isBodyweightOnly) return 'повт.';
    return 'кг';
  };

  if (timeline.length === 0) {
    return (
      <div
        className="lg-card-subtle"
        style={{ padding: '18px 14px', textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)' }}
      >
        По этому упражнению пока нет записей
      </div>
    );
  }

  const values = timeline.map(getMetricValue);
  const firstVal = values[0];
  const latestVal = values[values.length - 1];
  const maxValAll = Math.max(...values);
  const deltaVal = Math.round((latestVal - firstVal) * 10) / 10;
  const pctGain = firstVal > 0 ? Math.round((deltaVal / firstVal) * 100) : 0;
  const unit = getUnit();

  const activePointIdx =
    selectedIdx !== null && selectedIdx < timeline.length
      ? selectedIdx
      : timeline.length - 1;
  const activePoint = timeline[activePointIdx];

  // SVG dimensions
  const width = 340;
  const height = 158;
  const padX = 28;
  const padTop = 24;
  const padBottom = 26;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = Math.max(rawMax - rawMin, Math.max(rawMax * 0.2, 2));
  const minBound = Math.max(0, rawMin - span * 0.2);
  const maxBound = rawMax + span * 0.2;

  const coords = timeline.map((pt, idx) => {
    const val = values[idx];
    const x =
      timeline.length === 1
        ? width / 2
        : padX + (idx / (timeline.length - 1)) * innerW;
    const norm = (val - minBound) / Math.max(maxBound - minBound, 0.1);
    const y = padTop + innerH - norm * innerH;
    return { x, y, val, pt };
  });

  const buildPath = () => {
    if (coords.length === 1) return '';
    if (coords.length === 2) {
      return `M ${coords[0].x} ${coords[0].y} L ${coords[1].x} ${coords[1].y}`;
    }
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildPath();
  const areaPath =
    coords.length >= 2
      ? `${linePath} L ${coords[coords.length - 1].x} ${height - padBottom} L ${coords[0].x} ${height - padBottom} Z`
      : '';

  const barWidth = Math.min(24, Math.max(10, Math.floor(innerW / Math.max(coords.length * 2.2, 3))));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      {/* Metric switcher (only for weighted exercises) */}
      {!exercise.isCardio && !isBodyweightOnly && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {(
            [
              { id: 'weight', label: 'Макс. вес' },
              { id: 'volume', label: 'Тоннаж' },
              { id: 'e1rm', label: 'Расч. 1ПМ' },
            ] as { id: MetricMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`lg-chip ${metric === tab.id ? 'active' : ''}`}
              style={{ justifyContent: 'center', padding: '7px 8px', fontSize: 12 }}
              onClick={() => setMetric(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Key summary metrics */}
      <div className="metrics-grid-3">
        <div className="metric-tile" style={{ padding: '10px 9px' }}>
          <span className="metric-label">Прогресс</span>
          <span
            className="metric-value tabular"
            style={{
              fontSize: 15.5,
              color: deltaVal > 0 ? '#217354' : deltaVal < 0 ? '#b06443' : 'var(--ink-primary)',
            }}
          >
            {timeline.length < 2
              ? `${formatWeight(latestVal)} ${unit}`
              : `${deltaVal > 0 ? '+' : ''}${formatWeight(deltaVal)} ${unit}`}
          </span>
          <span className="metric-sub">
            {timeline.length < 2 ? '1 трен.' : `${pctGain > 0 ? '+' : ''}${pctGain}%`}
          </span>
        </div>

        <div className="metric-tile" style={{ padding: '10px 9px' }}>
          <span className="metric-label">Максимум</span>
          <span className="metric-value tabular" style={{ fontSize: 15.5, color: '#8f641c' }}>
            {formatWeight(maxValAll)} {unit}
          </span>
          <span className="metric-sub">лучший</span>
        </div>

        <div className="metric-tile" style={{ padding: '10px 9px' }}>
          <span className="metric-label">Сессий</span>
          <span className="metric-value tabular" style={{ fontSize: 15.5 }}>
            {timeline.length}
          </span>
          <span className="metric-sub">всего</span>
        </div>
      </div>

      {/* Selected session glass readout pill */}
      {activePoint && (
        <div
          className="lg-card-subtle"
          style={{
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 12,
          }}
        >
          <span style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
            {formatRussianDate(activePoint.date)}
          </span>
          <span className="tabular" style={{ color: 'var(--ink-secondary)', fontWeight: 650 }}>
            {activePoint.setsSummary}
          </span>
        </div>
      )}

      {/* Pastel SVG Area + Bar + Line Progress Chart */}
      <div
        className="lg-card-subtle"
        style={{ padding: '10px 6px 6px', overflow: 'hidden' }}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label={`График прогресса: ${exercise.name}`}
        >
          <defs>
            <linearGradient id={`exArea_${exercise.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94B9F7" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#B8EBD4" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`exLine_${exercise.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6D8EEB" />
              <stop offset="100%" stopColor="#3FA582" />
            </linearGradient>
          </defs>

          {/* Soft baseline */}
          <line
            x1={padX - 6}
            y1={height - padBottom}
            x2={width - padX + 6}
            y2={height - padBottom}
            stroke="#CBD5E1"
            strokeWidth="1"
            opacity="0.7"
          />

          {/* Soft pastel background columns */}
          {coords.map((c, idx) => {
            const isSel = idx === activePointIdx;
            const colH = Math.max(4, height - padBottom - c.y);
            return (
              <rect
                key={`bar_${c.pt.date}_${idx}`}
                x={c.x - barWidth / 2}
                y={c.y}
                width={barWidth}
                height={colH}
                rx={6}
                fill={isSel ? '#C8E4FF' : '#E6EFFA'}
                opacity={isSel ? 0.85 : 0.45}
                style={{ cursor: 'pointer', transition: 'opacity 0.16s ease' }}
                onClick={() => setSelectedIdx(idx)}
              />
            );
          })}

          {/* Smooth area and curve */}
          {areaPath && <path d={areaPath} fill={`url(#exArea_${exercise.id})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={`url(#exLine_${exercise.id})`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          )}

          {/* Interactive nodes + value labels */}
          {coords.map((c, idx) => {
            const isSel = idx === activePointIdx;
            const showLabel =
              isSel ||
              idx === 0 ||
              idx === coords.length - 1 ||
              coords.length <= 5;
            return (
              <g
                key={`pt_${c.pt.date}_${idx}`}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedIdx(idx)}
              >
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isSel ? 6 : 4.2}
                  fill="#FFFFFF"
                  stroke={isSel ? '#2E8B69' : '#638CE0'}
                  strokeWidth={isSel ? 2.8 : 2}
                />
                {showLabel && (
                  <text
                    x={c.x}
                    y={Math.max(13, c.y - 10)}
                    fontSize={isSel ? '11.5' : '10.5'}
                    fontWeight={isSel ? '800' : '700'}
                    fill={isSel ? '#1E4A39' : '#475569'}
                    textAnchor="middle"
                  >
                    {formatWeight(c.val)}
                  </text>
                )}
                {(coords.length <= 6 ||
                  idx === 0 ||
                  idx === coords.length - 1 ||
                  isSel) && (
                  <text
                    x={c.x}
                    y={height - 7}
                    fontSize="10"
                    fontWeight={isSel ? '700' : '600'}
                    fill={isSel ? '#274878' : '#94A3B8'}
                    textAnchor="middle"
                  >
                    {formatShortDate(c.pt.date)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Reverse-chronological session breakdown */}
      {showHistoryList && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...timeline].reverse().map((pt) => (
            <div
              key={pt.date}
              className="lg-card-subtle"
              style={{
                padding: '9px 11px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-primary)' }}>
                  {formatRussianDate(pt.date, true)}
                </div>
                <div className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {pt.setsSummary}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div className="tabular" style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink-primary)' }}>
                  {pt.maxWeight > 0
                    ? `${formatWeight(pt.maxWeight)} кг`
                    : `${pt.repsAtMaxWeight} ${exercise.isCardio ? 'мин' : 'повт.'}`}
                </div>
                {pt.totalVolume > 0 && (
                  <div className="tabular" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    {pt.totalVolume.toLocaleString('ru-RU')} кг
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
