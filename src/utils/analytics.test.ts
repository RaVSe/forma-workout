import { describe, expect, it } from 'vitest';
import { BUILTIN_EXERCISES } from '../data/exercises';
import { EXERCISE_IMAGES } from '../data/exerciseImages';
import { createDemoData } from '../data/demoData';
import { getRecentWeekStrip, getWeekdayShort } from './date';
import {
  generateAIExportMarkdown,
  getBiggestProgressList,
  getExerciseHistory,
  getExerciseProgressTimeline,
  getPersonalRecords,
  getTopExercises,
  getWeightAnalytics,
} from './analytics';

describe('Forma Workout Analytics & Database', () => {
  const exerciseMap = new Map(BUILTIN_EXERCISES.map((e) => [e.id, e]));

  it('has 100+ built-in exercises with 100% unique RepDB illustrations and exact catalog updates', () => {
    expect(BUILTIN_EXERCISES.length).toBeGreaterThanOrEqual(100);
    expect(exerciseMap.size).toBe(BUILTIN_EXERCISES.length);
    expect(exerciseMap.has('legs_leg_extension')).toBe(false);
    expect(exerciseMap.has('core_seated_cable_crunch')).toBe(true);
    expect(exerciseMap.has('back_straight_arm_pulldown')).toBe(true);

    const uniqueIllustrations = new Set(BUILTIN_EXERCISES.map((e) => e.illustration));
    expect(uniqueIllustrations.size).toBe(BUILTIN_EXERCISES.length);

    for (const ex of BUILTIN_EXERCISES) {
      const img = EXERCISE_IMAGES[ex.illustration];
      expect(img, `Missing RepDB image for ${ex.id}`).toBeDefined();
      expect(Boolean(img.peak || img.main || img.start)).toBe(true);
    }
  });

  it('builds chronological per-exercise progress timeline with weights, volume, and 1RM', () => {
    const demo = createDemoData('2026-12-08');
    const benchTimeline = getExerciseProgressTimeline('chest_barbell_bench', demo.workouts);
    expect(benchTimeline.length).toBe(3);
    expect(benchTimeline.map((p) => p.maxWeight)).toEqual([35, 45, 45]);
    expect(benchTimeline[0].totalVolume).toBeGreaterThan(0);
    expect(benchTimeline[1].estimated1RM).toBeGreaterThan(benchTimeline[0].estimated1RM);
  });

  it('returns Monday-to-Sunday calendar week strip for any anchor date', () => {
    // 2026-12-08 is Tuesday -> week should be Mon 2026-12-07 through Sun 2026-12-13
    const week = getRecentWeekStrip('2026-12-08');
    expect(week).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ]);
    expect(week.map(getWeekdayShort)).toEqual(['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']);
  });

  it('contains zero letter yo and zero long dashes in exercises and AI export', () => {
    const demo = createDemoData('2026-12-08');
    const md = generateAIExportMarkdown(demo, BUILTIN_EXERCISES, '2026-12-08');

    const forbidden = /[\u0451\u0401\u2014\u2013]/;
    for (const ex of BUILTIN_EXERCISES) {
      expect(forbidden.test(ex.name), `Forbidden char in ${ex.name}`).toBe(false);
      expect(forbidden.test(ex.targetMuscles), `Forbidden char in ${ex.targetMuscles}`).toBe(false);
    }
    expect(forbidden.test(md)).toBe(false);
    expect(/\s--\s/.test(md)).toBe(false);
  });

  it('calculates total, weekly, and monthly weight loss accurately', () => {
    const demo = createDemoData('2026-12-08');
    const stats = getWeightAnalytics(demo.weightLogs, 180, '2026-12-08');

    expect(stats.startWeight).toBe(87.6);
    expect(stats.currentWeight).toBe(83.1);
    expect(stats.totalDeltaKg).toBe(-4.5);
    expect(stats.weekDeltaKg).toBe(-0.7);
    expect(stats.monthDeltaKg).toBe(-3.0);
    expect(stats.bmi).toBe(25.6);
  });

  it('retrieves previous workout sets strictly before current date and detects PRs', () => {
    const demo = createDemoData('2026-12-08');
    const priorWorkouts = demo.workouts.filter((w) => w.date < '2026-12-08');
    const benchHistory = getExerciseHistory('chest_barbell_bench', priorWorkouts, '2026-12-08');

    expect(benchHistory.lastSessionDate).toBe('2026-11-25');
    expect(benchHistory.recordWeight).toBe(45);
    expect(benchHistory.recordReps).toBe(6);
  });

  it('ranks top 3 exercises, calculates biggest progress, and exports clean AI markdown', () => {
    const demo = createDemoData('2026-12-08');
    const top3 = getTopExercises(demo.workouts, exerciseMap, 3);
    expect(top3).toHaveLength(3);

    const progress = getBiggestProgressList(demo.workouts, exerciseMap);
    expect(progress.length).toBeGreaterThan(0);
    expect(progress[0].percentGain).toBeGreaterThanOrEqual(20);

    const prs = getPersonalRecords(demo.workouts, exerciseMap);
    expect(prs.length).toBeGreaterThan(5);

    const md = generateAIExportMarkdown(demo, BUILTIN_EXERCISES, '2026-12-08');
    expect(md).toContain('# Дневник тренировок Forma: экспорт для анализа ИИ');
    expect(md).toContain('**Рост:** 180 см');
    expect(md).toContain('Жим штанги лежа');
    expect(md).toContain('Жим ногами (нижняя часть платформы)');
    expect(md).toContain('Жим ногами (верхняя часть платформы)');
    expect(md).toContain('Подъем на носки стоя');
  });
});
