import React from 'react';
import { X } from 'lucide-react';
import type { ExerciseDefinition, WorkoutSession } from '../types/workout';
import { EQUIPMENT_LABELS, MUSCLE_META_MAP } from '../data/muscleMeta';
import { ExerciseIllustration } from './ExerciseIllustration';
import { ExerciseProgressChart } from './ExerciseProgressChart';

interface ExerciseProgressSheetProps {
  exercise: ExerciseDefinition | null;
  workouts: WorkoutSession[];
  onClose: () => void;
}

export const ExerciseProgressSheet: React.FC<ExerciseProgressSheetProps> = ({
  exercise,
  workouts,
  onClose,
}) => {
  if (!exercise) return null;
  const meta = MUSCLE_META_MAP[exercise.muscleGroup];

  return (
    <div
      className="sheet-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Статистика: ${exercise.name}`}
    >
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="sheet-header" style={{ alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <ExerciseIllustration
              illustration={exercise.illustration}
              muscleGroup={exercise.muscleGroup}
              size={54}
            />
            <div style={{ minWidth: 0 }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: 16.5,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.25,
                }}
              >
                {exercise.name}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <span
                  className="lg-badge"
                  style={{
                    background: meta.pastelBg,
                    color: meta.accentColor,
                    fontSize: 11,
                    padding: '2px 7px',
                  }}
                >
                  {meta.shortLabel}
                </span>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  {EQUIPMENT_LABELS[exercise.equipment]}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          <ExerciseProgressChart exercise={exercise} workouts={workouts} showHistoryList />
        </div>
      </div>
    </div>
  );
};
