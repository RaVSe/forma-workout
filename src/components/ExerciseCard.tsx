import React from 'react';
import { Check, ChevronRight, Sparkles, Trophy } from 'lucide-react';
import type {
  ExerciseDefinition,
  ExerciseHistorySummary,
  WorkoutExerciseEntry,
} from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { ExerciseIllustration } from './ExerciseIllustration';
import { formatWeight, getSetSummaryString } from '../utils/analytics';

interface ExerciseCardProps {
  entry: WorkoutExerciseEntry;
  exercise: ExerciseDefinition;
  history: ExerciseHistorySummary;
  onOpenSheet: () => void;
  cardRef?: (el: HTMLButtonElement | null) => void;
  isDragging?: boolean;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = React.memo(({
  entry,
  exercise,
  history,
  onOpenSheet,
  cardRef,
  isDragging = false,
}) => {
  const meta = MUSCLE_META_MAP[exercise.muscleGroup];

  const completedCount = entry.sets.filter((s) => s.completed).length;
  const totalCount = entry.sets.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  const todayBestSet = entry.sets.reduce<{ weight: number; reps: number }>(
    (best, s) => {
      if (!s.completed || s.isWarmup || s.reps <= 0) return best;
      if (s.weight > best.weight || (s.weight === best.weight && s.reps > best.reps)) {
        return { weight: s.weight, reps: s.reps };
      }
      return best;
    },
    { weight: 0, reps: 0 }
  );

  const beatRecordToday =
    !exercise.isCardio &&
    history.recordWeight > 0 &&
    (todayBestSet.weight > history.recordWeight ||
      (todayBestSet.weight === history.recordWeight && todayBestSet.reps > history.recordReps));

  const setsPreview = getSetSummaryString(entry.sets, exercise.isCardio);

  return (
    <button
      ref={cardRef}
      type="button"
      className={`lg-card exercise-compact-card${isDragging ? ' is-dragging' : ''}`}
      onClick={onOpenSheet}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '12px 13px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: allDone
          ? 'linear-gradient(150deg, rgba(232, 249, 241, 0.88) 0%, rgba(255, 255, 255, 0.72) 100%)'
          : undefined,
      }}
    >
      <ExerciseIllustration
        illustration={exercise.illustration}
        muscleGroup={exercise.muscleGroup}
        size={52}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14.8,
            fontWeight: 750,
            letterSpacing: '-0.015em',
            color: 'var(--ink-primary)',
            lineHeight: 1.25,
          }}
        >
          {exercise.name}
        </div>

        {/* Compact sets preview */}
        <div
          className="tabular"
          style={{
            marginTop: 4,
            fontSize: 12.5,
            fontWeight: 600,
            color: 'var(--ink-secondary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {setsPreview}
        </div>

        {/* Minimal muscle + record badges */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 6,
            marginTop: 5,
          }}
        >
          <span
            className="lg-badge"
            style={{
              background: meta.pastelBg,
              color: meta.accentColor,
              fontSize: 10.5,
              padding: '2px 7px',
            }}
          >
            {meta.shortLabel}
          </span>

          {beatRecordToday ? (
            <span
              className="lg-badge tabular"
              style={{
                background: 'var(--pastel-mint)',
                color: 'var(--pastel-mint-deep)',
                fontSize: 10.5,
                padding: '2px 7px',
              }}
            >
              <Sparkles size={10} /> Рекорд {formatWeight(todayBestSet.weight)} кг
            </span>
          ) : (
            !exercise.isCardio &&
            history.recordWeight > 0 && (
              <span
                className="lg-badge tabular"
                style={{
                  background: 'var(--pastel-amber)',
                  color: 'var(--pastel-amber-deep)',
                  fontSize: 10.5,
                  padding: '2px 7px',
                }}
              >
                <Trophy size={10} /> {formatWeight(history.recordWeight)} кг
              </span>
            )
          )}
        </div>
      </div>

      {/* Right completion pill + chevron */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span
          className="tabular"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            padding: '5px 9px',
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 750,
            background: allDone
              ? 'linear-gradient(145deg, #c7eedc, #aee5cd)'
              : 'rgba(255, 255, 255, 0.8)',
            color: allDone ? '#1c6b4e' : 'var(--ink-secondary)',
            border: '1px solid rgba(255,255,255,0.95)',
          }}
        >
          {allDone && <Check size={12} strokeWidth={2.8} />}
          {completedCount}/{totalCount}
        </span>
        <ChevronRight size={17} style={{ color: 'var(--ink-subtle)' }} />
      </div>
    </button>
  );
});
