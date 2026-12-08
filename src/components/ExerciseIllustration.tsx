import React from 'react';
import type { MuscleGroup } from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { EXERCISE_IMAGES } from '../data/exerciseImages';

interface ExerciseIllustrationProps {
  illustration: string;
  muscleGroup: MuscleGroup;
  size?: number;
  pose?: 'peak' | 'start';
  className?: string;
}

function resolvePublicAsset(path?: string): string | undefined {
  if (!path) return undefined;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = React.memo(({
  illustration,
  muscleGroup,
  size = 54,
  pose = 'peak',
  className = '',
}) => {
  const meta = MUSCLE_META_MAP[muscleGroup] ?? MUSCLE_META_MAP.chest;
  const imgSet = EXERCISE_IMAGES[illustration];
  const rawSrc =
    pose === 'start'
      ? imgSet?.start ?? imgSet?.main ?? imgSet?.peak
      : imgSet?.peak ?? imgSet?.main ?? imgSet?.start;
  const src = resolvePublicAsset(rawSrc);

  return (
    <div
      className={`exercise-illus ${className}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        background: src
          ? '#E3F4FF'
          : `linear-gradient(145deg, rgba(255,255,255,0.95), ${meta.pastelBg})`,
        borderColor: meta.pastelBorder,
      }}
      aria-hidden="true"
    >
      {src ? (
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        />
      ) : (
        <svg viewBox="0 0 64 64" width={size - 4} height={size - 4}>
          <line x1="18" y1="32" x2="46" y2="32" stroke="#2B3648" strokeWidth="3" strokeLinecap="round" />
          <rect
            x="14"
            y="23"
            width="6"
            height="18"
            rx="3"
            fill={meta.dotColor}
            stroke={meta.accentColor}
            strokeWidth="1.6"
          />
          <rect
            x="44"
            y="23"
            width="6"
            height="18"
            rx="3"
            fill={meta.dotColor}
            stroke={meta.accentColor}
            strokeWidth="1.6"
          />
        </svg>
      )}
    </div>
  );
});
