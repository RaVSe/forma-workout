import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  History,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type {
  ExerciseDefinition,
  ExerciseHistorySummary,
  WorkoutExerciseEntry,
  WorkoutSet,
} from '../types/workout';
import { EQUIPMENT_LABELS, MUSCLE_META_MAP } from '../data/muscleMeta';
import { EXERCISE_IMAGES } from '../data/exerciseImages';
import { ExerciseIllustration } from './ExerciseIllustration';
import { formatWeight, getSetSummaryString } from '../utils/analytics';
import { formatRussianDate } from '../utils/date';
import { uid } from '../utils/storage';

interface ExerciseSetsSheetProps {
  entry: WorkoutExerciseEntry | null;
  exercise: ExerciseDefinition | null;
  history: ExerciseHistorySummary | null;
  onClose: () => void;
  onUpdateSets: (sets: WorkoutSet[]) => void;
  onUpdateNote: (note: string) => void;
  onRemoveExercise: () => void;
  onOpenStats?: () => void;
}

export const ExerciseSetsSheet: React.FC<ExerciseSetsSheetProps> = ({
  entry,
  exercise,
  history,
  onClose,
  onUpdateSets,
  onUpdateNote,
  onRemoveExercise,
  onOpenStats,
}) => {
  const [showNote, setShowNote] = useState(Boolean(entry?.note));
  const [showTechnique, setShowTechnique] = useState(false);

  if (!entry || !exercise || !history) return null;

  const meta = MUSCLE_META_MAP[exercise.muscleGroup];
  const imgSet = EXERCISE_IMAGES[exercise.illustration];
  const hasTwoPoses = Boolean(imgSet?.start && imgSet?.peak);
  const weightStep = exercise.equipment === 'dumbbell' || exercise.isCardio ? 1 : 2.5;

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

  const hasPrevSession = history.lastSessionDate !== null && history.lastSets.length > 0;
  const beatRecordToday =
    !exercise.isCardio &&
    history.recordWeight > 0 &&
    (todayBestSet.weight > history.recordWeight ||
      (todayBestSet.weight === history.recordWeight && todayBestSet.reps > history.recordReps));

  const updateSetField = (setId: string, patch: Partial<WorkoutSet>) => {
    const next = entry.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s));
    onUpdateSets(next);
  };

  const toggleSetDone = (set: WorkoutSet) => {
    const nextCompleted = !set.completed;
    updateSetField(set.id, { completed: nextCompleted });
    if (nextCompleted && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(18);
      } catch {
        // ignore
      }
    }
  };

  const adjustWeight = (set: WorkoutSet, delta: number) => {
    const nextW = Math.max(0, Math.round((set.weight + delta) * 10) / 10);
    updateSetField(set.id, { weight: nextW });
  };

  const adjustReps = (set: WorkoutSet, delta: number) => {
    const nextR = Math.max(0, set.reps + delta);
    updateSetField(set.id, { reps: nextR });
  };

  const handleAddSet = (extraWeight = 0) => {
    const last = entry.sets[entry.sets.length - 1];
    const baseWeight = last ? last.weight : history.lastSets[0]?.weight ?? 0;
    const baseReps = last ? last.reps : history.lastSets[0]?.reps ?? (exercise.isCardio ? 15 : 10);
    const nextWeight = Math.max(0, Math.round((baseWeight + extraWeight) * 10) / 10);

    onUpdateSets([
      ...entry.sets,
      {
        id: uid('set'),
        weight: nextWeight,
        reps: baseReps,
        completed: false,
      },
    ]);
  };

  const handleRemoveSet = (setId: string) => {
    if (entry.sets.length <= 1) return;
    onUpdateSets(entry.sets.filter((s) => s.id !== setId));
  };

  const handleCopyLastWorkout = () => {
    if (!hasPrevSession) return;
    const copied: WorkoutSet[] = history.lastSets.map((s) => ({
      id: uid('set'),
      weight: s.weight,
      reps: s.reps,
      completed: false,
      isWarmup: s.isWarmup,
    }));
    onUpdateSets(copied);
  };

  const handleRemoveAndClose = () => {
    onRemoveExercise();
    onClose();
  };

  return (
    <div
      className="sheet-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={exercise.name}
    >
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="sheet-header" style={{ alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <button
              type="button"
              onClick={() => hasTwoPoses && setShowTechnique((v) => !v)}
              title={hasTwoPoses ? 'Показать фазы движения' : undefined}
              style={{ borderRadius: 16, flexShrink: 0 }}
            >
              <ExerciseIllustration
                illustration={exercise.illustration}
                muscleGroup={exercise.muscleGroup}
                size={60}
              />
            </button>
            <div style={{ minWidth: 0 }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: 16.5,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.22,
                }}
              >
                {exercise.name}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
                <span
                  className="lg-badge"
                  style={{
                    background: meta.pastelBg,
                    color: meta.accentColor,
                    fontSize: 11,
                    padding: '2px 8px',
                  }}
                >
                  {meta.shortLabel}
                </span>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 550 }}>
                  {EQUIPMENT_LABELS[exercise.equipment]}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {onOpenStats && (
              <button
                type="button"
                className="lg-btn lg-btn-icon"
                onClick={onOpenStats}
                aria-label="График прогресса"
                title="График прогресса"
                style={{ color: 'var(--pastel-sky-deep)' }}
              >
                <BarChart3 size={17} />
              </button>
            )}
            <button
              type="button"
              className="lg-btn lg-btn-icon"
              onClick={onClose}
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="sheet-body">
          {/* Expandable 2-step technique visual (Start -> Peak) */}
          {hasTwoPoses && showTechnique && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
                marginBottom: 12,
              }}
            >
              <div className="lg-card-subtle" style={{ padding: 8, textAlign: 'center' }}>
                <img
                  src={imgSet.start}
                  alt="Исходное положение"
                  style={{ width: '100%', borderRadius: 12, display: 'block' }}
                />
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-muted)', display: 'block', marginTop: 4 }}>
                  Старт
                </span>
              </div>
              <div className="lg-card-subtle" style={{ padding: 8, textAlign: 'center' }}>
                <img
                  src={imgSet.peak}
                  alt="Пиковая точка"
                  style={{ width: '100%', borderRadius: 12, display: 'block' }}
                />
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-muted)', display: 'block', marginTop: 4 }}>
                  Пик
                </span>
              </div>
            </div>
          )}

          {/* Previous workout & Personal Record pills */}
          {(hasPrevSession || history.recordWeight > 0 || beatRecordToday) && (
            <div className="history-strip" style={{ marginTop: 2, marginBottom: 12 }}>
              {hasPrevSession && (
                <div className="history-pill" style={{ flexWrap: 'wrap' }}>
                  <History size={13} style={{ color: 'var(--pastel-sky-deep)', flexShrink: 0 }} />
                  <span style={{ color: 'var(--ink-muted)' }}>
                    Прошлая ({formatRussianDate(history.lastSessionDate!)}):
                  </span>
                  <strong className="tabular" style={{ color: 'var(--ink-primary)' }}>
                    {getSetSummaryString(history.lastSets, exercise.isCardio)}
                  </strong>
                  <button
                    type="button"
                    onClick={handleCopyLastWorkout}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      marginLeft: 2,
                      padding: '2px 8px',
                      borderRadius: 99,
                      background: 'rgba(220, 238, 255, 0.9)',
                      color: '#2b558f',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    <Copy size={10} /> Повторить
                  </button>
                </div>
              )}

              {!exercise.isCardio && beatRecordToday ? (
                <div className="history-pill pr-beaten">
                  <Sparkles size={13} />
                  <span>
                    Новый рекорд:{' '}
                    <strong className="tabular">
                      {formatWeight(todayBestSet.weight)} кг × {todayBestSet.reps}
                    </strong>
                  </span>
                </div>
              ) : (
                !exercise.isCardio &&
                history.recordWeight > 0 && (
                  <div className="history-pill pr-pill">
                    <Trophy size={13} />
                    <span>
                      Рекорд:{' '}
                      <strong className="tabular">
                        {formatWeight(history.recordWeight)} кг × {history.recordReps}
                      </strong>
                    </span>
                  </div>
                )
              )}
            </div>
          )}

          {/* Set Table Header */}
          <div className="set-grid-header">
            <span>#</span>
            <span>{exercise.isCardio ? 'Уровень' : 'Вес (кг)'}</span>
            <span>{exercise.isCardio ? 'Минуты' : 'Повторы'}</span>
            <span>Готово</span>
            <span />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {entry.sets.map((set, idx) => (
              <div
                key={set.id}
                className={`set-row ${set.completed ? 'set-row-done' : ''}`}
              >
                <button
                  type="button"
                  className={`set-index-pill ${set.isWarmup ? 'warmup' : ''}`}
                  title={set.isWarmup ? 'Разминочный' : 'Рабочий подход'}
                  onClick={() => updateSetField(set.id, { isWarmup: !set.isWarmup })}
                >
                  {set.isWarmup ? 'Р' : idx + 1}
                </button>

                <div className="stepper-cell">
                  <button
                    type="button"
                    className="stepper-micro"
                    aria-label="Уменьшить вес"
                    onClick={() => adjustWeight(set, -weightStep)}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min="0"
                    className="set-num-input"
                    aria-label={`Вес подхода ${idx + 1}`}
                    value={set.weight === 0 && exercise.isBodyweight ? '' : set.weight}
                    placeholder={exercise.isBodyweight ? 'свой' : '0'}
                    onChange={(e) => {
                      const val =
                        e.target.value === ''
                          ? 0
                          : Math.max(0, parseFloat(e.target.value) || 0);
                      updateSetField(set.id, { weight: val });
                    }}
                  />
                  <button
                    type="button"
                    className="stepper-micro"
                    aria-label="Увеличить вес"
                    onClick={() => adjustWeight(set, weightStep)}
                  >
                    +
                  </button>
                </div>

                <div className="stepper-cell">
                  <button
                    type="button"
                    className="stepper-micro"
                    aria-label="Уменьшить повторения"
                    onClick={() => adjustReps(set, -1)}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    className="set-num-input"
                    aria-label={`Повторы подхода ${idx + 1}`}
                    value={set.reps}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                      updateSetField(set.id, { reps: val });
                    }}
                  />
                  <button
                    type="button"
                    className="stepper-micro"
                    aria-label="Увеличить повторения"
                    onClick={() => adjustReps(set, 1)}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className={`set-check-btn ${set.completed ? 'done' : ''}`}
                  aria-label={set.completed ? 'Отменить выполнение' : 'Отметить выполненным'}
                  onClick={() => toggleSetDone(set)}
                >
                  <Check size={18} strokeWidth={2.6} />
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveSet(set.id)}
                  disabled={entry.sets.length <= 1}
                  aria-label="Удалить подход"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 9,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: entry.sets.length <= 1 ? 'transparent' : 'var(--ink-subtle)',
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button
              type="button"
              className="lg-btn lg-btn-sm"
              style={{ flex: 1 }}
              onClick={() => handleAddSet(0)}
            >
              <Plus size={14} /> Подход
            </button>
            {!exercise.isCardio && (
              <button
                type="button"
                className="lg-btn lg-btn-sm"
                style={{ padding: '0 14px', color: 'var(--pastel-sky-deep)' }}
                onClick={() => handleAddSet(weightStep)}
              >
                +{weightStep} кг
              </button>
            )}
          </div>

          <div style={{ marginTop: 14 }}>
            {showNote ? (
              <input
                type="text"
                className="lg-input"
                style={{ height: 38, fontSize: 13, borderRadius: 14, marginBottom: 10 }}
                placeholder="Заметка (сиденье, хват...)"
                value={entry.note ?? ''}
                onChange={(e) => onUpdateNote(e.target.value)}
              />
            ) : null}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="lg-btn lg-btn-xs"
                  onClick={() => setShowNote((v) => !v)}
                  style={{ color: entry.note ? 'var(--pastel-sky-deep)' : 'var(--ink-muted)' }}
                >
                  <MessageSquare size={12} /> {showNote ? 'Скрыть' : 'Заметка'}
                </button>
                {hasTwoPoses && (
                  <button
                    type="button"
                    className="lg-btn lg-btn-xs"
                    onClick={() => setShowTechnique((v) => !v)}
                    style={{ color: showTechnique ? 'var(--pastel-sky-deep)' : 'var(--ink-muted)' }}
                  >
                    {showTechnique ? 'Скрыть фазы' : 'Техника'}
                  </button>
                )}
              </div>
              <button
                type="button"
                className="lg-btn lg-btn-xs lg-btn-danger"
                onClick={handleRemoveAndClose}
              >
                <Trash2 size={12} /> Удалить
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '12px 18px calc(var(--safe-bottom) + 14px)',
            borderTop: '1px solid rgba(255,255,255,0.85)',
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(20px)',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            className="lg-btn lg-btn-primary lg-btn-block"
            onClick={onClose}
          >
            <Check size={17} /> Готово
          </button>
        </div>
      </div>
    </div>
  );
};
