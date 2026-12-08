import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Dumbbell,
  ExternalLink,
  Layers,
  Play,
  Plus,
  X,
} from 'lucide-react';
import type {
  ExerciseDefinition,
  WorkoutPreset,
  WorkoutSession,
} from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { BottomSheet } from './BottomSheet';
import { ExerciseIllustration } from './ExerciseIllustration';
import {
  addDays,
  buildMonthGrid,
  CALENDAR_WEEKDAYS,
  formatMonthTitle,
  formatRussianDate,
  getTodayKey,
  getWeekdayShort,
  parseDateKey,
} from '../utils/date';
import { formatWeight, getSessionVolume } from '../utils/analytics';

interface CalendarViewProps {
  isActive: boolean;
  workouts: WorkoutSession[];
  allExercises: ExerciseDefinition[];
  presets: WorkoutPreset[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onOpenDateInWorkout: (dateKey: string) => void;
  onOpenExerciseInWorkout: (dateKey: string, entryId: string) => void;
  onCloneWorkoutToToday: (session: WorkoutSession) => void;
  onApplyPresetToDate: (preset: WorkoutPreset, dateKey: string) => void;
}

function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const dt = new Date(year, month + delta, 1, 12, 0, 0);
  return { year: dt.getFullYear(), month: dt.getMonth() };
}

