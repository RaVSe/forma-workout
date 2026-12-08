import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Calendar,
  Copy,
  Dumbbell,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Scale,
  Trash2,
} from 'lucide-react';
import type {
  ExerciseDefinition,
  ExerciseHistorySummary,
  WorkoutExerciseEntry,
  WorkoutPreset,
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
  isActive: boolean;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  workouts: WorkoutSession[];
  allExercises: ExerciseDefinition[];
  presets: WorkoutPreset[];
  onOpenPicker: () => void;
  onOpenPresets: (mode?: 'list' | 'create') => void;
  onApplyPreset: (preset: WorkoutPreset) => void;
  onUpdateWorkoutTitle: (dateKey: string, title: string) => void;
  onUpdateExerciseSets: (dateKey: string, entryId: string, sets: WorkoutSet[]) => void;
  onUpdateExerciseNote: (dateKey: string, entryId: string, note: string) => void;
  onRemoveExercise: (dateKey: string, entryId: string) => void;
  onReorderExercises: (dateKey: string, fromIdx: number, toIdx: number) => void;
  onCloneWorkoutToDate: (sourceSession: WorkoutSession, targetDate: string) => void;
  daysSinceLastWeighIn: number | null;
  onGoToBodyTab: () => void;
  onCardDragActiveChange?: (dragging: boolean) => void;
  pendingOpenEntryId?: string | null;
  onConsumedPendingEntry?: () => void;
}

const LONG_PRESS_MS = 250;
const MOVE_CANCEL_PX = 8;

interface SlotMetric {
  id: string;
  top: number;
  height: number;
  midY: number;
}

function vibrateSafe(ms: number): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {
      // ignore
    }
  }
}

