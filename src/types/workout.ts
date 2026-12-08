export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'glutes'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'calves_forearms'
  | 'cardio';

export type EquipmentType =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'kettlebell'
  | 'cardio_machine';

export interface ExerciseDefinition {
  id: string;
  name: string;
  aliases: string[];
  muscleGroup: MuscleGroup;
  targetMuscles: string;
  equipment: EquipmentType;
  /** Unique 1-to-1 illustration identifier matching this specific exercise */
  illustration: string;
  isBodyweight?: boolean;
  isCardio?: boolean;
  isCustom?: boolean;
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
  isWarmup?: boolean;
}

export interface WorkoutExerciseEntry {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
  note?: string;
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  title?: string;
  exercises: WorkoutExerciseEntry[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

export interface UserProfile {
  name: string;
  heightCm: number | null;
  goalWeightKg: number | null;
  onboardingCompleted: boolean;
  isDemoData?: boolean;
}

export interface WorkoutPresetExercise {
  id: string;
  exerciseId: string;
  defaultSetsCount: number;
  note?: string;
}

export interface WorkoutPreset {
  id: string;
  name: string;
  exercises: WorkoutPresetExercise[];
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  version: number;
  profile: UserProfile;
  workouts: WorkoutSession[];
  weightLogs: WeightEntry[];
  customExercises: ExerciseDefinition[];
  presets: WorkoutPreset[];
}

export interface ExerciseHistorySummary {
  exerciseId: string;
  lastSessionDate: string | null;
  lastSets: WorkoutSet[];
  recordWeight: number;
  recordReps: number;
  recordDate: string | null;
  recordVolume: number;
  bestEstimated1RM: number;
  sessionCount: number;
  totalSets: number;
}

export interface ProgressHighlight {
  exercise: ExerciseDefinition;
  firstMaxWeight: number;
  currentMaxWeight: number;
  weightGainKg: number;
  percentGain: number;
  firstDate: string;
  latestDate: string;
  sessionsCount: number;
  bestRepsAtCurrent: number;
}
