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
  WorkoutPreset,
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
import { PresetsSheet } from './components/PresetsSheet';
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
  activeDate: string,
  desiredCount?: number
): WorkoutSet[] {
  const prior = workouts.filter((w) => w.date < activeDate);
  const hist = getExerciseHistory(ex.id, prior, activeDate);

  if (hist.lastSets.length > 0) {
    const base: WorkoutSet[] = hist.lastSets.map((s) => ({
      id: uid('set'),
      weight: s.weight,
      reps: s.reps,
      completed: false,
      isWarmup: s.isWarmup,
    }));
    if (!desiredCount || desiredCount === base.length) return base;
    if (desiredCount < base.length) return base.slice(0, desiredCount);
    const last = base[base.length - 1];
    while (base.length < desiredCount) {
      base.push({
        id: uid('set'),
        weight: last.weight,
        reps: last.reps,
        completed: false,
      });
    }
    return base;
  }

  if (ex.isCardio) {
    const count = desiredCount ?? 1;
    return Array.from({ length: count }, () => ({
      id: uid('set'),
      weight: 0,
      reps: 20,
      completed: false,
    }));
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

  const count = desiredCount ?? 3;
  return Array.from({ length: count }, () => ({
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
  const [peekTab, setPeekTab] = useState<TabKey | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [calendarDate, setCalendarDate] = useState<string>(() => getTodayKey());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [presetsInitialMode, setPresetsInitialMode] = useState<'list' | 'create'>('list');
  const [pendingOpenEntryId, setPendingOpenEntryId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const pagerViewportRef = useRef<HTMLElement | null>(null);
  const pagerTrackRef = useRef<HTMLDivElement | null>(null);
  const dockIndicatorRef = useRef<HTMLDivElement | null>(null);
  const pagerCleanupRef = useRef<(() => void) | null>(null);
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

  const animatePagerToIndex = useCallback((idx: number) => {
    const track = pagerTrackRef.current;
    const ind = dockIndicatorRef.current;
    if (track) {
      track.style.transition = 'transform 0.26s cubic-bezier(0.22, 1, 0.36, 1)';
      track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;
    }
    if (ind) {
      ind.style.transition = 'transform 0.26s cubic-bezier(0.22, 1, 0.36, 1)';
      ind.style.transform = `translate3d(${idx * 100}%, 0, 0)`;
    }
  }, []);

  const navigateTab = useCallback(
    (nextTab: TabKey, recordHistory = true) => {
      const curr = activeTabRef.current;
      const nextIdx = TAB_ORDER.indexOf(nextTab);
      animatePagerToIndex(nextIdx);
      if (nextTab === curr) return;
      if (recordHistory) {
        const hist = tabHistoryRef.current;
        if (hist[hist.length - 1] !== curr) {
          hist.push(curr);
          if (hist.length > 10) hist.shift();
        }
      }
      setActiveTab(nextTab);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore
        }
      }
    },
    [animatePagerToIndex]
  );

  // Sync pager track position whenever onboarding finishes or activeTab changes
  useEffect(() => {
    if (!data.profile.onboardingCompleted) return;
    const idx = TAB_ORDER.indexOf(activeTab);
    animatePagerToIndex(idx);
  }, [activeTab, data.profile.onboardingCompleted, animatePagerToIndex]);

  // Clean up any in-flight swipe listeners on unmount
  useEffect(() => {
    return () => {
      pagerCleanupRef.current?.();
      pagerCleanupRef.current = null;
    };
  }, []);

  // 1:1 Interactive 90Hz finger-following horizontal swipe between tabs
  const handlePagerTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (pickerOpen || presetsOpen || cardDraggingRef.current || e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, .chip-scroll, .sheet-overlay')) {
      return;
    }

    const viewport = pagerViewportRef.current;
    const track = pagerTrackRef.current;
    const ind = dockIndicatorRef.current;
    if (!viewport || !track) return;

    const startX = e.touches[0].clientX;
    const startY = e.touches[0].clientY;
    const startIdx = TAB_ORDER.indexOf(activeTabRef.current);
    const width = viewport.clientWidth || window.innerWidth || 390;

    let mode: 'undecided' | 'horizontal' | 'vertical' = 'undecided';
    let lastX = startX;
    let lastTime = performance.now();
    let velocityX = 0;
    let currentDx = 0;
    let peekSet: TabKey | null = null;

    const cleanup = () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      if (pagerCleanupRef.current === cleanup) {
        pagerCleanupRef.current = null;
      }
    };

    const onTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length !== 1 || cardDraggingRef.current) {
        cleanup();
        return;
      }
      const mx = ev.touches[0].clientX;
      const my = ev.touches[0].clientY;
      const dx = mx - startX;
      const dy = my - startY;

      if (mode === 'undecided') {
        if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.25) {
          mode = 'horizontal';
          track.style.willChange = 'transform';
        } else {
          mode = 'vertical';
          cleanup();
          return;
        }
      }

      if (mode === 'horizontal') {
        if (ev.cancelable) ev.preventDefault();
        const now = performance.now();
        const dt = Math.max(1, now - lastTime);
        velocityX = (mx - lastX) / dt;
        lastX = mx;
        lastTime = now;
        currentDx = dx;

        // Pre-render the neighbor tab once as it slides into view
        const neighborIdx = dx < 0 ? startIdx + 1 : startIdx - 1;
        if (neighborIdx >= 0 && neighborIdx < TAB_ORDER.length) {
          const nextPeek = TAB_ORDER[neighborIdx];
          if (peekSet !== nextPeek) {
            peekSet = nextPeek;
            setPeekTab(nextPeek);
          }
        }

        // Rubber-band resistance at first & last tabs
        let effectiveDx = dx;
        if ((startIdx === 0 && dx > 0) || (startIdx === TAB_ORDER.length - 1 && dx < 0)) {
          effectiveDx = dx * 0.24;
        }

        const baseOffsetPx = -startIdx * width;
        track.style.transition = 'none';
        track.style.transform = `translate3d(${baseOffsetPx + effectiveDx}px, 0, 0)`;

        if (ind) {
          const progress = Math.max(
            0,
            Math.min(TAB_ORDER.length - 1, startIdx - effectiveDx / width)
          );
          ind.style.transition = 'none';
          ind.style.transform = `translate3d(${progress * 100}%, 0, 0)`;
        }
      }
    };

    const onTouchEnd = () => {
      cleanup();
      if (mode !== 'horizontal') return;

      let targetIdx = startIdx;
      const distThreshold = width * 0.22;
      if (currentDx < -distThreshold || (currentDx < -26 && velocityX < -0.35)) {
        targetIdx = Math.min(TAB_ORDER.length - 1, startIdx + 1);
      } else if (currentDx > distThreshold || (currentDx > 26 && velocityX > 0.35)) {
        targetIdx = Math.max(0, startIdx - 1);
      }

      animatePagerToIndex(targetIdx);

      if (targetIdx !== startIdx) {
        navigateTab(TAB_ORDER[targetIdx]);
      }

      window.setTimeout(() => {
        if (pagerTrackRef.current) {
          pagerTrackRef.current.style.willChange = '';
        }
        setPeekTab(null);
      }, 280);
    };

    pagerCleanupRef.current?.();
    pagerCleanupRef.current = cleanup;
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
  };

  // Debounced persistence with immediate flush on background/close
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
      if (runTopBackHandler()) {
        return;
      }

      const hist = tabHistoryRef.current;
      while (hist.length > 0) {
        const prevTab = hist.pop()!;
        if (prevTab !== activeTabRef.current) {
          navigateTab(prevTab, false);
          return;
        }
      }

      if (activeTabRef.current !== 'workout') {
        navigateTab('workout', false);
        return;
      }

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
      presets: [],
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
    showToast('Пример на 6 недель загружен');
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

  const handleSavePreset = useCallback(
    (preset: WorkoutPreset) => {
      setData((prev) => {
        const exists = prev.presets.some((p) => p.id === preset.id);
        return {
          ...prev,
          presets: exists
            ? prev.presets.map((p) => (p.id === preset.id ? preset : p))
            : [preset, ...prev.presets],
        };
      });
      showToast(`Пресет «${preset.name}» сохранен`);
    },
    [showToast]
  );

  const handleDeletePreset = useCallback(
    (presetId: string) => {
      setData((prev) => ({
        ...prev,
        presets: prev.presets.filter((p) => p.id !== presetId),
      }));
      showToast('Пресет удален');
    },
    [showToast]
  );

  const handleApplyPresetToDate = useCallback(
    (preset: WorkoutPreset, targetDate: string) => {
      mutateSession(targetDate, (session) => {
        const newEntries: WorkoutExerciseEntry[] = [];
        for (const item of preset.exercises) {
          const def = exerciseMap.get(item.exerciseId);
          if (!def) continue;
          newEntries.push({
            id: uid('entry'),
            exerciseId: item.exerciseId,
            note: item.note,
            sets: getStarterSets(
              def,
              latestDataRef.current.workouts,
              targetDate,
              item.defaultSetsCount
            ),
          });
        }

        return {
          ...session,
          title: session.title || preset.name,
          exercises: [...session.exercises, ...newEntries],
        };
      });
      setSelectedDate(targetDate);
      navigateTab('workout');
      showToast(`Загружен пресет «${preset.name}»`);
    },
    [mutateSession, exerciseMap, navigateTab, showToast]
  );

  const handleApplyPresetToSelected = useCallback(
    (preset: WorkoutPreset) => {
      handleApplyPresetToDate(preset, selectedDate);
    },
    [handleApplyPresetToDate, selectedDate]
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
  const handleOpenPresets = useCallback((mode: 'list' | 'create' = 'list') => {
    setPresetsInitialMode(mode);
    setPresetsOpen(true);
  }, []);
  const handleClosePresets = useCallback(() => setPresetsOpen(false), []);
  const handleGoToBodyTab = useCallback(() => navigateTab('body'), [navigateTab]);
  const handleOpenDateInWorkout = useCallback(
    (dateKey: string) => {
      setSelectedDate(dateKey);
      navigateTab('workout');
    },
    [navigateTab]
  );
  const handleOpenExerciseInWorkout = useCallback(
    (dateKey: string, entryId: string) => {
      setSelectedDate(dateKey);
      setPendingOpenEntryId(entryId);
      navigateTab('workout');
    },
    [navigateTab]
  );
  const handleConsumedPendingEntry = useCallback(() => setPendingOpenEntryId(null), []);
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
          ref={pagerViewportRef}
          className="pager-viewport"
          onTouchStart={handlePagerTouchStart}
        >
          <div ref={pagerTrackRef} className="pager-track">
            <section className="pager-slide" aria-label="Тренировка">
              <WorkoutView
                isActive={activeTab === 'workout' || peekTab === 'workout'}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                workouts={data.workouts}
                allExercises={allExercises}
                presets={data.presets}
                onOpenPicker={handleOpenPicker}
                onOpenPresets={handleOpenPresets}
                onApplyPreset={handleApplyPresetToSelected}
                onUpdateWorkoutTitle={handleUpdateWorkoutTitle}
                onUpdateExerciseSets={handleUpdateExerciseSets}
                onUpdateExerciseNote={handleUpdateExerciseNote}
                onRemoveExercise={handleRemoveExercise}
                onReorderExercises={handleReorderExercises}
                onCloneWorkoutToDate={handleCloneWorkoutToDate}
                daysSinceLastWeighIn={weightAnalytics.daysSinceLastLog}
                onGoToBodyTab={handleGoToBodyTab}
                onCardDragActiveChange={handleCardDragActiveChange}
                pendingOpenEntryId={pendingOpenEntryId}
                onConsumedPendingEntry={handleConsumedPendingEntry}
              />
            </section>

            <section className="pager-slide pager-slide-fixed" aria-label="Календарь">
              <CalendarView
                isActive={activeTab === 'calendar' || peekTab === 'calendar'}
                workouts={data.workouts}
                allExercises={allExercises}
                presets={data.presets}
                selectedDate={calendarDate}
                onSelectDate={setCalendarDate}
                onOpenDateInWorkout={handleOpenDateInWorkout}
                onOpenExerciseInWorkout={handleOpenExerciseInWorkout}
                onCloneWorkoutToToday={handleCloneWorkoutToToday}
                onApplyPresetToDate={handleApplyPresetToDate}
              />
            </section>

            <section className="pager-slide" aria-label="Отчет">
              <ReportsView
                isActive={activeTab === 'reports' || peekTab === 'reports'}
                data={data}
                allExercises={allExercises}
                onNotify={showToast}
              />
            </section>

            <section className="pager-slide" aria-label="Тело">
              <BodyProfileView
                isActive={activeTab === 'body' || peekTab === 'body'}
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
            </section>
          </div>
        </main>
      </div>

      <nav className="lg-dock-wrap" aria-label="Основная навигация">
        <div className="lg-dock">
          <div
            ref={dockIndicatorRef}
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

      <PresetsSheet
        isOpen={presetsOpen}
        onClose={handleClosePresets}
        presets={data.presets}
        allExercises={allExercises}
        workouts={data.workouts}
        activeDate={selectedDate}
        currentSession={activeSession}
        onApplyPreset={handleApplyPresetToSelected}
        onSavePreset={handleSavePreset}
        onDeletePreset={handleDeletePreset}
        onCreateCustomExercise={handleCreateCustomExercise}
        initialMode={presetsInitialMode}
      />
    </>
  );
};

export default App;
