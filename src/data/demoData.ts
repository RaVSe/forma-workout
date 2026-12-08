import type { AppData, WorkoutSet } from '../types/workout';
import { addDays, getTodayKey } from '../utils/date';

function mkSets(pairs: [number, number][], completed = true): WorkoutSet[] {
  return pairs.map(([weight, reps], i) => ({
    id: `demo_set_${i}_${weight}_${reps}_${Math.random().toString(36).slice(2, 6)}`,
    weight,
    reps,
    completed,
  }));
}

export function createDemoData(todayKey = getTodayKey()): AppData {
  const d = (offsetDays: number) => addDays(todayKey, offsetDays);
  const iso = (offsetDays: number) => `${d(offsetDays)}T18:00:00.000Z`;

  return {
    version: 3,
    profile: {
      name: 'Алексей',
      heightCm: 180,
      goalWeightKg: 78,
      onboardingCompleted: true,
      isDemoData: true,
    },
    weightLogs: [
      { id: 'w1', date: d(-42), weightKg: 87.6, note: 'Старт тренировок' },
      { id: 'w2', date: d(-35), weightKg: 86.9 },
      { id: 'w3', date: d(-28), weightKg: 86.1 },
      { id: 'w4', date: d(-21), weightKg: 85.4 },
      { id: 'w5', date: d(-14), weightKg: 84.5 },
      { id: 'w6', date: d(-7), weightKg: 83.8 },
      { id: 'w7', date: d(-1), weightKg: 83.1, note: 'Утром натощак' },
    ],
    workouts: [
      {
        id: 'demo_w_1',
        date: d(-34),
        title: 'Грудь и спина',
        createdAt: iso(-34),
        updatedAt: iso(-34),
        exercises: [
          {
            id: 'de1',
            exerciseId: 'chest_barbell_bench',
            sets: mkSets([[30, 15], [30, 15], [35, 10]]),
          },
          {
            id: 'de2',
            exerciseId: 'back_lat_pulldown_wide',
            sets: mkSets([[25, 15], [30, 15], [30, 15]]),
          },
          {
            id: 'de3',
            exerciseId: 'chest_wide_hammer_press',
            sets: mkSets([[25, 12], [30, 12], [30, 10]]),
          },
          {
            id: 'de4',
            exerciseId: 'core_seated_cable_crunch',
            sets: mkSets([[30, 20], [35, 20], [45, 18]]),
          },
        ],
      },
      {
        id: 'demo_w_2',
        date: d(-27),
        title: 'Ноги и руки',
        createdAt: iso(-27),
        updatedAt: iso(-27),
        exercises: [
          {
            id: 'de5',
            exerciseId: 'legs_leg_press_low',
            sets: mkSets([[40, 12], [60, 12], [60, 15]]),
          },
          {
            id: 'de6',
            exerciseId: 'legs_leg_press_high',
            sets: mkSets([[60, 15], [60, 15], [60, 18]]),
          },
          {
            id: 'de7',
            exerciseId: 'legs_lying_leg_curl',
            sets: mkSets([[26, 12], [33, 12], [33, 12]]),
          },
          {
            id: 'de8',
            exerciseId: 'biceps_machine_curl',
            sets: mkSets([[19, 10], [19, 12], [19, 11]]),
          },
        ],
      },
      {
        id: 'demo_w_3',
        date: d(-20),
        title: 'Спина и ноги',
        createdAt: iso(-20),
        updatedAt: iso(-20),
        exercises: [
          {
            id: 'de9',
            exerciseId: 'back_seated_cable_row',
            sets: mkSets([[35, 12], [40, 12], [45, 10]]),
          },
          {
            id: 'de10',
            exerciseId: 'back_seated_cable_row_wide',
            sets: mkSets([[40, 10], [45, 10], [45, 8]]),
          },
          {
            id: 'de11',
            exerciseId: 'legs_lying_leg_curl',
            sets: mkSets([[26, 12], [33, 12], [33, 15]]),
          },
          {
            id: 'de12',
            exerciseId: 'back_hyperextension',
            sets: mkSets([[0, 12], [5, 12], [5, 12]]),
          },
        ],
      },
      {
        id: 'demo_w_4',
        date: d(-13),
        title: 'Грудь и икры',
        createdAt: iso(-13),
        updatedAt: iso(-13),
        exercises: [
          {
            id: 'de13',
            exerciseId: 'chest_barbell_bench',
            sets: mkSets([[35, 12], [40, 10], [45, 6]]),
          },
          {
            id: 'de14',
            exerciseId: 'back_straight_arm_pulldown',
            sets: mkSets([[12.5, 12], [15, 12], [15, 12]]),
          },
          {
            id: 'de15',
            exerciseId: 'calves_standing_raise',
            sets: mkSets([[25, 12], [25, 15], [30, 15]]),
          },
          {
            id: 'de16',
            exerciseId: 'core_seated_cable_crunch',
            sets: mkSets([[35, 20], [45, 20], [55, 14]]),
          },
        ],
      },
      {
        id: 'demo_w_5',
        date: d(-6),
        title: 'Ноги и спина',
        createdAt: iso(-6),
        updatedAt: iso(-6),
        exercises: [
          {
            id: 'de17',
            exerciseId: 'legs_leg_press_low',
            sets: mkSets([[80, 15], [90, 15], [90, 18]]),
          },
          {
            id: 'de18',
            exerciseId: 'legs_leg_press_high',
            sets: mkSets([[80, 15], [90, 18], [90, 20]]),
          },
          {
            id: 'de19',
            exerciseId: 'back_seated_cable_row',
            sets: mkSets([[40, 12], [45, 12], [45, 10]]),
          },
          {
            id: 'de20',
            exerciseId: 'triceps_rope_pushdown',
            sets: mkSets([[12, 12], [15, 12], [15, 12]]),
          },
        ],
      },
      {
        id: 'demo_w_today',
        date: todayKey,
        title: 'Основная тренировка',
        createdAt: iso(0),
        updatedAt: iso(0),
        exercises: [
          {
            id: 'de30',
            exerciseId: 'chest_barbell_bench',
            sets: [
              { id: 'ts1', weight: 40, reps: 12, completed: true },
              { id: 'ts2', weight: 40, reps: 10, completed: true },
              { id: 'ts3', weight: 45, reps: 8, completed: false },
            ],
          },
          {
            id: 'de31',
            exerciseId: 'back_straight_arm_pulldown',
            sets: [
              { id: 'ts4', weight: 12.5, reps: 12, completed: true },
              { id: 'ts5', weight: 15, reps: 12, completed: false },
              { id: 'ts6', weight: 15, reps: 12, completed: false },
            ],
          },
          {
            id: 'de32',
            exerciseId: 'legs_lying_leg_curl',
            sets: [
              { id: 'ts7', weight: 26, reps: 12, completed: false },
              { id: 'ts8', weight: 33, reps: 12, completed: false },
              { id: 'ts9', weight: 33, reps: 12, completed: false },
            ],
          },
          {
            id: 'de33',
            exerciseId: 'calves_standing_raise',
            sets: [
              { id: 'ts10', weight: 25, reps: 15, completed: false },
              { id: 'ts11', weight: 30, reps: 15, completed: false },
              { id: 'ts12', weight: 30, reps: 15, completed: false },
            ],
          },
          {
            id: 'de34',
            exerciseId: 'core_seated_cable_crunch',
            sets: [
              { id: 'ts13', weight: 35, reps: 20, completed: false },
              { id: 'ts14', weight: 45, reps: 20, completed: false },
              { id: 'ts15', weight: 55, reps: 14, completed: false },
            ],
          },
        ],
      },
    ],
    customExercises: [],
    presets: [
      {
        id: 'preset_chest_back',
        name: 'Грудь и спина',
        createdAt: iso(-30),
        updatedAt: iso(-10),
        exercises: [
          { id: 'pe1', exerciseId: 'chest_barbell_bench', defaultSetsCount: 3 },
          { id: 'pe2', exerciseId: 'back_lat_pulldown_wide', defaultSetsCount: 3 },
          { id: 'pe3', exerciseId: 'chest_wide_hammer_press', defaultSetsCount: 3 },
          { id: 'pe4', exerciseId: 'back_straight_arm_pulldown', defaultSetsCount: 3 },
          { id: 'pe5', exerciseId: 'core_seated_cable_crunch', defaultSetsCount: 3 },
        ],
      },
      {
        id: 'preset_legs',
        name: 'День ног',
        createdAt: iso(-25),
        updatedAt: iso(-6),
        exercises: [
          { id: 'pe6', exerciseId: 'legs_leg_press_low', defaultSetsCount: 3 },
          { id: 'pe7', exerciseId: 'legs_leg_press_high', defaultSetsCount: 3 },
          { id: 'pe8', exerciseId: 'legs_lying_leg_curl', defaultSetsCount: 3 },
          { id: 'pe9', exerciseId: 'calves_standing_raise', defaultSetsCount: 3 },
        ],
      },
      {
        id: 'preset_back_arms',
        name: 'Спина и руки',
        createdAt: iso(-20),
        updatedAt: iso(-4),
        exercises: [
          { id: 'pe10', exerciseId: 'back_seated_cable_row', defaultSetsCount: 3 },
          { id: 'pe11', exerciseId: 'back_seated_cable_row_wide', defaultSetsCount: 3 },
          { id: 'pe12', exerciseId: 'back_hyperextension', defaultSetsCount: 3 },
          { id: 'pe13', exerciseId: 'biceps_machine_curl', defaultSetsCount: 3 },
          { id: 'pe14', exerciseId: 'triceps_rope_pushdown', defaultSetsCount: 3 },
        ],
      },
    ],
  };
}
