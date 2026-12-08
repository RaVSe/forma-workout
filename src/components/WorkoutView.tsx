import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Copy,
  Dumbbell,
  Plus,
  RotateCcw,
  Scale,
} from 'lucide-react';
import type {
  ExerciseDefinition,
  WorkoutExerciseEntry,
  WorkoutSession,
  WorkoutSet,
} from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseSetsSheet } from './ExerciseSetsSheet';
import { ExerciseProgressSheet } from './ExerciseProgressSheet';
import {
  formatFriendlyDate,
  formatRussianDate,
  getRecentWeekStrip,
  getTodayKey,
  getWeekdayShort,
  parseDateKey,
} from '../utils/date';
import { getExerciseHistory, getSessionVolume } from '../utils/analytics';

interface WorkoutViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  workouts: WorkoutSession[];
  allExercises: ExerciseDefinition[];
  onOpenPicker: () => void;
  onUpdateWorkoutTitle: (dateKey: string, title: string) => void;
  onUpdateExerciseSets: (dateKey: string, entryId: string, sets: WorkoutSet[]) => void;
  onUpdateExerciseNote: (dateKey: string, entryId: string, note: string) => void;
  onRemoveExercise: (dateKey: string, entryId: string) => void;
  onCloneWorkoutToDate: (sourceSession: WorkoutSession, targetDate: string) => void;
  daysSinceLastWeighIn: number | null;
  onGoToBodyTab: () => void;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  selectedDate,
  onSelectDate,
  workouts,
  allExercises,
  onOpenPicker,
  onUpdateWorkoutTitle,
  onUpdateExerciseSets,
  onUpdateExerciseNote,
  onRemoveExercise,
  onCloneWorkoutToDate,
  daysSinceLastWeighIn,
  onGoToBodyTab,
}) => {
  const todayKey = getTodayKey();
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [statsExercise, setStatsExercise] = useState<ExerciseDefinition | null>(null);

  const exerciseMap = useMemo(
    () => new Map(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  const sessionForDate = useMemo(
    () => workouts.find((w) => w.date === selectedDate) ?? null,
    [workouts, selectedDate]
  );

  const workoutsByDate = useMemo(() => {
    const map = new Map<string, WorkoutSession>();
    for (const w of workouts) {
      if (w.exercises.length > 0) map.set(w.date, w);
    }
    return map;
  }, [workouts]);

  const weekDays = useMemo(() => getRecentWeekStrip(selectedDate), [selectedDate]);

  const recentTemplates = useMemo(() => {
    return [...workouts]
      .filter((w) => w.date !== selectedDate && w.exercises.length > 0)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3);
  }, [workouts, selectedDate]);

  const suggestedTitle = useMemo(() => {
    if (!sessionForDate || sessionForDate.exercises.length === 0) return '';
    const groups = new Set<string>();
    for (const entry of sessionForDate.exercises) {
      const ex = exerciseMap.get(entry.exerciseId);
      if (ex) groups.add(MUSCLE_META_MAP[ex.muscleGroup].shortLabel);
    }
    return [...groups].slice(0, 3).join(', ');
  }, [sessionForDate, exerciseMap]);

  const totalSets = sessionForDate
    ? sessionForDate.exercises.reduce((acc, e) => acc + e.sets.length, 0)
    : 0;
  const completedSets = sessionForDate
    ? sessionForDate.exercises.reduce(
        (acc, e) => acc + e.sets.filter((s) => s.completed).length,
        0
      )
    : 0;
  const totalVolume = sessionForDate ? getSessionVolume(sessionForDate) : 0;

  const priorHistoryMap = useMemo(() => {
    const priorWorkouts = workouts.filter((w) => w.date < selectedDate);
    const map = new Map<string, ReturnType<typeof getExerciseHistory>>();
    if (!sessionForDate) return map;
    for (const entry of sessionForDate.exercises) {
      if (!map.has(entry.exerciseId)) {
        map.set(entry.exerciseId, getExerciseHistory(entry.exerciseId, priorWorkouts, selectedDate));
      }
    }
    return map;
  }, [workouts, selectedDate, sessionForDate]);

  const getPriorHistory = (exerciseId: string) => {
    return (
      priorHistoryMap.get(exerciseId) ?? {
        exerciseId,
        lastSessionDate: null,
        lastSets: [],
        recordWeight: 0,
        recordReps: 0,
        recordDate: null,
        recordVolume: 0,
        bestEstimated1RM: 0,
        sessionCount: 0,
        totalSets: 0,
      }
    );
  };

  const activeEntry = useMemo(() => {
    if (!activeEntryId || !sessionForDate) return null;
    return sessionForDate.exercises.find((e) => e.id === activeEntryId) ?? null;
  }, [activeEntryId, sessionForDate]);

  const activeExerciseDef = activeEntry ? exerciseMap.get(activeEntry.exerciseId) ?? null : null;
  const activeHistory = activeEntry ? getPriorHistory(activeEntry.exerciseId) : null;

  return (
    <div className="page-content">
      {/* Compact 7-day interactive week strip */}
      <div className="lg-card" style={{ padding: '12px 12px 10px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 9,
            padding: '0 2px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={14} style={{ color: 'var(--pastel-sky-deep)' }} />
            <span style={{ fontSize: 13.5, fontWeight: 750, color: 'var(--ink-primary)' }}>
              {formatFriendlyDate(selectedDate, todayKey)}
            </span>
            <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 500 }}>
              {formatRussianDate(selectedDate)}
            </span>
          </div>
          {selectedDate !== todayKey && (
            <button
              type="button"
              className="lg-btn lg-btn-xs lg-btn-primary"
              onClick={() => onSelectDate(todayKey)}
            >
              Сегодня
            </button>
          )}
        </div>

        <div className="week-strip">
          {weekDays.map((dayKey) => {
            const isSelected = dayKey === selectedDate;
            const isToday = dayKey === todayKey;
            const hasSession = workoutsByDate.has(dayKey);
            const dayNum = parseDateKey(dayKey).getDate();
            return (
              <button
                key={dayKey}
                type="button"
                className={`week-day-pill ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                onClick={() => onSelectDate(dayKey)}
              >
                <span className="week-day-name">{getWeekdayShort(dayKey)}</span>
                <span className="week-day-num">{dayNum}</span>
                <span
                  className="week-day-dot"
                  style={{
                    background: hasSession
                      ? isSelected
                        ? '#3d7cc9'
                        : '#6dc4a3'
                      : 'transparent',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly weight check-in nudge */}
      {daysSinceLastWeighIn !== null && daysSinceLastWeighIn >= 7 && (
        <div
          className="lg-card-subtle"
          style={{
            padding: '11px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background:
              'linear-gradient(135deg, rgba(226, 245, 237, 0.85), rgba(255, 255, 255, 0.72))',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Scale size={17} style={{ color: 'var(--pastel-mint-deep)', flexShrink: 0 }} />
            <div style={{ fontSize: 12.5, lineHeight: 1.3 }}>
              <strong>Записать вес за неделю</strong>
            </div>
          </div>
          <button
            type="button"
            className="lg-btn lg-btn-mint lg-btn-xs"
            onClick={onGoToBodyTab}
          >
            Вписать
          </button>
        </div>
      )}

      {/* Active Workout List */}
      {sessionForDate && sessionForDate.exercises.length > 0 ? (
        <>
          <div
            className="lg-card-subtle"
            style={{
              padding: '11px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <input
              type="text"
              value={sessionForDate.title ?? ''}
              placeholder={suggestedTitle || 'Название тренировки'}
              onChange={(e) => onUpdateWorkoutTitle(selectedDate, e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: 14.5,
                fontWeight: 750,
                color: 'var(--ink-primary)',
                flex: 1,
                minWidth: 0,
              }}
            />
            <div
              className="tabular"
              style={{
                fontSize: 12,
                fontWeight: 650,
                color: 'var(--ink-muted)',
                whiteSpace: 'nowrap',
              }}
            >
              {completedSets}/{totalSets} подх.
              {totalVolume > 0 ? ` · ${totalVolume.toLocaleString('ru-RU')} кг` : ''}
            </div>
          </div>

          {/* Compact tappable exercise rows (open sets popup sheet on click) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sessionForDate.exercises.map((entry: WorkoutExerciseEntry) => {
              const ex = exerciseMap.get(entry.exerciseId);
              if (!ex) return null;
              return (
                <ExerciseCard
                  key={entry.id}
                  entry={entry}
                  exercise={ex}
                  history={getPriorHistory(entry.exerciseId)}
                  onOpenSheet={() => setActiveEntryId(entry.id)}
                />
              );
            })}
          </div>

          <button
            type="button"
            className="lg-btn lg-btn-primary lg-btn-block"
            onClick={onOpenPicker}
            style={{ height: 50, fontSize: 15 }}
          >
            <Plus size={19} /> Добавить упражнение
          </button>
        </>
      ) : (
        <div className="lg-card">
          <div className="empty-state">
            <div className="empty-icon-circle">
              <Dumbbell size={26} strokeWidth={1.9} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {selectedDate === todayKey
                  ? 'Тренировка не начата'
                  : `Нет записей за ${formatRussianDate(selectedDate)}`}
              </h3>
            </div>
            <button
              type="button"
              className="lg-btn lg-btn-primary lg-btn-block"
              style={{ marginTop: 6, height: 50, fontSize: 15 }}
              onClick={onOpenPicker}
            >
              <Plus size={19} /> Выбрать упражнения
            </button>
          </div>

          {recentTemplates.length > 0 && (
            <>
              <div className="divider-soft" />
              <div style={{ paddingTop: 4 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--ink-muted)',
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <RotateCcw size={12} /> Повторить прошлую тренировку:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {recentTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onCloneWorkoutToDate(tpl, selectedDate)}
                      className="lg-card-subtle"
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-primary)' }}>
                          {tpl.title || 'Тренировка'}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--ink-muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {formatRussianDate(tpl.date)} · {tpl.exercises.length} упр.
                        </div>
                      </div>
                      <span
                        className="lg-badge"
                        style={{
                          background: 'var(--pastel-sky)',
                          color: 'var(--pastel-sky-deep)',
                          flexShrink: 0,
                        }}
                      >
                        <Copy size={11} /> Повторить
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Sets Popup Drawer (opened when tapping any exercise card) */}
      <ExerciseSetsSheet
        entry={activeEntry}
        exercise={activeExerciseDef}
        history={activeHistory}
        onClose={() => setActiveEntryId(null)}
        onUpdateSets={(sets) => {
          if (activeEntry) {
            onUpdateExerciseSets(selectedDate, activeEntry.id, sets);
          }
        }}
        onUpdateNote={(note) => {
          if (activeEntry) {
            onUpdateExerciseNote(selectedDate, activeEntry.id, note);
          }
        }}
        onRemoveExercise={() => {
          if (activeEntry) {
            onRemoveExercise(selectedDate, activeEntry.id);
          }
        }}
        onOpenStats={() => {
          if (activeExerciseDef) {
            setStatsExercise(activeExerciseDef);
          }
        }}
      />

      {/* Per-exercise progress stats modal accessible directly during workout */}
      <ExerciseProgressSheet
        exercise={statsExercise}
        workouts={workouts}
        onClose={() => setStatsExercise(null)}
      />
    </div>
  );
};
