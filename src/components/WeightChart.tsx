import React from 'react';
import type { WeightEntry } from '../types/workout';
import { formatShortDate } from '../utils/date';
import { formatWeight } from '../utils/analytics';

interface WeightChartProps {
  logs: WeightEntry[];
  height?: number;
}

export const WeightChart: React.FC<WeightChartProps> = ({ logs, height = 148 }) => {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length < 2) {
    return (
      <div
        className="lg-card-subtle"
        style={{
          padding: '18px 14px',
          textAlign: 'center',
          fontSize: 13,
          color: 'var(--ink-muted)',
        }}
      >
        Добавьте минимум 2 замера веса, чтобы появился график динамики.
      </div>
    );
  }

  const width = 340;
  const padX = 24;
  const padTop = 22;
  const padBottom = 26;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const weights = sorted.map((l) => l.weightKg);
  const rawMin = Math.min(...weights);
  const rawMax = Math.max(...weights);
  const span = Math.max(rawMax - rawMin, 1.5);
  const minVal = rawMin - span * 0.18;
  const maxVal = rawMax + span * 0.18;

  const points = sorted.map((entry, idx) => {
    const x = padX + (idx / (sorted.length - 1)) * innerW;
    const normY = (entry.weightKg - minVal) / (maxVal - minVal);
    const y = padTop + innerH - normY * innerH;
    return { x, y, entry };
  });

  // Smooth cubic bezier curve through points
  const buildSmoothPath = () => {
    if (points.length === 2) {
      return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
    }
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath();
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;

  const first = points[0];
  const last = points[points.length - 1];

  return (
    <div style={{ width: '100%', overflow: 'hidden' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="График изменения веса"
      >
        <defs>
          <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8ED8BA" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#B8D8FC" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="weightLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D9EEB" />
            <stop offset="100%" stopColor="#4BB08A" />
          </linearGradient>
        </defs>

        {/* Subtle reference dashed horizontal guide */}
        <line
          x1={padX}
          y1={first.y}
          x2={width - padX}
          y2={first.y}
          stroke="#CBD5E1"
          strokeWidth="1"
          strokeDasharray="3 4"
          opacity="0.7"
        />

        {/* Soft pastel area fill */}
        <path d={areaPath} fill="url(#weightAreaGrad)" />

        {/* Crisp gradient curve */}
        <path
          d={linePath}
          fill="none"
          stroke="url(#weightLineGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Data points */}
        {points.map((pt, i) => {
          const isEdge = i === 0 || i === points.length - 1;
          return (
            <g key={pt.entry.id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isEdge ? 4.8 : 3.2}
                fill="#FFFFFF"
                stroke={i === points.length - 1 ? '#3D9E7A' : '#6B9CE8'}
                strokeWidth={isEdge ? 2.6 : 1.8}
              />
            </g>
          );
        })}

        {/* Start & end labels */}
        <text
          x={first.x}
          y={Math.max(13, first.y - 9)}
          fontSize="11"
          fontWeight="700"
          fill="#64748B"
          textAnchor="start"
        >
          {formatWeight(first.entry.weightKg)} кг
        </text>
        <text
          x={last.x}
          y={Math.max(13, last.y - 9)}
          fontSize="11.5"
          fontWeight="800"
          fill="#267358"
          textAnchor="end"
        >
          {formatWeight(last.entry.weightKg)} кг
        </text>

        {/* Bottom date ticks */}
        <text
          x={first.x}
          y={height - 6}
          fontSize="10.5"
          fontWeight="600"
          fill="#94A3B8"
          textAnchor="start"
        >
          {formatShortDate(first.entry.date)}
        </text>
        {points.length >= 4 && (
          <text
            x={points[Math.floor(points.length / 2)].x}
            y={height - 6}
            fontSize="10.5"
            fontWeight="600"
            fill="#94A3B8"
            textAnchor="middle"
          >
            {formatShortDate(points[Math.floor(points.length / 2)].entry.date)}
          </text>
        )}
        <text
          x={last.x}
          y={height - 6}
          fontSize="10.5"
          fontWeight="600"
          fill="#94A3B8"
          textAnchor="end"
        >
          {formatShortDate(last.entry.date)}
        </text>
      </svg>
    </div>
  );
};
