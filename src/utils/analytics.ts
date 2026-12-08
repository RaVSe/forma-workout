import type {
  AppData,
  ExerciseDefinition,
  ExerciseHistorySummary,
  ProgressHighlight,
  WeightEntry,
  WorkoutExerciseEntry,
  WorkoutSession,
  WorkoutSet,
} from '../types/workout';
import { MUSCLE_META_MAP, EQUIPMENT_LABELS } from '../data/muscleMeta';
import { daysBetween, formatRussianDate, getTodayKey } from './date';

export function formatWeight(w: number): string {
  if (Number.isInteger(w)) return String(w);
  return Number(w.toFixed(1)).toString();
}

export function calcEstimated1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

export function getActiveSets(entry: WorkoutExerciseEntry): WorkoutSet[] {
  const completedNonWarmup = entry.sets.filter((s) => s.completed && !s.isWarmup && s.reps > 0);
  if (completedNonWarmup.length > 0) return completedNonWarmup;
  const anyNonWarmup = entry.sets.filter((s) => !s.isWarmup && s.reps > 0);
  if (anyNonWarmup.length > 0) return anyNonWarmup;
  return entry.sets.filter((s) => s.reps > 0);
}

export function getSetSummaryString(sets: WorkoutSet[], isCardio = false): string {
  if (sets.length === 0) return '-';
  return sets
    .map((s) => {
      if (isCardio) {
        return s.weight > 0 ? `${s.reps} мин (${formatWeight(s.weight)})` : `${s.reps} мин`;
      }
      if (s.weight === 0) {
        return `${s.reps} повт.`;
      }
      return `${formatWeight(s.weight)}×${s.reps}`;
    })
    .join(', ');
}

export function getSessionVolume(session: WorkoutSession): number {
  let total = 0;
  for (const ex of session.exercises) {
    for (const s of ex.sets) {
      if (s.reps > 0 && s.weight > 0) {
        total += s.weight * s.reps;
      }
    }
  }
  return Math.round(total);
}

export function getExerciseHistory(
  exerciseId: string,
  workouts: WorkoutSession[],
  beforeDate?: string
): ExerciseHistorySummary {
  const sortedAsc = [...workouts].sort((a, b) => a.date.localeCompare(b.date));

  let lastSessionDate: string | null = null;
  let lastSets: WorkoutSet[] = [];
  let recordWeight = 0;
  let recordReps = 0;
  let recordDate: string | null = null;
  let recordVolume = 0;
  let bestEstimated1RM = 0;
  let sessionCount = 0;
  let totalSets = 0;

  for (const session of sortedAsc) {
    const entries = session.exercises.filter((e) => e.exerciseId === exerciseId);
    if (entries.length === 0) continue;

    const allSessionSets = entries.flatMap((e) => e.sets).filter((s) => s.reps > 0);
    if (allSessionSets.length === 0) continue;

    sessionCount += 1;
    totalSets += allSessionSets.length;

    if (!beforeDate || session.date < beforeDate) {
      lastSessionDate = session.date;
      lastSets = allSessionSets;
    }

    for (const set of allSessionSets) {
      if (set.isWarmup) continue;
      const vol = set.weight * set.reps;
      const e1rm = calcEstimated1RM(set.weight, set.reps);

      if (
        set.weight > recordWeight ||
        (set.weight === recordWeight && set.reps > recordReps)
      ) {
        recordWeight = set.weight;
        recordReps = set.reps;
        recordDate = session.date;
      }
      if (vol > recordVolume) {
        recordVolume = vol;
      }
      if (e1rm > bestEstimated1RM) {
        bestEstimated1RM = e1rm;
      }
    }
  }

  return {
    exerciseId,
    lastSessionDate,
    lastSets,
    recordWeight,
    recordReps,
    recordDate,
    recordVolume,
    bestEstimated1RM,
    sessionCount,
    totalSets,
  };
}

