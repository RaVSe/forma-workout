import React from 'react';
import type { MuscleGroup } from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { renderChestBackArt, type ArtPalette } from './illustrations/chestBackArt';
import { renderLegsGlutesArt } from './illustrations/legsGlutesArt';
import { renderShouldersArmsArt } from './illustrations/shouldersArmsArt';
import { renderCoreCardioArt } from './illustrations/coreCardioArt';

interface ExerciseIllustrationProps {
  illustration: string;
  muscleGroup: MuscleGroup;
  size?: number;
  className?: string;
}

export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = ({
  illustration,
  muscleGroup,
  size = 52,
  className = '',
}) => {
  const meta = MUSCLE_META_MAP[muscleGroup] ?? MUSCLE_META_MAP.chest;
  const palette: ArtPalette = {
    ink: '#2B3648',
    machine: '#94A3B8',
    accent: meta.accentColor,
    fill: meta.dotColor,
  };

  const artwork =
    renderChestBackArt(illustration, palette) ??
    renderLegsGlutesArt(illustration, palette) ??
    renderShouldersArmsArt(illustration, palette) ??
    renderCoreCardioArt(illustration, palette) ?? (
      <g>
        <line x1="18" y1="32" x2="46" y2="32" stroke={palette.ink} strokeWidth="3" strokeLinecap="round" />
        <rect x="14" y="23" width="6" height="18" rx="3" fill={palette.fill} stroke={palette.accent} strokeWidth="1.6" />
        <rect x="44" y="23" width="6" height="18" rx="3" fill={palette.fill} stroke={palette.accent} strokeWidth="1.6" />
      </g>
    );

  return (
    <div
      className={`exercise-illus ${className}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        background: `linear-gradient(145deg, rgba(255,255,255,0.95), ${meta.pastelBg})`,
        borderColor: meta.pastelBorder,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" width={size - 2} height={size - 2}>
        {artwork}
      </svg>
    </div>
  );
};