const CalendarViewInner: React.FC<CalendarViewProps> = ({
  workouts,
  allExercises,
  presets,
  selectedDate,
  onSelectDate,
  onOpenDateInWorkout,
  onOpenExerciseInWorkout,
  onCloneWorkoutToToday,
  onApplyPresetToDate,
}) => {
  const todayKey = getTodayKey();
  const initialDate = parseDateKey(selectedDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [daySheetOpen, setDaySheetOpen] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const animatingRef = useRef(false);
  const suppressTapRef = useRef(false);
  const activeCleanupRef = useRef<(() => void) | null>(null);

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

  const prevMonthInfo = useMemo(() => addMonths(viewYear, viewMonth, -1), [viewYear, viewMonth]);
  const nextMonthInfo = useMemo(() => addMonths(viewYear, viewMonth, 1), [viewYear, viewMonth]);

  const prevCells = useMemo(
    () => buildMonthGrid(prevMonthInfo.year, prevMonthInfo.month),
    [prevMonthInfo.year, prevMonthInfo.month]
  );
  const currCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );
  const nextCells = useMemo(
    () => buildMonthGrid(nextMonthInfo.year, nextMonthInfo.month),
    [nextMonthInfo.year, nextMonthInfo.month]
  );

  const workoutsInMonth = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return workouts.filter((w) => w.date.startsWith(prefix) && w.exercises.length > 0).length;
  }, [workouts, viewYear, viewMonth]);

  const selectedSession = workoutByDate.get(selectedDate) ?? null;

  useEffect(() => {
    return () => {
      activeCleanupRef.current?.();
      activeCleanupRef.current = null;
    };
  }, []);

  const resetTrackPosition = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = 'none';
    track.style.transform = 'translate3d(0, -33.333333%, 0)';
    // Force style commit before next animation
    void track.offsetHeight;
    track.style.transition = '';
  }, []);

  const commitMonthDelta = useCallback(
    (delta: -1 | 1) => {
      const next = addMonths(viewYear, viewMonth, delta);
      setViewYear(next.year);
      setViewMonth(next.month);
      resetTrackPosition();
      animatingRef.current = false;
    },
    [viewYear, viewMonth, resetTrackPosition]
  );

  const shiftMonthAnimated = useCallback(
    (delta: -1 | 1) => {
      if (animatingRef.current) return;
      const track = trackRef.current;
      if (!track) {
        const next = addMonths(viewYear, viewMonth, delta);
        setViewYear(next.year);
        setViewMonth(next.month);
        return;
      }
      animatingRef.current = true;
      const targetPct = delta > 0 ? '-66.666667%' : '0%';
      track.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
      track.style.transform = `translate3d(0, ${targetPct}, 0)`;
      window.setTimeout(() => {
        commitMonthDelta(delta);
      }, 245);
    },
    [viewYear, viewMonth, commitMonthDelta]
  );

  const goToToday = useCallback(() => {
    const now = parseDateKey(todayKey);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(todayKey);
    resetTrackPosition();
  }, [todayKey, onSelectDate, resetTrackPosition]);

  // 1:1 Apple Calendar vertical swipe between months (zero conflict with horizontal tab pager)
  const handleViewportTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (animatingRef.current || e.touches.length !== 1) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const startX = e.touches[0].clientX;
    const startY = e.touches[0].clientY;
    const vh = viewport.clientHeight || 420;
    let mode: 'undecided' | 'vertical' | 'horizontal' = 'undecided';
    let lastY = startY;
    let lastTime = performance.now();
    let velocityY = 0;
    let currentDy = 0;

    const cleanup = () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      if (activeCleanupRef.current === cleanup) {
        activeCleanupRef.current = null;
      }
    };

    const onTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length !== 1) return;
      const mx = ev.touches[0].clientX;
      const my = ev.touches[0].clientY;
      const dx = mx - startX;
      const dy = my - startY;

      if (mode === 'undecided') {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.15) {
          mode = 'vertical';
          suppressTapRef.current = true;
        } else {
          mode = 'horizontal';
          cleanup();
          return;
        }
      }

      if (mode === 'vertical') {
        if (ev.cancelable) ev.preventDefault();
        const now = performance.now();
        const dt = Math.max(1, now - lastTime);
        velocityY = (my - lastY) / dt;
        lastY = my;
        lastTime = now;
        currentDy = dy;
        track.style.transition = 'none';
        track.style.transform = `translate3d(0, ${-vh + dy}px, 0)`;
      }
    };

    const onTouchEnd = () => {
      cleanup();
      if (mode !== 'vertical') return;

      window.setTimeout(() => {
        suppressTapRef.current = false;
      }, 90);

      const threshold = vh * 0.16;
      if (currentDy < -threshold || (currentDy < -24 && velocityY < -0.35)) {
        animatingRef.current = true;
        track.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
        track.style.transform = 'translate3d(0, -66.666667%, 0)';
        window.setTimeout(() => commitMonthDelta(1), 225);
      } else if (currentDy > threshold || (currentDy > 24 && velocityY > 0.35)) {
        animatingRef.current = true;
        track.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
        track.style.transform = 'translate3d(0, 0%, 0)';
        window.setTimeout(() => commitMonthDelta(-1), 225);
      } else {
        track.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
        track.style.transform = 'translate3d(0, -33.333333%, 0)';
      }
    };

    activeCleanupRef.current?.();
    activeCleanupRef.current = cleanup;
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
  };

  const getMuscleTags = useCallback(
    (session: WorkoutSession): { label: string; bg: string; color: string }[] => {
      const tags: { label: string; bg: string; color: string }[] = [];
      const seen = new Set<string>();
      for (const entry of session.exercises) {
        const ex = exerciseMap.get(entry.exerciseId);
        if (ex && !seen.has(ex.muscleGroup)) {
          seen.add(ex.muscleGroup);
          const meta = MUSCLE_META_MAP[ex.muscleGroup];
          tags.push({
            label: meta.shortLabel,
            bg: meta.pastelBg,
            color: meta.accentColor,
          });
          if (tags.length >= 2) break;
        }
      }
      return tags;
    },
    [exerciseMap]
  );

  const handleDayTap = (dateKey: string) => {
    if (suppressTapRef.current) return;
    onSelectDate(dateKey);
    const dt = parseDateKey(dateKey);
    if (dt.getFullYear() !== viewYear || dt.getMonth() !== viewMonth) {
      setViewYear(dt.getFullYear());
      setViewMonth(dt.getMonth());
    }
    setDaySheetOpen(true);
  };

  const stepSelectedDay = (delta: -1 | 1) => {
    const nextDate = addDays(selectedDate, delta);
    onSelectDate(nextDate);
    const dt = parseDateKey(nextDate);
    if (dt.getFullYear() !== viewYear || dt.getMonth() !== viewMonth) {
      setViewYear(dt.getFullYear());
      setViewMonth(dt.getMonth());
    }
  };

  const renderMonthPage = (
    cells: ReturnType<typeof buildMonthGrid>,
    pageKey: string
  ) => {
    const rowCount = Math.ceil(cells.length / 7);
    return (
      <div
        key={pageKey}
        className="cal-ios-month-page"
        style={{ gridTemplateRows: `repeat(${rowCount}, minmax(0, 1fr))` }}
      >
        {cells.map((cell, idx) => {
          const session = workoutByDate.get(cell.dateKey);
          const isSelected = cell.dateKey === selectedDate;
          const isToday = cell.dateKey === todayKey;
          const colIdx = idx % 7;
          const isWeekend = colIdx >= 5;
          const tags = session ? getMuscleTags(session) : [];

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => handleDayTap(cell.dateKey)}
              className={[
                'cal-ios-day',
                !cell.isCurrentMonth ? 'outside' : '',
                isWeekend ? 'weekend' : '',
                session ? 'has-workout' : '',
                isToday ? 'today' : '',
                isSelected ? 'selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="cal-ios-num">{cell.dayNumber}</span>

              {session && (
                <div className="cal-ios-events">
                  {tags.map((tag) => (
                    <span
                      key={tag.label}
                      className="cal-ios-pill"
                      style={{ background: tag.bg, color: tag.color }}
                    >
                      {tag.label}
                    </span>
                  ))}
                  {session.exercises.length > 0 && (
                    <span
                      className="cal-ios-pill tabular"
                      style={{
                        background: 'rgba(255, 255, 255, 0.85)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {session.exercises.length} упр.
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const daySheetHeader = (
    <div className="sheet-header" style={{ alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
        <button
          type="button"
          className="lg-btn lg-btn-icon-sm"
          onClick={() => stepSelectedDay(-1)}
          aria-label="Предыдущий день"
        >
          <ChevronLeft size={16} />
        </button>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <h2
              style={{
                margin: 0,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {formatRussianDate(selectedDate, true)}
            </h2>
            <span
              className="lg-badge"
              style={{
                background: 'var(--pastel-sky)',
                color: 'var(--pastel-sky-deep)',
                fontSize: 10.5,
                padding: '2px 7px',
              }}
            >
              {getWeekdayShort(selectedDate)}
            </span>
          </div>
          {selectedSession && (
            <div className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
              {selectedSession.title || 'Тренировка'} · {selectedSession.exercises.length} упр.
              {getSessionVolume(selectedSession) > 0
                ? ` · ${getSessionVolume(selectedSession).toLocaleString('ru-RU')} кг`
                : ''}
            </div>
          )}
        </div>

        <button
          type="button"
          className="lg-btn lg-btn-icon-sm"
          onClick={() => stepSelectedDay(1)}
          aria-label="Следующий день"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <button
        type="button"
        className="lg-btn lg-btn-icon"
        onClick={() => setDaySheetOpen(false)}
        aria-label="Закрыть"
      >
        <X size={18} />
      </button>
    </div>
  );

  const daySheetFooter = (
    <div
      style={{
        padding: '12px 16px calc(var(--safe-bottom) + 14px)',
        borderTop: '1px solid rgba(203, 213, 225, 0.45)',
        background: '#ffffff',
        flexShrink: 0,
        display: 'flex',
        gap: 8,
      }}
    >
      {selectedSession ? (
        <>
          {selectedDate !== todayKey && (
            <button
              type="button"
              className="lg-btn lg-btn-mint"
              style={{ padding: '0 14px', fontSize: 13.5 }}
              onClick={() => {
                setDaySheetOpen(false);
                onCloneWorkoutToToday(selectedSession);
              }}
            >
              <Copy size={14} /> Сегодня
            </button>
          )}
          <button
            type="button"
            className="lg-btn lg-btn-primary"
            style={{ flex: 1 }}
            onClick={() => {
              setDaySheetOpen(false);
              onOpenDateInWorkout(selectedDate);
            }}
          >
            <ExternalLink size={16} /> Перейти к упражнениям
          </button>
        </>
      ) : (
        <button
          type="button"
          className="lg-btn lg-btn-primary lg-btn-block"
          onClick={() => {
            setDaySheetOpen(false);
            onOpenDateInWorkout(selectedDate);
          }}
        >
          <Plus size={17} /> Записать тренировку
        </button>
      )}
    </div>
  );

  return (
    <div className="cal-fullscreen">
      <div className="cal-ios-card">
        {/* Apple-style Month Header Bar */}
        <div className="cal-ios-bar">
          <div style={{ minWidth: 0 }}>
            <h2 className="cal-ios-month-title">{formatMonthTitle(viewYear, viewMonth)}</h2>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600, marginTop: 2 }}>
              {workoutsInMonth === 0 ? 'Нет тренировок' : `Тренировок: ${workoutsInMonth}`}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <button type="button" className="lg-btn lg-btn-xs" onClick={goToToday}>
              Сегодня
            </button>
            <button
              type="button"
              className="lg-btn lg-btn-icon-sm"
              onClick={() => shiftMonthAnimated(-1)}
              aria-label="Предыдущий месяц"
            >
              <ChevronUp size={16} />
            </button>
            <button
              type="button"
              className="lg-btn lg-btn-icon-sm"
              onClick={() => shiftMonthAnimated(1)}
              aria-label="Следующий месяц"
            >
              <ChevronDown size={16} />
            </button>
          </div>
        </div>

        {/* Fixed Weekday Labels */}
        <div className="cal-ios-weekdays">
          {CALENDAR_WEEKDAYS.map((wd, idx) => (
            <div key={wd} className={idx >= 5 ? 'weekend' : undefined}>
              {wd}
            </div>
          ))}
        </div>

        {/* Full-Height Vertical Swipeable 3-Month Viewport */}
        <div
          ref={viewportRef}
          className="cal-ios-viewport"
          onTouchStart={handleViewportTouchStart}
        >
          <div ref={trackRef} className="cal-ios-track">
            {renderMonthPage(prevCells, `prev_${prevMonthInfo.year}_${prevMonthInfo.month}`)}
            {renderMonthPage(currCells, `curr_${viewYear}_${viewMonth}`)}
            {renderMonthPage(nextCells, `next_${nextMonthInfo.year}_${nextMonthInfo.month}`)}
          </div>
        </div>
      </div>

      {/* Apple-Style Day Detail Bottom Sheet */}
      <BottomSheet
        isOpen={daySheetOpen}
        onClose={() => setDaySheetOpen(false)}
        ariaLabel={`Тренировка: ${formatRussianDate(selectedDate, true)}`}
        zIndex={104}
        header={daySheetHeader}
        footer={daySheetFooter}
      >
        {selectedSession ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, paddingBottom: 8 }}>
            {selectedSession.exercises.map((entry) => {
              const ex = exerciseMap.get(entry.exerciseId);
              if (!ex) return null;
              const meta = MUSCLE_META_MAP[ex.muscleGroup];

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setDaySheetOpen(false);
                    onOpenExerciseInWorkout(selectedDate, entry.id);
                  }}
                  className="lg-card-subtle"
                  style={{
                    width: '100%',
                    textAlign: 'left',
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
                      <strong style={{ fontSize: 14, color: 'var(--ink-primary)', lineHeight: 1.25 }}>
                        {ex.name}
                      </strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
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
                        <ChevronRight size={15} style={{ color: 'var(--ink-subtle)' }} />
                      </div>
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
                              : s.completed
                                ? 'var(--pastel-mint)'
                                : 'rgba(255,255,255,0.9)',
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
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 8 }}>
            <div className="empty-state" style={{ padding: '18px 10px' }}>
              <div className="empty-icon-circle">
                <Dumbbell size={24} strokeWidth={1.9} />
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>
                В этот день тренировок нет
              </div>
            </div>

            {presets.length > 0 && (
              <div>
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
                  <Layers size={13} /> Начать по пресету:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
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
                      onClick={() => {
                        setDaySheetOpen(false);
                        onApplyPresetToDate(preset, selectedDate);
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 750, color: 'var(--ink-primary)' }}>
                          {preset.name}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                          {preset.exercises.length} упр.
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
                        <Play size={11} /> Начать
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
};

export const CalendarView = React.memo(
  CalendarViewInner,
  (prev, next) => !prev.isActive && !next.isActive
);
