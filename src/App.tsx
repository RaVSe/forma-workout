import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import {
  BarChart3,
  Calendar as CalendarIcon,
  CheckCircle2,
  Download,
  Dumbbell,
  UserRound,
} from 'lucide-react';
import type {
  AppData,
  ExerciseDefinition,
  UserProfile,
  WeightEntry,
  WorkoutExerciseEntry,
  WorkoutSession,
  WorkoutSet,
} from './types/workout';
import { BUILTIN_EXERCISES } from './data/exercises';
import { createDemoData } from './data/demoData';
import {
  EMPTY_APP_DATA,
  loadAppData,
  saveAppData,
  triggerFileDownload,
  uid,
} from './utils/storage';
import { getTodayKey } from './utils/date';
import {
  generateAIExportMarkdown,
  getExerciseHistory,
  getWeightAnalytics,
} from './utils/analytics';
import { runTopBackHandler } from './utils/backHandler';
import { WorkoutView } from './components/WorkoutView';
import { CalendarView } from './components/CalendarView';
import { ReportsView } from './components/ReportsView';
import { BodyProfileView } from './components/BodyProfileView';
import { ExercisePickerModal } from './components/ExercisePickerModal';
import { OnboardingModal } from './components/OnboardingModal';

type TabKey = 'workout' | 'calendar' | 'reports' | 'body';