const WorkoutViewInner: React.FC<WorkoutViewProps> = ({
  selectedDate,
  onSelectDate,
  workouts,
  allExercises,
  presets,
  onOpenPicker,
  onOpenPresets,
  onApplyPreset,
  onUpdateWorkoutTitle,
  onUpdateExerciseSets,
  onUpdateExerciseNote,
  onRemoveExercise,
  onReorderExercises,
  onCloneWorkoutToDate,
  daysSinceLastWeighIn,
  onGoToBodyTab,
  onCardDragActiveChange,
  pendingOpenEntryId,
  onConsumedPendingEntry,
}) => {
  const todayKey = getTodayKey();
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [statsExercise, setStatsExercise] = useState<ExerciseDefinition | null>(null);
  const [draggingEntryId, setDraggingEntryId] = useState<string | null>(null);

  useEffect(() => {
    if (pendingOpenEntryId) {
      setActiveEntryId(pendingOpenEntryId);
      onConsumedPendingEntry?.();
    }
  }, [pendingOpenEntryId, onConsumedPendingEntry]);

  const slotRefs = useRef(new Map<string, HTMLDivElement>());
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const trackRefs = useRef(new Map<string, HTMLDivElement>());
  const trackLabelRefs = useRef(new Map<string, HTMLSpanElement>());

  const activeGestureCleanupRef = useRef<(() => void) | null>(null);
  const suppressClickRef = useRef(false);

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

  // Cache prior history so tapping +/-/check on today's sets does ZERO history rescans
  const priorHistoryCacheRef = useRef<{
    cacheKey: string;
    map: Map<string, ExerciseHistorySummary>;
  }>({ cacheKey: '', map: new Map() });

  const priorHistoryMap = useMemo(() => {
    const exerciseIds = sessionForDate
      ? sessionForDate.exercises.map((e) => e.exerciseId)
      : [];
    if (exerciseIds.length === 0) return new Map<string, ExerciseHistorySummary>();

    let priorStamp = '';
    for (let i = 0; i < workouts.length; i += 1) {
      const w = workouts[i];
      if (w.date < selectedDate) {
        priorStamp += `${w.date}:${w.updatedAt}|`;
      }
    }
    const cacheKey = `${selectedDate}#${exerciseIds.join(',')}#${priorStamp}`;
    if (priorHistoryCacheRef.current.cacheKey === cacheKey) {
      return priorHistoryCacheRef.current.map;
    }

    const priorWorkouts = workouts.filter((w) => w.date < selectedDate);
    const map = new Map<string, ExerciseHistorySummary>();
    for (const exId of exerciseIds) {
      if (!map.has(exId)) {
        map.set(exId, getExerciseHistory(exId, priorWorkouts, selectedDate));
      }
    }
    priorHistoryCacheRef.current = { cacheKey, map };
    return map;
  }, [workouts, selectedDate, sessionForDate]);

  const getPriorHistory = useCallback(
    (exerciseId: string): ExerciseHistorySummary => {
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
    },
    [priorHistoryMap]
  );

  // Clean up any active drag gesture on unmount
  useEffect(() => {
    return () => {
      activeGestureCleanupRef.current?.();
      activeGestureCleanupRef.current = null;
    };
  }, []);

  const clearSlotStyles = useCallback((ids: string[]) => {
    for (const id of ids) {
      const slot = slotRefs.current.get(id);
      const card = cardRefs.current.get(id);
      const track = trackRefs.current.get(id);
      const label = trackLabelRefs.current.get(id);
      if (slot) {
        slot.style.transition = '';
        slot.style.transform = '';
        slot.style.zIndex = '';
      }
      if (card) {
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
        card.style.willChange = '';
        card.classList.remove('is-dragging', 'is-swipe-deleting');
      }
      if (track) {
        track.style.opacity = '0';
        track.classList.remove('armed');
      }
      if (label) {
        label.textContent = 'Свайп вправо до конца';
      }
    }
  }, []);

  const startCardPress = useCallback(
    (
      entryId: string,
      fromIdx: number,
      startX: number,
      startY: number,
      isTouch: boolean
    ) => {
      const exercises = sessionForDate?.exercises ?? [];
      if (exercises.length === 0) return;

      activeGestureCleanupRef.current?.();

      const allIds = exercises.map((e) => e.id);
      let activated = false;
      let axis: 'none' | 'reorder' | 'delete' = 'none';
      let currentToIdx = fromIdx;
      let deleteArmed = false;
      let cardWidth = 320;
      let dragStep = 84;
      let slots: SlotMetric[] = [];
      let lastDx = 0;
      let lastDy = 0;
      let rafId = 0;
      let pendingMove = false;
      let latestX = startX;
      let latestY = startY;

      const applyFrame = () => {
        rafId = 0;
        if (!pendingMove || !activated) return;
        pendingMove = false;

        const dx = latestX - startX;
        const dy = latestY - startY;
        lastDx = dx;
        lastDy = dy;

        const card = cardRefs.current.get(entryId);
        const track = trackRefs.current.get(entryId);
        const label = trackLabelRefs.current.get(entryId);
        if (!card) return;

        // Axis selection and graceful switching near origin
        if (axis === 'none') {
          if (dx > 12 && dx > Math.abs(dy) * 1.15) {
            axis = 'delete';
          } else if (Math.abs(dy) > 10 && slots.length > 1) {
            axis = 'reorder';
          } else if (slots.length === 1 && dx > 10) {
            axis = 'delete';
          }
        } else if (axis === 'delete' && dx <= 6 && Math.abs(dy) > 14 && slots.length > 1) {
          axis = 'reorder';
          deleteArmed = false;
          card.classList.remove('is-swipe-deleting');
          if (track) {
            track.style.opacity = '0';
            track.classList.remove('armed');
          }
        } else if (axis === 'reorder' && currentToIdx === fromIdx && Math.abs(dy) < 16 && dx > 28) {
          axis = 'delete';
          for (const s of slots) {
            if (s.id !== entryId) {
              const sib = slotRefs.current.get(s.id);
              if (sib) sib.style.transform = 'translate3d(0, 0, 0)';
            }
          }
        }

        if (axis === 'delete') {
          const clampedDx = Math.max(0, dx);
          const deleteThreshold = Math.max(150, cardWidth * 0.56);

          card.style.transition = 'none';
          card.style.transform = `translate3d(${clampedDx}px, 0, 0)`;
          card.classList.add('is-swipe-deleting');

          if (track) {
            track.style.opacity = String(Math.min(1, clampedDx / 70));
          }

          const isArmed = clampedDx >= deleteThreshold;
          if (isArmed !== deleteArmed) {
            deleteArmed = isArmed;
            if (track) track.classList.toggle('armed', isArmed);
            if (label) {
              label.textContent = isArmed
                ? 'Отпустите для удаления'
                : 'Свайп вправо до конца';
            }
            if (isArmed) vibrateSafe(18);
          }
          return;
        }

        if (axis === 'reorder') {
          card.style.transition = 'none';
          card.style.transform = `translate3d(0, ${dy}px, 0) scale(1.022)`;
          if (track) track.style.opacity = '0';

          const dragMidY = slots[fromIdx].midY + dy;
          let targetIdx = fromIdx;
          if (dy > 0) {
            for (let i = fromIdx + 1; i < slots.length; i += 1) {
              if (dragMidY > slots[i].midY) targetIdx = i;
            }
          } else if (dy < 0) {
            for (let i = fromIdx - 1; i >= 0; i -= 1) {
              if (dragMidY < slots[i].midY) targetIdx = i;
            }
          }

          if (targetIdx !== currentToIdx) {
            currentToIdx = targetIdx;
            vibrateSafe(10);

            for (let i = 0; i < slots.length; i += 1) {
              if (i === fromIdx) continue;
              const sibSlot = slotRefs.current.get(slots[i].id);
              if (!sibSlot) continue;
              let shift = 0;
              if (fromIdx < currentToIdx && i > fromIdx && i <= currentToIdx) {
                shift = -dragStep;
              } else if (fromIdx > currentToIdx && i >= currentToIdx && i < fromIdx) {
                shift = dragStep;
              }
              sibSlot.style.transition = 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)';
              sibSlot.style.transform = `translate3d(0, ${shift}px, 0)`;
            }
          }
        }
      };

      const onPassiveMoveBeforeActivate = (moveX: number, moveY: number) => {
        if (Math.hypot(moveX - startX, moveY - startY) > MOVE_CANCEL_PX) {
          cleanupAll();
        }
      };

      const onPassiveTouchMove = (e: TouchEvent) => {
        if (e.touches.length !== 1) {
          cleanupAll();
          return;
        }
        onPassiveMoveBeforeActivate(e.touches[0].clientX, e.touches[0].clientY);
      };

      const onPassiveMouseMove = (e: MouseEvent) => {
        onPassiveMoveBeforeActivate(e.clientX, e.clientY);
      };

      const onActiveMove = (moveX: number, moveY: number, e: Event) => {
        if (e.cancelable) e.preventDefault();
        latestX = moveX;
        latestY = moveY;
        pendingMove = true;
        if (!rafId) {
          rafId = window.requestAnimationFrame(applyFrame);
        }
      };

      const onActiveTouchMove = (e: TouchEvent) => {
        if (e.touches.length !== 1) return;
        onActiveMove(e.touches[0].clientX, e.touches[0].clientY, e);
      };

      const onActiveMouseMove = (e: MouseEvent) => {
        onActiveMove(e.clientX, e.clientY, e);
      };

      const onRelease = () => {
        const wasActivated = activated;
        const finalAxis = axis;
        const finalDeleteArmed = deleteArmed;
        const finalToIdx = currentToIdx;
        const finalDx = lastDx;
        const finalDy = lastDy;

        cleanupAll();

        if (!wasActivated) return;

        onCardDragActiveChange?.(false);

        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 120);

        const card = cardRefs.current.get(entryId);

        if (finalAxis === 'delete' && finalDeleteArmed && card) {
          vibrateSafe(22);
          card.style.transition = 'transform 0.17s ease-in, opacity 0.17s ease-in';
          card.style.transform = 'translate3d(115%, 0, 0)';
          card.style.opacity = '0';
          window.setTimeout(() => {
            clearSlotStyles(allIds);
            setDraggingEntryId(null);
            onRemoveExercise(selectedDate, entryId);
          }, 175);
          return;
        }

        if (finalAxis === 'reorder' && finalToIdx !== fromIdx) {
          clearSlotStyles(allIds);
          setDraggingEntryId(null);
          onReorderExercises(selectedDate, fromIdx, finalToIdx);
          return;
        }

        // Snap smoothly back if no commit
        if (card && (Math.abs(finalDx) > 2 || Math.abs(finalDy) > 2)) {
          card.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
          card.style.transform = 'translate3d(0, 0, 0)';
          const track = trackRefs.current.get(entryId);
          if (track) track.style.opacity = '0';
          window.setTimeout(() => {
            clearSlotStyles(allIds);
            setDraggingEntryId(null);
          }, 210);
        } else {
          clearSlotStyles(allIds);
          setDraggingEntryId(null);
        }
      };

      const timerId = window.setTimeout(() => {
        activated = true;
        suppressClickRef.current = true;

        // Swap from passive scroll monitor to active drag tracking
        if (isTouch) {
          window.removeEventListener('touchmove', onPassiveTouchMove);
          window.addEventListener('touchmove', onActiveTouchMove, { passive: false });
        } else {
          window.removeEventListener('mousemove', onPassiveMouseMove);
          window.addEventListener('mousemove', onActiveMouseMove);
        }

        // Snapshot all slot geometries ONCE at drag start (zero layout thrash during move)
        slots = allIds.map((id) => {
          const el = slotRefs.current.get(id);
          const rect = el ? el.getBoundingClientRect() : { top: 0, height: 74, width: 320 };
          return {
            id,
            top: rect.top,
            height: rect.height,
            midY: rect.top + rect.height / 2,
          };
        });

        const draggedSlotEl = slotRefs.current.get(entryId);
        if (draggedSlotEl) {
          cardWidth = draggedSlotEl.getBoundingClientRect().width || 320;
          draggedSlotEl.style.zIndex = '25';
        }
        if (slots.length > 1) {
          dragStep = slots[fromIdx].height + 10;
        }

        const card = cardRefs.current.get(entryId);
        if (card) {
          card.style.willChange = 'transform';
          card.style.transition = 'transform 0.14s ease-out';
          card.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
          card.classList.add('is-dragging');
        }

        vibrateSafe(25);
        onCardDragActiveChange?.(true);
        setDraggingEntryId(entryId);
      }, LONG_PRESS_MS);

      const cleanupAll = () => {
        window.clearTimeout(timerId);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (isTouch) {
          window.removeEventListener('touchmove', onPassiveTouchMove);
          window.removeEventListener('touchmove', onActiveTouchMove);
          window.removeEventListener('touchend', onRelease);
          window.removeEventListener('touchcancel', onRelease);
        } else {
          window.removeEventListener('mousemove', onPassiveMouseMove);
          window.removeEventListener('mousemove', onActiveMouseMove);
          window.removeEventListener('mouseup', onRelease);
        }
        if (activeGestureCleanupRef.current === cleanupAll) {
          activeGestureCleanupRef.current = null;
        }
      };

      activeGestureCleanupRef.current = cleanupAll;

      if (isTouch) {
        window.addEventListener('touchmove', onPassiveTouchMove, { passive: true });
        window.addEventListener('touchend', onRelease, { passive: true });
        window.addEventListener('touchcancel', onRelease, { passive: true });
      } else {
        window.addEventListener('mousemove', onPassiveMouseMove);
        window.addEventListener('mouseup', onRelease);
      }
    },
    [
      sessionForDate,
      selectedDate,
      clearSlotStyles,
      onRemoveExercise,
      onReorderExercises,
      onCardDragActiveChange,
    ]
  );

  const activeEntry = useMemo(() => {
    if (!activeEntryId || !sessionForDate) return null;
    return sessionForDate.exercises.find((e) => e.id === activeEntryId) ?? null;
  }, [activeEntryId, sessionForDate]);

  const activeExerciseDef = activeEntry ? exerciseMap.get(activeEntry.exerciseId) ?? null : null;
  const activeHistory = activeEntry ? getPriorHistory(activeEntry.exerciseId) : null;

  return (
    <div className="page-content">
      {/* Floating drag guidance pill (fixed, zero layout shift) */}
      {draggingEntryId && (
        <div
          className="lg-toast"
          style={{ pointerEvents: 'none', fontSize: 12.5, padding: '8px 14px' }}
          role="status"
        >
          <ArrowUpDown size={14} style={{ color: 'var(--pastel-sky-deep)' }} />
          <span>Вверх/вниз: порядок · Вправо до конца: удалить</span>
        </div>
      )}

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

          {/* Compact tappable + long-press draggable/swipe-deletable exercise rows */}
          <div className="exercise-list-wrap">
            {sessionForDate.exercises.map((entry: WorkoutExerciseEntry, idx: number) => {
              const ex = exerciseMap.get(entry.exerciseId);
              if (!ex) return null;
              return (
                <div
                  key={entry.id}
                  className="exercise-slot"
                  ref={(el) => {
                    if (el) slotRefs.current.set(entry.id, el);
                    else slotRefs.current.delete(entry.id);
                  }}
                  onDragStart={(e) => e.preventDefault()}
                  onTouchStart={(e) => {
                    if (e.touches.length !== 1) return;
                    startCardPress(
                      entry.id,
                      idx,
                      e.touches[0].clientX,
                      e.touches[0].clientY,
                      true
                    );
                  }}
                  onMouseDown={(e) => {
                    if (e.button !== 0) return;
                    startCardPress(entry.id, idx, e.clientX, e.clientY, false);
                  }}
                >
                  <div
                    className="exercise-delete-track"
                    aria-hidden="true"
                    ref={(el) => {
                      if (el) trackRefs.current.set(entry.id, el);
                      else trackRefs.current.delete(entry.id);
                    }}
                  >
                    <Trash2 size={18} />
                    <span
                      ref={(el) => {
                        if (el) trackLabelRefs.current.set(entry.id, el);
                        else trackLabelRefs.current.delete(entry.id);
                      }}
                    >
                      Свайп вправо до конца
                    </span>
                  </div>

                  <ExerciseCard
                    entry={entry}
                    exercise={ex}
                    history={getPriorHistory(entry.exerciseId)}
                    isDragging={draggingEntryId === entry.id}
                    cardRef={(el) => {
                      if (el) cardRefs.current.set(entry.id, el);
                      else cardRefs.current.delete(entry.id);
                    }}
                    onOpenSheet={() => {
                      if (suppressClickRef.current) return;
                      setActiveEntryId(entry.id);
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="lg-btn lg-btn-primary"
              onClick={onOpenPicker}
              style={{ flex: 1, height: 50, fontSize: 14.5 }}
            >
              <Plus size={18} /> Упражнение
            </button>
            <button
              type="button"
              className="lg-btn"
              onClick={() => onOpenPresets('list')}
              style={{ height: 50, padding: '0 16px', fontSize: 14 }}
            >
              <Layers size={16} style={{ color: 'var(--pastel-lavender-deep)' }} />
              Пресеты
            </button>
          </div>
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
            <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 6 }}>
              <button
                type="button"
                className="lg-btn lg-btn-primary"
                style={{ flex: 1, height: 50, fontSize: 14.5 }}
                onClick={onOpenPicker}
              >
                <Plus size={18} /> Упражнения
              </button>
              <button
                type="button"
                className="lg-btn"
                style={{ height: 50, padding: '0 16px', fontSize: 14 }}
                onClick={() => onOpenPresets(presets.length === 0 ? 'create' : 'list')}
              >
                <Layers size={16} style={{ color: 'var(--pastel-lavender-deep)' }} />
                Пресеты
              </button>
            </div>
          </div>

          {presets.length > 0 && (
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
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Layers size={12} /> Мои пресеты:
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenPresets('list')}
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--pastel-sky-deep)',
                    }}
                  >
                    Настроить
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {presets.slice(0, 4).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyPreset(preset)}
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
                        <div style={{ fontSize: 13.5, fontWeight: 750, color: 'var(--ink-primary)' }}>
                          {preset.name}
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
                          {preset.exercises.length} упр.
                        </div>
                      </div>
                      <span
                        className="lg-badge"
                        style={{
                          background: 'var(--pastel-lavender)',
                          color: 'var(--pastel-lavender-deep)',
                          flexShrink: 0,
                        }}
                      >
                        <Play size={11} /> Начать
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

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

      {/* Sets Popup Drawer (Portal rendered above dock) */}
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

export const WorkoutView = React.memo(
  WorkoutViewInner,
  (prev, next) => !prev.isActive && !next.isActive
);
