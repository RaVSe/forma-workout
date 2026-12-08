import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { WorkoutView } from './components/WorkoutView';
import { CalendarView } from './components/CalendarView';
import { ReportsView } from './components/ReportsView';
import { BodyProfileView } from './components/BodyProfileView';
import { ExercisePickerModal } from './components/ExercisePickerModal';
import { OnboardingModal } from './components/OnboardingModal';

type TabKey = 'workout' | 'calendar' | 'reports' | 'body';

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
  const [tabDirection, setTabDirection] = useState<'left' | 'right' | 'fade'>('fade');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [calendarDate, setCalendarDate] = useState<string>(() => getTodayKey());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const navigateTab = useCallback(
    (nextTab: TabKey) => {
      if (nextTab === activeTab) return;
      const prevIdx = TAB_ORDER.indexOf(activeTab);
      const nextIdx = TAB_ORDER.indexOf(nextTab);
      setTabDirection(nextIdx > prevIdx ? 'right' : 'left');
      setActiveTab(nextTab);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore
        }
      }
    },
    [activeTab]
  );

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (pickerOpen || e.touches.length !== 1) return;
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
    if (!start || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.45) return;

    const currentIdx = TAB_ORDER.indexOf(activeTab);
    if (dx < 0 && currentIdx < TAB_ORDER.length - 1) {
      navigateTab(TAB_ORDER[currentIdx + 1]);
    } else if (dx > 0 && currentIdx > 0) {
      navigateTab(TAB_ORDER[currentIdx - 1]);
    }
  };

  useEffect(() => {
    if (data.profile.onboardingCompleted) {
      saveAppData(data);
    }
  }, [data]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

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

  const handleStartDemo = () => {
    const demo = createDemoData(getTodayKey());
    setData(demo);
    saveAppData(demo);
    setSelectedDate(getTodayKey());
    setCalendarDate(getTodayKey());
    setActiveTab('workout');
    showToast('Загружен пример на 6 недель');
  };

  const handleResetToFresh = () => {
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
    setActiveTab('workout');
  };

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

  const handleAddExercises = (exerciseIds: string[]) => {
    mutateSession(selectedDate, (session) => {
      const newEntries: WorkoutExerciseEntry[] = exerciseIds
        .map((exId) => {
          const def = exerciseMap.get(exId);
          if (!def) return null;
          return {
            id: uid('entry'),
            exerciseId: exId,
            sets: getStarterSets(def, data.workouts, selectedDate),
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
  };

  const handleCreateCustomExercise = (exercise: ExerciseDefinition) => {
    setData((prev) => ({
      ...prev,
      customExercises: [exercise, ...prev.customExercises],
    }));
    showToast(`Добавлено в базу: ${exercise.name}`);
  };

  const handleUpdateWorkoutTitle = (dateKey: string, title: string) => {
    mutateSession(dateKey, (session) => ({ ...session, title }));
  };

  const handleUpdateExerciseSets = (
    dateKey: string,
    entryId: string,
    sets: WorkoutSet[]
  ) => {
    mutateSession(dateKey, (session) => ({
      ...session,
      exercises: session.exercises.map((e) =>
        e.id === entryId ? { ...e, sets } : e
      ),
    }));
  };

  const handleUpdateExerciseNote = (
    dateKey: string,
    entryId: string,
    note: string
  ) => {
    mutateSession(dateKey, (session) => ({
      ...session,
      exercises: session.exercises.map((e) =>
        e.id === entryId ? { ...e, note: note || undefined } : e
      ),
    }));
  };

  const handleRemoveExercise = (dateKey: string, entryId: string) => {
    mutateSession(dateKey, (session) => ({
      ...session,
      exercises: session.exercises.filter((e) => e.id !== entryId),
    }));
  };

  const handleCloneWorkoutToDate = (source: WorkoutSession, targetDate: string) => {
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
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleAddWeightLog = (entry: WeightEntry) => {
    setData((prev) => ({
      ...prev,
      weightLogs: [...prev.weightLogs, entry],
    }));
  };

  const handleUpdateWeightLog = (entry: WeightEntry) => {
    setData((prev) => ({
      ...prev,
      weightLogs: prev.weightLogs.map((w) => (w.id === entry.id ? entry : w)),
    }));
  };

  const handleDeleteWeightLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      weightLogs: prev.weightLogs.filter((w) => w.id !== id),
    }));
    showToast('Замер удален');
  };

  const handleImportBackup = (imported: AppData) => {
    setData(imported);
    saveAppData(imported);
  };

  const handleQuickExportAI = async () => {
    try {
      const todayKey = getTodayKey();
      const md = generateAIExportMarkdown(data, allExercises, todayKey);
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
  };

  if (!data.profile.onboardingCompleted) {
    return (
      <>
        <div className="app-backdrop" aria-hidden="true">
          <div className="ambient-orb ambient-orb-1" />
          <div className="ambient-orb ambient-orb-2" />
          <div className="ambient-orb ambient-orb-3" />
          <div className="ambient-orb ambient-orb-4" />
        </div>
        <OnboardingModal
          onCompletePersonal={handleCompletePersonal}
          onStartDemo={handleStartDemo}
        />
      </>
    );
  }

  return (
    <>
      <div className="app-backdrop" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
        <div className="ambient-orb ambient-orb-4" />
      </div>

      {toast && (
        <div className="lg-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} style={{ color: 'var(--pastel-mint-deep)' }} />
          <span>{toast}</span>
        </div>
      )}

      <div className="app-shell">
        <header className="top-header">
          <div className="brand-mark">
            <div className="brand-dot" aria-hidden="true">
              <Dumbbell size={17} strokeWidth={2.2} color="#2f4d78" />
            </div>
            <h1 key={activeTab} className="page-title page-title-anim">
              {TAB_TITLES[activeTab]}
            </h1>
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
          style={{ flex: 1, overflowX: 'clip' }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            key={activeTab}
            className={`tab-stage tab-stage-${tabDirection}`}
          >
            {activeTab === 'workout' && (
              <WorkoutView
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                workouts={data.workouts}
                allExercises={allExercises}
                onOpenPicker={() => setPickerOpen(true)}
                onUpdateWorkoutTitle={handleUpdateWorkoutTitle}
                onUpdateExerciseSets={handleUpdateExerciseSets}
                onUpdateExerciseNote={handleUpdateExerciseNote}
                onRemoveExercise={handleRemoveExercise}
                onCloneWorkoutToDate={handleCloneWorkoutToDate}
                daysSinceLastWeighIn={weightAnalytics.daysSinceLastLog}
                onGoToBodyTab={() => navigateTab('body')}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                workouts={data.workouts}
                allExercises={allExercises}
                selectedDate={calendarDate}
                onSelectDate={setCalendarDate}
                onOpenDateInWorkout={(dateKey) => {
                  setSelectedDate(dateKey);
                  navigateTab('workout');
                }}
                onCloneWorkoutToToday={(session) =>
                  handleCloneWorkoutToDate(session, getTodayKey())
                }
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                data={data}
                allExercises={allExercises}
                onNotify={showToast}
              />
            )}

            {activeTab === 'body' && (
              <BodyProfileView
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
            )}
          </div>
        </main>
      </div>

      <nav className="lg-dock-wrap" aria-label="Основная навигация">
        <div className="lg-dock">
          <div
            className="lg-dock-indicator"
            style={{
              transform: `translateX(${TAB_ORDER.indexOf(activeTab) * 100}%)`,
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
        onClose={() => setPickerOpen(false)}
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