interface ToastState {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const TAB_ORDER: TabKey[] = ['workout', 'calendar', 'reports', 'body'];

const TAB_TITLES: Record<TabKey, string> = {
  workout: 'Тренировка',
  calendar: 'Календарь',
  reports: 'Отчет',
  body: 'Тело',
};

function getStarterSets(
  ex: ExerciseDefinition,
  workouts: WorkoutSession[],
  activeDate: string
): WorkoutSet[] {
  const prior = workouts.filter((w) => w.date < activeDate);
  const hist = getExerciseHistory(ex.id, prior, activeDate);

  if (hist.lastSets.length > 0) {
    return hist.lastSets.map((s) => ({
      id: uid('set'),
      weight: s.weight,
      reps: s.reps,
      completed: false,
      isWarmup: s.isWarmup,
    }));
  }

  if (ex.isCardio) {
    return [{ id: uid('set'), weight: 0, reps: 20, completed: false }];
  }

  let defaultWeight = 20;
  let defaultReps = 12;
  if (ex.isBodyweight) {
    defaultWeight = 0;
    defaultReps = 12;
  } else if (ex.equipment === 'barbell') {
    defaultWeight = 40;
    defaultReps = 10;
  } else if (ex.equipment === 'dumbbell') {
    defaultWeight = 12;
    defaultReps = 12;
  } else if (ex.equipment === 'kettlebell') {
    defaultWeight = 16;
    defaultReps = 15;
  } else {
    defaultWeight = 30;
    defaultReps = 12;
  }

  return [0, 1, 2].map(() => ({
    id: uid('set'),
    weight: defaultWeight,
    reps: defaultReps,
    completed: false,
  }));
}

export const App: React.FC = () => {
  const [data, setData] = useState<AppData>(() => {
    const loaded = loadAppData();
    if (!loaded) return EMPTY_APP_DATA;
    if (loaded.profile.isDemoData && loaded.version < 3) {
      return createDemoData(getTodayKey());
    }
    return loaded;
  });
  const [activeTab, setActiveTab] = useState<TabKey>('workout');
  const [tabDirection, setTabDirection] = useState<'left' | 'right' | 'none'>('none');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [calendarDate, setCalendarDate] = useState<string>(() => getTodayKey());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const cardDraggingRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const tabHistoryRef = useRef<TabKey[]>([]);
  const activeTabRef = useRef<TabKey>(activeTab);
  activeTabRef.current = activeTab;
  const lastBackPressRef = useRef<number>(0);
  const latestDataRef = useRef<AppData>(data);
  latestDataRef.current = data;
  const saveTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (
      message: string,
      options?: { actionLabel?: string; onAction?: () => void; durationMs?: number }
    ) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = Date.now();
      setToast({
        id,
        message,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((curr) => (curr && curr.id === id ? null : curr));
        toastTimerRef.current = null;
      }, options?.durationMs ?? 2400);
    },
    []
  );

  const navigateTab = useCallback(
    (nextTab: TabKey, recordHistory = true) => {
      const curr = activeTabRef.current;
      if (nextTab === curr) return;
      if (recordHistory) {
        const hist = tabHistoryRef.current;
        if (hist[hist.length - 1] !== curr) {
          hist.push(curr);
          if (hist.length > 10) hist.shift();
        }
      }
      const prevIdx = TAB_ORDER.indexOf(curr);
      const nextIdx = TAB_ORDER.indexOf(nextTab);
      setTabDirection(nextIdx > prevIdx ? 'right' : 'left');
      setActiveTab(nextTab);
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore
        }
      }
    },
    []
  );

  // Debounced persistence (eliminates main-thread localStorage stutter on rapid taps)
  // with immediate flush whenever the app goes to background or closes.
  useEffect(() => {
    if (!data.profile.onboardingCompleted) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveAppData(latestDataRef.current);
      saveTimerRef.current = null;
    }, 240);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [data]);

  useEffect(() => {
    const flushNow = () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (latestDataRef.current.profile.onboardingCompleted) {
        saveAppData(latestDataRef.current);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('beforeunload', flushNow);

    let appStateHandle: { remove: () => Promise<void> } | null = null;
    if (Capacitor.isNativePlatform()) {
      CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) flushNow();
      })
        .then((handle) => {
          appStateHandle = handle;
        })
        .catch(() => {});
    }

    return () => {
      flushNow();
      window.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('beforeunload', flushNow);
      appStateHandle?.remove().catch(() => {});
    };
  }, []);

  // Android hardware / gesture Back button navigation
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let backHandle: { remove: () => Promise<void> } | null = null;
    CapacitorApp.addListener('backButton', () => {
      // 1. Close topmost open BottomSheet or inline form first
      if (runTopBackHandler()) {
        return;
      }

      // 2. Step back through tab history
      const hist = tabHistoryRef.current;
      while (hist.length > 0) {
        const prevTab = hist.pop()!;
        if (prevTab !== activeTabRef.current) {
          navigateTab(prevTab, false);
          return;
        }
      }

      // 3. Return to main Workout tab before ever considering exit
      if (activeTabRef.current !== 'workout') {
        navigateTab('workout', false);
        return;
      }

      // 4. Double-press Back on main screen to minimize cleanly
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        lastBackPressRef.current = 0;
        CapacitorApp.minimizeApp().catch(() => {});
      } else {
        lastBackPressRef.current = now;
        showToast('Нажмите еще раз для выхода', { durationMs: 1900 });
      }
    })
      .then((handle) => {
        backHandle = handle;
      })
      .catch(() => {});

    return () => {
      backHandle?.remove().catch(() => {});
    };
  }, [navigateTab, showToast]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (pickerOpen || cardDraggingRef.current || e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, .chip-scroll, .sheet-overlay')) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || cardDraggingRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 62 || Math.abs(dx) < Math.abs(dy) * 1.55) return;

    const currentIdx = TAB_ORDER.indexOf(activeTab);
    if (dx < 0 && currentIdx < TAB_ORDER.length - 1) {
      navigateTab(TAB_ORDER[currentIdx + 1]);
    } else if (dx > 0 && currentIdx > 0) {
      navigateTab(TAB_ORDER[currentIdx - 1]);
    }
  };

  const allExercises = useMemo<ExerciseDefinition[]>(
    () => [...data.customExercises, ...BUILTIN_EXERCISES],
    [data.customExercises]
  );

  const exerciseMap = useMemo(
    () => new Map(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  const weightAnalytics = useMemo(
    () => getWeightAnalytics(data.weightLogs, data.profile.heightCm),
    [data.weightLogs, data.profile.heightCm]
  );

  const activeSession = useMemo(
    () => data.workouts.find((w) => w.date === selectedDate) ?? null,
    [data.workouts, selectedDate]
  );

  const handleCompletePersonal = ({
    name,
    heightCm,
    weightKg,
  }: {
    name: string;
    heightCm: number;
    weightKg: number | null;
  }) => {
    const todayKey = getTodayKey();
    const initialWeightLogs: WeightEntry[] =
      weightKg !== null
        ? [{ id: uid('weight'), date: todayKey, weightKg, note: 'Начальный вес' }]
        : [];

    const fresh: AppData = {
      version: 3,
      profile: {
        name,
        heightCm,
        goalWeightKg: null,
        onboardingCompleted: true,
        isDemoData: false,
      },
      workouts: [],
      weightLogs: initialWeightLogs,
      customExercises: [],
    };
    setData(fresh);
    saveAppData(fresh);
    showToast('Дневник готов');
  };

  const handleStartDemo = useCallback(() => {
    const demo = createDemoData(getTodayKey());
    setData(demo);
    saveAppData(demo);
    setSelectedDate(getTodayKey());
    setCalendarDate(getTodayKey());
    tabHistoryRef.current = [];
    setActiveTab('workout');
    showToast('Загружен пример на 6 недель');
  }, [showToast]);

  const handleResetToFresh = useCallback(() => {
    const fresh: AppData = {
      ...EMPTY_APP_DATA,
      profile: {
        name: '',
        heightCm: null,
        goalWeightKg: null,
        onboardingCompleted: false,
        isDemoData: false,
      },
    };
    setData(fresh);
    window.localStorage.removeItem('forma_workout_app_v1');
    setSelectedDate(getTodayKey());
    setCalendarDate(getTodayKey());
    tabHistoryRef.current = [];
    setActiveTab('workout');
  }, []);

  const mutateSession = useCallback(
    (dateKey: string, updater: (session: WorkoutSession) => WorkoutSession | null) => {
      setData((prev) => {
        const nowIso = new Date().toISOString();
        const existing = prev.workouts.find((w) => w.date === dateKey);
        const baseSession: WorkoutSession = existing ?? {
          id: uid('workout'),
          date: dateKey,
          exercises: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        const nextSession = updater(baseSession);
        const filtered = prev.workouts.filter((w) => w.date !== dateKey);
        if (!nextSession || nextSession.exercises.length === 0) {
          return { ...prev, workouts: filtered };
        }
        return {
          ...prev,
          workouts: [...filtered, { ...nextSession, updatedAt: nowIso }],
        };
      });
    },
    []
  );

  const handleAddExercises = useCallback(
    (exerciseIds: string[]) => {
      mutateSession(selectedDate, (session) => {
        const newEntries: WorkoutExerciseEntry[] = exerciseIds
          .map((exId) => {
            const def = exerciseMap.get(exId);
            if (!def) return null;
            return {
              id: uid('entry'),
              exerciseId: exId,
              sets: getStarterSets(def, latestDataRef.current.workouts, selectedDate),
            };
          })
          .filter((x): x is WorkoutExerciseEntry => x !== null);

        return {
          ...session,
          exercises: [...session.exercises, ...newEntries],
        };
      });
      showToast(
        exerciseIds.length === 1
          ? 'Упражнение добавлено'
          : `Добавлено упражнений: ${exerciseIds.length}`
      );
    },
    [mutateSession, selectedDate, exerciseMap, showToast]
  );

  const handleCreateCustomExercise = useCallback(
    (exercise: ExerciseDefinition) => {
      setData((prev) => ({
        ...prev,
        customExercises: [exercise, ...prev.customExercises],
      }));
      showToast(`Добавлено в базу: ${exercise.name}`);
    },
    [showToast]
  );

  const handleUpdateWorkoutTitle = useCallback(
    (dateKey: string, title: string) => {
      mutateSession(dateKey, (session) => ({ ...session, title }));
    },
    [mutateSession]
  );

  const handleUpdateExerciseSets = useCallback(
    (dateKey: string, entryId: string, sets: WorkoutSet[]) => {
      mutateSession(dateKey, (session) => ({
        ...session,
        exercises: session.exercises.map((e) =>
          e.id === entryId ? { ...e, sets } : e
        ),
      }));
    },
    [mutateSession]
  );

  const handleUpdateExerciseNote = useCallback(
    (dateKey: string, entryId: string, note: string) => {
      mutateSession(dateKey, (session) => ({
        ...session,
        exercises: session.exercises.map((e) =>
          e.id === entryId ? { ...e, note: note || undefined } : e
        ),
      }));
    },
    [mutateSession]
  );

  const handleRemoveExercise = useCallback(
    (dateKey: string, entryId: string) => {
      const currSession = latestDataRef.current.workouts.find((w) => w.date === dateKey);
      const removedIndex = currSession
        ? currSession.exercises.findIndex((e) => e.id === entryId)
        : -1;
      const removedEntry =
        currSession && removedIndex >= 0 ? currSession.exercises[removedIndex] : null;
      const savedTitle = currSession?.title;

      mutateSession(dateKey, (session) => ({
        ...session,
        exercises: session.exercises.filter((e) => e.id !== entryId),
      }));

      if (removedEntry) {
        showToast('Упражнение удалено', {
          actionLabel: 'Отменить',
          durationMs: 4000,
          onAction: () => {
            mutateSession(dateKey, (session) => {
              if (session.exercises.some((e) => e.id === removedEntry.id)) {
                return session;
              }
              const next = [...session.exercises];
              const insertAt = Math.min(Math.max(0, removedIndex), next.length);
              next.splice(insertAt, 0, removedEntry);
              return {
                ...session,
                title: session.title ?? savedTitle,
                exercises: next,
              };
            });
            setToast(null);
          },
        });
      }
    },
    [mutateSession, showToast]
  );

  const handleReorderExercises = useCallback(
    (dateKey: string, fromIdx: number, toIdx: number) => {
      if (fromIdx === toIdx) return;
      mutateSession(dateKey, (session) => {
        if (
          fromIdx < 0 ||
          toIdx < 0 ||
          fromIdx >= session.exercises.length ||
          toIdx >= session.exercises.length
        ) {
          return session;
        }
        const next = [...session.exercises];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return { ...session, exercises: next };
      });
    },
    [mutateSession]
  );

  const handleCloneWorkoutToDate = useCallback(
    (source: WorkoutSession, targetDate: string) => {
      mutateSession(targetDate, (session) => {
        const clonedEntries: WorkoutExerciseEntry[] = source.exercises.map((entry) => ({
          id: uid('entry'),
          exerciseId: entry.exerciseId,
          note: entry.note,
          sets: entry.sets.map((s) => ({
            id: uid('set'),
            weight: s.weight,
            reps: s.reps,
            completed: false,
            isWarmup: s.isWarmup,
          })),
        }));
        return {
          ...session,
          title: session.title || source.title,
          exercises: [...session.exercises, ...clonedEntries],
        };
      });
      setSelectedDate(targetDate);
      navigateTab('workout');
      showToast('Тренировка скопирована');
    },
    [mutateSession, navigateTab, showToast]
  );

  const handleUpdateProfile = useCallback((patch: Partial<UserProfile>) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const handleAddWeightLog = useCallback((entry: WeightEntry) => {
    setData((prev) => ({
      ...prev,
      weightLogs: [...prev.weightLogs, entry],
    }));
  }, []);

  const handleUpdateWeightLog = useCallback((entry: WeightEntry) => {
    setData((prev) => ({
      ...prev,
      weightLogs: prev.weightLogs.map((w) => (w.id === entry.id ? entry : w)),
    }));
  }, []);

  const handleDeleteWeightLog = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        weightLogs: prev.weightLogs.filter((w) => w.id !== id),
      }));
      showToast('Замер удален');
    },
    [showToast]
  );

  const handleImportBackup = useCallback((imported: AppData) => {
    setData(imported);
    saveAppData(imported);
  }, []);

  const handleQuickExportAI = useCallback(async () => {
    try {
      const todayKey = getTodayKey();
      const md = generateAIExportMarkdown(latestDataRef.current, allExercises, todayKey);
      const mode = await triggerFileDownload(
        md,
        `forma-ai-report-${todayKey}.md`,
        'text/markdown;charset=utf-8',
        'Отчет тренировок Forma для ИИ'
      );
      showToast(mode === 'shared' ? 'Файл готов к отправке' : 'Файл для ИИ скачан (.md)');
    } catch {
      showToast('Не удалось выгрузить файл');
    }
  }, [allExercises, showToast]);

  const handleOpenPicker = useCallback(() => setPickerOpen(true), []);
  const handleClosePicker = useCallback(() => setPickerOpen(false), []);
  const handleGoToBodyTab = useCallback(() => navigateTab('body'), [navigateTab]);
  const handleOpenDateInWorkout = useCallback(
    (dateKey: string) => {
      setSelectedDate(dateKey);
      navigateTab('workout');
    },
    [navigateTab]
  );
  const handleCloneWorkoutToToday = useCallback(
    (session: WorkoutSession) => handleCloneWorkoutToDate(session, getTodayKey()),
    [handleCloneWorkoutToDate]
  );
  const handleCardDragActiveChange = useCallback((dragging: boolean) => {
    cardDraggingRef.current = dragging;
  }, []);

  if (!data.profile.onboardingCompleted) {
    return (
      <>
        <div className="app-backdrop" aria-hidden="true" />
        <OnboardingModal
          onCompletePersonal={handleCompletePersonal}
          onStartDemo={handleStartDemo}
        />
      </>
    );
  }

  const paneClass = (tab: TabKey) => {
    if (activeTab !== tab) return 'tab-pane';
    if (tabDirection === 'right') return 'tab-pane active dir-right';
    if (tabDirection === 'left') return 'tab-pane active dir-left';
    return 'tab-pane active';
  };

  return (
    <>
      <div className="app-backdrop" aria-hidden="true" />

      {toast && (
        <div className="lg-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} style={{ color: 'var(--pastel-mint-deep)', flexShrink: 0 }} />
          <span>{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="lg-toast-undo"
              onClick={toast.onAction}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}

      <div className="app-shell">
        <header className="top-header">
          <div className="brand-mark">
            <div className="brand-dot" aria-hidden="true">
              <Dumbbell size={17} strokeWidth={2.2} color="#2f4d78" />
            </div>
            <h1 className="page-title">{TAB_TITLES[activeTab]}</h1>
          </div>

          <button
            type="button"
            className="lg-btn lg-btn-xs"
            onClick={handleQuickExportAI}
            title="Скачать все тренировки в формате для ИИ"
          >
            <Download size={13} style={{ color: 'var(--pastel-sky-deep)' }} />
            <span>В ИИ</span>
          </button>
        </header>

        <main
          style={{ flex: 1 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={paneClass('workout')}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) setTabDirection('none');
            }}
          >
            <WorkoutView
              isActive={activeTab === 'workout'}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              workouts={data.workouts}
              allExercises={allExercises}
              onOpenPicker={handleOpenPicker}
              onUpdateWorkoutTitle={handleUpdateWorkoutTitle}
              onUpdateExerciseSets={handleUpdateExerciseSets}
              onUpdateExerciseNote={handleUpdateExerciseNote}
              onRemoveExercise={handleRemoveExercise}
              onReorderExercises={handleReorderExercises}
              onCloneWorkoutToDate={handleCloneWorkoutToDate}
              daysSinceLastWeighIn={weightAnalytics.daysSinceLastLog}
              onGoToBodyTab={handleGoToBodyTab}
              onCardDragActiveChange={handleCardDragActiveChange}
            />
          </div>

          <div
            className={paneClass('calendar')}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) setTabDirection('none');
            }}
          >
            <CalendarView
              isActive={activeTab === 'calendar'}
              workouts={data.workouts}
              allExercises={allExercises}
              selectedDate={calendarDate}
              onSelectDate={setCalendarDate}
              onOpenDateInWorkout={handleOpenDateInWorkout}
              onCloneWorkoutToToday={handleCloneWorkoutToToday}
            />
          </div>

          <div
            className={paneClass('reports')}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) setTabDirection('none');
            }}
          >
            <ReportsView
              isActive={activeTab === 'reports'}
              data={data}
              allExercises={allExercises}
              onNotify={showToast}
            />
          </div>

          <div
            className={paneClass('body')}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) setTabDirection('none');
            }}
          >
            <BodyProfileView
              isActive={activeTab === 'body'}
              data={data}
              onUpdateProfile={handleUpdateProfile}
              onAddWeightLog={handleAddWeightLog}
              onUpdateWeightLog={handleUpdateWeightLog}
              onDeleteWeightLog={handleDeleteWeightLog}
              onImportBackup={handleImportBackup}
              onResetToFresh={handleResetToFresh}
              onLoadDemo={handleStartDemo}
              onNotify={showToast}
            />
          </div>
        </main>
      </div>

      <nav className="lg-dock-wrap" aria-label="Основная навигация">
        <div className="lg-dock">
          <div
            className="lg-dock-indicator"
            style={{
              transform: `translate3d(${TAB_ORDER.indexOf(activeTab) * 100}%, 0, 0)`,
            }}
            aria-hidden="true"
          />

          <button
            type="button"
            className={`lg-dock-item ${activeTab === 'workout' ? 'active' : ''}`}
            onClick={() => navigateTab('workout')}
          >
            <Dumbbell size={20} strokeWidth={activeTab === 'workout' ? 2.3 : 1.9} />
            <span>Тренировка</span>
          </button>

          <button
            type="button"
            className={`lg-dock-item ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => navigateTab('calendar')}
          >
            <CalendarIcon size={20} strokeWidth={activeTab === 'calendar' ? 2.3 : 1.9} />
            <span>Календарь</span>
          </button>

          <button
            type="button"
            className={`lg-dock-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => navigateTab('reports')}
          >
            <BarChart3 size={20} strokeWidth={activeTab === 'reports' ? 2.3 : 1.9} />
            <span>Отчет</span>
          </button>

          <button
            type="button"
            className={`lg-dock-item ${activeTab === 'body' ? 'active' : ''}`}
            onClick={() => navigateTab('body')}
          >
            <UserRound size={20} strokeWidth={activeTab === 'body' ? 2.3 : 1.9} />
            <span>Тело</span>
          </button>
        </div>
      </nav>

      <ExercisePickerModal
        isOpen={pickerOpen}
        onClose={handleClosePicker}
        allExercises={allExercises}
        workouts={data.workouts}
        activeDate={selectedDate}
        alreadyAddedIds={activeSession?.exercises.map((e) => e.exerciseId) ?? []}
        onAddExercises={handleAddExercises}
        onCreateCustomExercise={handleCreateCustomExercise}
      />
    </>
  );
};

export default App;
