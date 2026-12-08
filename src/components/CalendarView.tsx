import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Dumbbell,
  Edit3,
  Plus,
} from 'lucide-react';
import type { ExerciseDefinition, WorkoutSession } from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { ExerciseIllustration } from './ExerciseIllustration';
import {
  buildMonthGrid,
  CALENDAR_WEEKDAYS,
  formatMonthTitle,
  formatRussianDate,
  getTodayKey,
  parseDateKey,
} from '../utils/date';
import { formatWeight, getSessionVolume } from '../utils/analytics';

interface CalendarViewProps {
  isActive: boolean;
  workouts: WorkoutSession[];
  allExercises: ExerciseDefinition[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onOpenDateInWorkout: (dateKey: string) => void;
  onCloneWorkoutToToday: (session: WorkoutSession) => void;
}

const CalendarViewInner: React.FC<CalendarViewProps> = ({
  workouts,
  allExercises,
  selectedDate,
  onSelectDate,
  onOpenDateInWorkout,
  onCloneWorkoutToToday,
}) => {
  const todayKey = getTodayKey();
  const initialDate = parseDateKey(selectedDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const exerciseMap = useMemo(
    () => new Map(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  const workoutByDate = useMemo(() => {
    const map = new Map<string, WorkoutSession>();
    for (const w of workouts) {
      if (w.exercises.length > 0) {
        map.set(w.date, w);
      }
    }
    return map;
  }, [workouts]);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const workoutsInMonth = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return workouts.filter((w) => w.date.startsWith(prefix) && w.exercises.length > 0).length;
  }, [workouts, viewYear, viewMonth]);

  const selectedSession = workoutByDate.get(selectedDate) ?? null;

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  };

  const goToToday = () => {
    const now = parseDateKey(todayKey);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(todayKey);
  };

  const getMuscleDots = (session: WorkoutSession): string[] => {
    const colors: string[] = [];
    const seen = new Set<string>();
    for (const entry of session.exercises) {
      const ex = exerciseMap.get(entry.exerciseId);
      if (ex && !seen.has(ex.muscleGroup)) {
        seen.add(ex.muscleGroup);
        colors.push(MUSCLE_META_MAP[ex.muscleGroup].dotColor);
        if (colors.length >= 3) break;
      }
    }
    return colors;
  };

  return (
    <div className="page-content">
      <section className="lg-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={() => shiftMonth(-1)}
            aria-label="Предыдущий месяц"
          >
            <ChevronLeft size={18} />
          </button>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16.5, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {formatMonthTitle(viewYear, viewMonth)}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600 }}>
              {workoutsInMonth === 0 ? 'Нет тренировок' : `Тренировок: ${workoutsInMonth}`}
            </div>
          </div>

          <button
            type="button"
            className="lg-btn lg-btn-icon"
            onClick={() => shiftMonth(1)}
            aria-label="Следующий месяц"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="cal-weekdays">
          {CALENDAR_WEEKDAYS.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="cal-grid">
          {cells.map((cell) => {
            const session = workoutByDate.get(cell.dateKey);
            const isSelected = cell.dateKey === selectedDate;
            const isToday = cell.dateKey === todayKey;
            const dots = session ? getMuscleDots(session) : [];

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                className={[
                  'cal-cell',
                  !cell.isCurrentMonth ? 'outside' : '',
                  session ? 'has-workout' : '',
                  isToday ? 'today' : '',
                  isSelected ? 'selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span>{cell.dayNumber}</span>
                <span className="cal-dots">
                  {dots.map((color, i) => (
                    <span key={i} className="cal-dot" style={{ background: color }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
          <button type="button" className="lg-btn lg-btn-xs" onClick={goToToday}>
            Сегодня
          </button>
        </div>
      </section>

      <section className="lg-card">
        <div className="section-header" style={{ marginBottom: 12 }}>
          <div>
            <h3 className="section-title" style={{ fontSize: 16 }}>
              {formatRussianDate(selectedDate, true)}
            </h3>
            {selectedSession && (
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {selectedSession.title || 'Тренировка'} · {selectedSession.exercises.length} упр.
                {getSessionVolume(selectedSession) > 0
                  ? ` · ${getSessionVolume(selectedSession).toLocaleString('ru-RU')} кг`
                  : ''}
              </p>
            )}
          </div>
          {selectedSession && (
            <button
              type="button"
              className="lg-btn lg-btn-primary lg-btn-sm"
              onClick={() => onOpenDateInWorkout(selectedDate)}
            >
              <Edit3 size={14} /> Изменить
            </button>
          )}
        </div>

        {selectedSession ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {selectedSession.exercises.map((entry) => {
              const ex = exerciseMap.get(entry.exerciseId);
              if (!ex) return null;
              const meta = MUSCLE_META_MAP[ex.muscleGroup];

              return (
                <div
                  key={entry.id}
                  className="lg-card-subtle"
                  style={{
                    padding: '11px 12px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 11,
                  }}
                >
                  <ExerciseIllustration
                    illustration={ex.illustration}
                    muscleGroup={ex.muscleGroup}
                    size={48}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <strong style={{ fontSize: 14, color: 'var(--ink-primary)' }}>
                        {ex.name}
                      </strong>
                      <span
                        className="lg-badge"
                        style={{
                          background: meta.pastelBg,
                          color: meta.accentColor,
                          fontSize: 10.5,
                          padding: '2px 7px',
                          flexShrink: 0,
                        }}
                      >
                        {meta.shortLabel}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 5,
                        marginTop: 7,
                      }}
                    >
                      {entry.sets.map((s, sIdx) => (
                        <span
                          key={s.id}
                          className="tabular"
                          style={{
                            padding: '3px 8px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 650,
                            background: s.isWarmup
                              ? 'var(--pastel-amber)'
                              : 'rgba(255,255,255,0.88)',
                            border: '1px solid rgba(148,163,184,0.18)',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          <span style={{ color: 'var(--ink-muted)', marginRight: 3 }}>
                            {s.isWarmup ? 'Р' : `${sIdx + 1}.`}
                          </span>
                          {ex.isCardio
                            ? `${s.reps} мин${s.weight > 0 ? ` (${formatWeight(s.weight)})` : ''}`
                            : s.weight === 0
                              ? `${s.reps} повт.`
                              : `${formatWeight(s.weight)} кг × ${s.reps}`}
                        </span>
                      ))}
                    </div>

                    {entry.note && (
                      <div style={{ marginTop: 6, fontSize: 12, color: 'var(--ink-muted)' }}>
                        {entry.note}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {selectedDate !== todayKey && (
              <button
                type="button"
                className="lg-btn lg-btn-mint lg-btn-sm lg-btn-block"
                style={{ marginTop: 4 }}
                onClick={() => onCloneWorkoutToToday(selectedSession)}
              >
                <Copy size={14} /> Повторить сегодня
              </button>
            )}
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '18px 8px' }}>
            <Dumbbell size={26} style={{ color: 'var(--ink-subtle)' }} />
            <div style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Тренировок нет
            </div>
            <button
              type="button"
              className="lg-btn lg-btn-primary lg-btn-sm"
              onClick={() => onOpenDateInWorkout(selectedDate)}
            >
              <Plus size={15} /> Записать тренировку
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export const CalendarView = React.memo(
  CalendarViewInner,
  (prev, next) => !prev.isActive && !next.isActive
);