export interface WeightAnalytics {
  sortedLogs: WeightEntry[];
  startWeight: number | null;
  startDate: string | null;
  currentWeight: number | null;
  currentDate: string | null;
  totalDeltaKg: number | null;
  weekDeltaKg: number | null;
  monthDeltaKg: number | null;
  bmi: number | null;
  bmiLabel: string;
  daysSinceLastLog: number | null;
}

export function getWeightAnalytics(
  weightLogs: WeightEntry[],
  heightCm: number | null,
  todayKey = getTodayKey()
): WeightAnalytics {
  const sortedLogs = [...weightLogs].sort((a, b) => a.date.localeCompare(b.date));
  if (sortedLogs.length === 0) {
    return {
      sortedLogs: [],
      startWeight: null,
      startDate: null,
      currentWeight: null,
      currentDate: null,
      totalDeltaKg: null,
      weekDeltaKg: null,
      monthDeltaKg: null,
      bmi: null,
      bmiLabel: '-',
      daysSinceLastLog: null,
    };
  }

  const first = sortedLogs[0];
  const latest = sortedLogs[sortedLogs.length - 1];
  const totalDeltaKg = round1(latest.weightKg - first.weightKg);

  const findBaselineForWindow = (
    targetDays: number,
    minDays: number,
    maxDays: number
  ): WeightEntry | null => {
    const candidates = sortedLogs.filter((entry) => {
      if (entry.date >= latest.date) return false;
      const diff = daysBetween(entry.date, latest.date);
      return diff >= minDays && diff <= maxDays;
    });
    if (candidates.length > 0) {
      return candidates.reduce((best, curr) => {
        const bestDist = Math.abs(daysBetween(best.date, latest.date) - targetDays);
        const currDist = Math.abs(daysBetween(curr.date, latest.date) - targetDays);
        return currDist < bestDist ? curr : best;
      });
    }
    const older = sortedLogs.filter((e) => e.date < latest.date);
    if (older.length > 0 && daysBetween(first.date, latest.date) <= maxDays) {
      return first;
    }
    return null;
  };

  const weekBaseline = findBaselineForWindow(7, 3, 14);
  const monthBaseline =
    findBaselineForWindow(30, 15, 45) ??
    (sortedLogs.length >= 2 && daysBetween(first.date, latest.date) <= 45 ? first : null);

  const weekDeltaKg = weekBaseline ? round1(latest.weightKg - weekBaseline.weightKg) : null;
  const monthDeltaKg = monthBaseline ? round1(latest.weightKg - monthBaseline.weightKg) : null;

  let bmi: number | null = null;
  let bmiLabel = '-';
  if (heightCm && heightCm > 80) {
    const hm = heightCm / 100;
    bmi = round1(latest.weightKg / (hm * hm));
    if (bmi < 18.5) bmiLabel = 'Ниже нормы';
    else if (bmi < 25) bmiLabel = 'Норма';
    else if (bmi < 30) bmiLabel = 'Выше нормы';
    else bmiLabel = 'Повышенный';
  }

  const daysSinceLastLog = Math.max(0, daysBetween(latest.date, todayKey));

  return {
    sortedLogs,
    startWeight: first.weightKg,
    startDate: first.date,
    currentWeight: latest.weightKg,
    currentDate: latest.date,
    totalDeltaKg,
    weekDeltaKg,
    monthDeltaKg,
    bmi,
    bmiLabel,
    daysSinceLastLog,
  };
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export interface TopExerciseStat {
  exercise: ExerciseDefinition;
  sessionCount: number;
  totalSets: number;
  totalVolume: number;
  recordWeight: number;
  recordReps: number;
}

export function getTopExercises(
  workouts: WorkoutSession[],
  exerciseMap: Map<string, ExerciseDefinition>,
  limit = 3
): TopExerciseStat[] {
  const agg = new Map<
    string,
    {
      sessionDates: Set<string>;
      totalSets: number;
      totalVolume: number;
      recordWeight: number;
      recordReps: number;
    }
  >();

  for (const session of workouts) {
    for (const entry of session.exercises) {
      if (!exerciseMap.has(entry.exerciseId)) continue;
      const validSets = entry.sets.filter((s) => s.reps > 0);
      if (validSets.length === 0) continue;

      let item = agg.get(entry.exerciseId);
      if (!item) {
        item = {
          sessionDates: new Set(),
          totalSets: 0,
          totalVolume: 0,
          recordWeight: 0,
          recordReps: 0,
        };
        agg.set(entry.exerciseId, item);
      }

      item.sessionDates.add(session.date);
      item.totalSets += validSets.length;
      for (const s of validSets) {
        if (!s.isWarmup) {
          item.totalVolume += s.weight * s.reps;
          if (
            s.weight > item.recordWeight ||
            (s.weight === item.recordWeight && s.reps > item.recordReps)
          ) {
            item.recordWeight = s.weight;
            item.recordReps = s.reps;
          }
        }
      }
    }
  }

  const result: TopExerciseStat[] = [];
  for (const [exerciseId, stat] of agg.entries()) {
    const exercise = exerciseMap.get(exerciseId);
    if (!exercise) continue;
    result.push({
      exercise,
      sessionCount: stat.sessionDates.size,
      totalSets: stat.totalSets,
      totalVolume: Math.round(stat.totalVolume),
      recordWeight: stat.recordWeight,
      recordReps: stat.recordReps,
    });
  }

  return result
    .sort((a, b) => {
      if (b.sessionCount !== a.sessionCount) return b.sessionCount - a.sessionCount;
      if (b.totalSets !== a.totalSets) return b.totalSets - a.totalSets;
      return b.totalVolume - a.totalVolume;
    })
    .slice(0, limit);
}

export function getBiggestProgressList(
  workouts: WorkoutSession[],
  exerciseMap: Map<string, ExerciseDefinition>
): ProgressHighlight[] {
  const sortedAsc = [...workouts].sort((a, b) => a.date.localeCompare(b.date));
  const timeline = new Map<
    string,
    { date: string; maxWeight: number; repsAtMax: number }[]
  >();

  for (const session of sortedAsc) {
    for (const entry of session.exercises) {
      const sets = getActiveSets(entry);
      if (sets.length === 0) continue;
      let bestW = 0;
      let bestR = 0;
      for (const s of sets) {
        if (s.weight > bestW || (s.weight === bestW && s.reps > bestR)) {
          bestW = s.weight;
          bestR = s.reps;
        }
      }
      const arr = timeline.get(entry.exerciseId) ?? [];
      arr.push({ date: session.date, maxWeight: bestW, repsAtMax: bestR });
      timeline.set(entry.exerciseId, arr);
    }
  }

  const highlights: ProgressHighlight[] = [];
  for (const [exerciseId, points] of timeline.entries()) {
    if (points.length < 2) continue;
    const exercise = exerciseMap.get(exerciseId);
    if (!exercise || exercise.isCardio) continue;

    const first = points[0];
    let peak = points[points.length - 1];
    for (const p of points) {
      if (
        p.maxWeight > peak.maxWeight ||
        (p.maxWeight === peak.maxWeight && p.repsAtMax > peak.repsAtMax)
      ) {
        peak = p;
      }
    }

    if (first.maxWeight > 0 && peak.maxWeight > first.maxWeight) {
      const gain = round1(peak.maxWeight - first.maxWeight);
      const pct = Math.round((gain / first.maxWeight) * 100);
      highlights.push({
        exercise,
        firstMaxWeight: first.maxWeight,
        currentMaxWeight: peak.maxWeight,
        weightGainKg: gain,
        percentGain: pct,
        firstDate: first.date,
        latestDate: peak.date,
        sessionsCount: points.length,
        bestRepsAtCurrent: peak.repsAtMax,
      });
    } else if (first.maxWeight === 0 && peak.repsAtMax > first.repsAtMax && first.repsAtMax > 0) {
      const repGain = peak.repsAtMax - first.repsAtMax;
      const pct = Math.round((repGain / first.repsAtMax) * 100);
      highlights.push({
        exercise,
        firstMaxWeight: 0,
        currentMaxWeight: 0,
        weightGainKg: repGain,
        percentGain: pct,
        firstDate: first.date,
        latestDate: peak.date,
        sessionsCount: points.length,
        bestRepsAtCurrent: peak.repsAtMax,
      });
    }
  }

  return highlights.sort((a, b) => {
    if (b.percentGain !== a.percentGain) return b.percentGain - a.percentGain;
    return b.weightGainKg - a.weightGainKg;
  });
}

export interface PersonalRecordItem {
  exercise: ExerciseDefinition;
  recordWeight: number;
  recordReps: number;
  recordDate: string;
  estimated1RM: number;
}

export function getPersonalRecords(
  workouts: WorkoutSession[],
  exerciseMap: Map<string, ExerciseDefinition>
): PersonalRecordItem[] {
  const seenIds = new Set<string>();
  for (const w of workouts) {
    for (const ex of w.exercises) {
      seenIds.add(ex.exerciseId);
    }
  }

  const records: PersonalRecordItem[] = [];
  for (const id of seenIds) {
    const exercise = exerciseMap.get(id);
    if (!exercise || exercise.isCardio) continue;
    const hist = getExerciseHistory(id, workouts);
    if (hist.recordDate && (hist.recordWeight > 0 || hist.recordReps > 0)) {
      records.push({
        exercise,
        recordWeight: hist.recordWeight,
        recordReps: hist.recordReps,
        recordDate: hist.recordDate,
        estimated1RM: hist.bestEstimated1RM,
      });
    }
  }

  return records.sort((a, b) => {
    if (b.recordWeight !== a.recordWeight) return b.recordWeight - a.recordWeight;
    return b.recordReps - a.recordReps;
  });
}

export interface ExerciseSessionPoint {
  date: string;
  maxWeight: number;
  repsAtMaxWeight: number;
  totalVolume: number;
  estimated1RM: number;
  totalSets: number;
  setsSummary: string;
}

export function getExerciseProgressTimeline(
  exerciseId: string,
  workouts: WorkoutSession[],
  isCardio = false
): ExerciseSessionPoint[] {
  const sortedAsc = [...workouts].sort((a, b) => a.date.localeCompare(b.date));
  const points: ExerciseSessionPoint[] = [];

  for (const session of sortedAsc) {
    const entries = session.exercises.filter((e) => e.exerciseId === exerciseId);
    if (entries.length === 0) continue;

    const allSets = entries.flatMap((e) => e.sets).filter((s) => s.reps > 0);
    if (allSets.length === 0) continue;

    const workingSets = allSets.filter((s) => !s.isWarmup);
    const evalSets = workingSets.length > 0 ? workingSets : allSets;

    let maxWeight = 0;
    let repsAtMaxWeight = 0;
    let totalVolume = 0;
    let best1RM = 0;

    for (const s of evalSets) {
      if (s.weight > maxWeight || (s.weight === maxWeight && s.reps > repsAtMaxWeight)) {
        maxWeight = s.weight;
        repsAtMaxWeight = s.reps;
      }
      totalVolume += s.weight * s.reps;
      const e1rm = calcEstimated1RM(s.weight, s.reps);
      if (e1rm > best1RM) best1RM = e1rm;
    }

    points.push({
      date: session.date,
      maxWeight,
      repsAtMaxWeight,
      totalVolume: Math.round(totalVolume),
      estimated1RM: best1RM,
      totalSets: allSets.length,
      setsSummary: getSetSummaryString(allSets, isCardio),
    });
  }

  return points;
}

export function getLoggedExercises(
  workouts: WorkoutSession[],
  exerciseMap: Map<string, ExerciseDefinition>
): { exercise: ExerciseDefinition; sessionsCount: number }[] {
  const counts = new Map<string, Set<string>>();
  for (const w of workouts) {
    for (const entry of w.exercises) {
      if (!exerciseMap.has(entry.exerciseId)) continue;
      if (!entry.sets.some((s) => s.reps > 0)) continue;
      let set = counts.get(entry.exerciseId);
      if (!set) {
        set = new Set();
        counts.set(entry.exerciseId, set);
      }
      set.add(w.date);
    }
  }

  const list: { exercise: ExerciseDefinition; sessionsCount: number }[] = [];
  for (const [id, dates] of counts.entries()) {
    const ex = exerciseMap.get(id);
    if (ex) list.push({ exercise: ex, sessionsCount: dates.size });
  }
  return list.sort((a, b) => b.sessionsCount - a.sessionsCount);
}

export function generateAIExportMarkdown(
  data: AppData,
  allExercises: ExerciseDefinition[],
  todayKey = getTodayKey()
): string {
  const exerciseMap = new Map(allExercises.map((e) => [e.id, e]));
  const weightStats = getWeightAnalytics(data.weightLogs, data.profile.heightCm, todayKey);
  const top3 = getTopExercises(data.workouts, exerciseMap, 3);
  const progressList = getBiggestProgressList(data.workouts, exerciseMap);
  const prs = getPersonalRecords(data.workouts, exerciseMap);

  const sortedWorkouts = [...data.workouts]
    .filter((w) => w.exercises.length > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const formatDelta = (v: number | null) => {
    if (v === null) return 'нет данных';
    if (v > 0) return `+${formatWeight(v)} кг`;
    if (v < 0) return `${formatWeight(v)} кг`;
    return '0 кг';
  };

  const lines: string[] = [];
  lines.push('# Дневник тренировок Forma: экспорт для анализа ИИ');
  lines.push('');
  lines.push(`> **Дата экспорта:** ${formatRussianDate(todayKey, true)} (${todayKey})`);
  lines.push('> **Задача для ИИ:** Проанализируй динамику весов, прогрессию нагрузок, баланс мышечных групп, регулярность тренировок и изменение веса тела. Дай конкретные практические рекомендации.');
  lines.push('');

  lines.push('## 1. Профиль и антропометрия');
  lines.push(`- **Имя:** ${data.profile.name || 'Пользователь'}`);
  lines.push(`- **Рост:** ${data.profile.heightCm ? `${data.profile.heightCm} см` : 'не указан'}`);
  if (weightStats.currentWeight !== null) {
    lines.push(`- **Текущий вес:** ${formatWeight(weightStats.currentWeight)} кг (замер от ${weightStats.currentDate})`);
    lines.push(`- **Начальный вес:** ${formatWeight(weightStats.startWeight!)} кг (от ${weightStats.startDate})`);
    lines.push(`- **Изменение веса с начала:** ${formatDelta(weightStats.totalDeltaKg)}`);
    lines.push(`- **Изменение веса за неделю:** ${formatDelta(weightStats.weekDeltaKg)}`);
    lines.push(`- **Изменение веса за месяц:** ${formatDelta(weightStats.monthDeltaKg)}`);
    if (weightStats.bmi !== null) {
      lines.push(`- **ИМТ (BMI):** ${weightStats.bmi} (${weightStats.bmiLabel})`);
    }
  } else {
    lines.push('- **Вес:** замеров пока нет');
  }
  lines.push(`- **Всего тренировок:** ${sortedWorkouts.length}`);
  lines.push('');

  if (weightStats.sortedLogs.length > 0) {
    lines.push('## 2. История замеров веса');
    lines.push('| Дата | Вес (кг) | Комментарий |');
    lines.push('|------|----------|-------------|');
    for (const entry of weightStats.sortedLogs) {
      lines.push(`| ${entry.date} | ${formatWeight(entry.weightKg)} | ${entry.note || '-'} |`);
    }
    lines.push('');
  }

  lines.push('## 3. Ключевые показатели и рекорды');
  if (top3.length > 0) {
    lines.push('### Топ-3 самых частых упражнения');
    top3.forEach((item, i) => {
      const rec =
        item.recordWeight > 0
          ? `${formatWeight(item.recordWeight)} кг × ${item.recordReps}`
          : `${item.recordReps} повт.`;
      lines.push(
        `${i + 1}. **${item.exercise.name}**: ${item.sessionCount} трен., ${item.totalSets} подходов, рекорд ${rec}`
      );
    });
    lines.push('');
  }

  if (progressList.length > 0) {
    lines.push('### Наибольший прогресс');
    progressList.slice(0, 5).forEach((p, i) => {
      if (p.firstMaxWeight > 0) {
        lines.push(
          `${i + 1}. **${p.exercise.name}**: ${formatWeight(p.firstMaxWeight)} кг -> ${formatWeight(p.currentMaxWeight)} кг (+${formatWeight(p.weightGainKg)} кг / +${p.percentGain}%, за ${p.sessionsCount} трен.)`
        );
      } else {
        lines.push(
          `${i + 1}. **${p.exercise.name}**: +${p.weightGainKg} повт. (+${p.percentGain}%, максимум ${p.bestRepsAtCurrent} повт.)`
        );
      }
    });
    lines.push('');
  }

  if (prs.length > 0) {
    lines.push('### Личные рекорды (PR)');
    lines.push('| Упражнение | Группа мышц | Рекорд | Расч. 1RM | Дата |');
    lines.push('|------------|-------------|--------|-----------|------|');
    for (const pr of prs) {
      const mLabel = MUSCLE_META_MAP[pr.exercise.muscleGroup]?.label ?? pr.exercise.muscleGroup;
      const recStr =
        pr.recordWeight > 0
          ? `${formatWeight(pr.recordWeight)} кг × ${pr.recordReps}`
          : `${pr.recordReps} повт.`;
      const e1rmStr = pr.estimated1RM > 0 ? `${formatWeight(pr.estimated1RM)} кг` : '-';
      lines.push(`| ${pr.exercise.name} | ${mLabel} | ${recStr} | ${e1rmStr} | ${pr.recordDate} |`);
    }
    lines.push('');
  }

  lines.push('## 4. Полный журнал тренировок (по датам)');
  lines.push('');
  if (sortedWorkouts.length === 0) {
    lines.push('_Тренировок пока не записано._');
  } else {
    for (const session of sortedWorkouts) {
      const vol = getSessionVolume(session);
      const titlePart = session.title ? ` (${session.title})` : '';
      lines.push(`### ${session.date}, ${formatRussianDate(session.date, true)}${titlePart}`);
      if (vol > 0) {
        lines.push(`_Общий тоннаж: ${vol.toLocaleString('ru-RU')} кг | Упражнений: ${session.exercises.length}_`);
      }
      if (session.notes) {
        lines.push(`_Заметка: ${session.notes}_`);
      }
      lines.push('');

      session.exercises.forEach((entry, idx) => {
        const ex = exerciseMap.get(entry.exerciseId);
        const name = ex?.name ?? entry.exerciseId;
        const mLabel = ex ? MUSCLE_META_MAP[ex.muscleGroup].label : '';
        const eqLabel = ex ? EQUIPMENT_LABELS[ex.equipment] : '';
        lines.push(`**${idx + 1}. ${name}** (${mLabel}, ${eqLabel})`);
        entry.sets.forEach((s, sIdx) => {
          const warmupTag = s.isWarmup ? ' [разминка]' : '';
          if (ex?.isCardio) {
            const extra = s.weight > 0 ? `, уровень/скорость ${formatWeight(s.weight)}` : '';
            lines.push(`   - Подход ${sIdx + 1}: ${s.reps} мин${extra}${warmupTag}`);
          } else if (s.weight === 0) {
            lines.push(`   - Подход ${sIdx + 1}: свой вес × ${s.reps} повт.${warmupTag}`);
          } else {
            lines.push(`   - Подход ${sIdx + 1}: ${formatWeight(s.weight)} кг × ${s.reps} повт.${warmupTag}`);
          }
        });
        if (entry.note) {
          lines.push(`   - _Комментарий:_ ${entry.note}`);
        }
      });
      lines.push('');
    }
  }

  return lines.join('\n');
}
