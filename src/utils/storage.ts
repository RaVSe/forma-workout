import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { AppData } from '../types/workout';

const STORAGE_KEY = 'forma_workout_app_v1';

export const EMPTY_APP_DATA: AppData = {
  version: 3,
  profile: {
    name: '',
    heightCm: null,
    goalWeightKg: null,
    onboardingCompleted: false,
    isDemoData: false,
  },
  workouts: [],
  weightLogs: [],
  customExercises: [],
  presets: [],
};

const LEGACY_EXERCISE_ID_MAP: Record<string, string> = {
  legs_leg_press: 'legs_leg_press_low',
};

const REMOVED_EXERCISE_IDS = new Set(['legs_leg_extension']);

export function loadAppData(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || typeof parsed !== 'object') return null;

    const rawWorkouts = Array.isArray(parsed.workouts) ? parsed.workouts : [];
    const migratedWorkouts = rawWorkouts.map((w) => ({
      ...w,
      exercises: Array.isArray(w.exercises)
        ? w.exercises
            .filter((e) => !REMOVED_EXERCISE_IDS.has(e.exerciseId))
            .map((e) => ({
              ...e,
              exerciseId: LEGACY_EXERCISE_ID_MAP[e.exerciseId] ?? e.exerciseId,
            }))
        : [],
    }));

    const rawPresets = Array.isArray(parsed.presets) ? parsed.presets : [];
    const migratedPresets = rawPresets.map((p) => ({
      ...p,
      exercises: Array.isArray(p.exercises)
        ? p.exercises
            .filter((e) => !REMOVED_EXERCISE_IDS.has(e.exerciseId))
            .map((e) => ({
              ...e,
              exerciseId: LEGACY_EXERCISE_ID_MAP[e.exerciseId] ?? e.exerciseId,
              defaultSetsCount: Math.max(1, Math.min(12, e.defaultSetsCount || 3)),
            }))
        : [],
    }));

    return {
      version: parsed.version ?? 1,
      profile: {
        name: parsed.profile?.name ?? '',
        heightCm: parsed.profile?.heightCm ?? null,
        goalWeightKg: parsed.profile?.goalWeightKg ?? null,
        onboardingCompleted: Boolean(parsed.profile?.onboardingCompleted),
        isDemoData: Boolean(parsed.profile?.isDemoData),
      },
      workouts: migratedWorkouts,
      weightLogs: Array.isArray(parsed.weightLogs) ? parsed.weightLogs : [],
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      presets: migratedPresets,
    };
  } catch {
    return null;
  }
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function parseImportedBackup(jsonString: string): AppData | null {
  try {
    const parsed = JSON.parse(jsonString) as Partial<AppData>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.workouts) || !Array.isArray(parsed.weightLogs)) return null;
    return {
      version: parsed.version ?? 3,
      profile: {
        name: parsed.profile?.name ?? '',
        heightCm: typeof parsed.profile?.heightCm === 'number' ? parsed.profile.heightCm : null,
        goalWeightKg: typeof parsed.profile?.goalWeightKg === 'number' ? parsed.profile.goalWeightKg : null,
        onboardingCompleted: true,
        isDemoData: false,
      },
      workouts: parsed.workouts,
      weightLogs: parsed.weightLogs,
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      presets: Array.isArray(parsed.presets) ? parsed.presets : [],
    };
  } catch {
    return null;
  }
}

export async function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string,
  shareTitle = 'Forma'
): Promise<'shared' | 'downloaded'> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Filesystem.writeFile({
        path: filename,
        data: content,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      const { uri } = await Filesystem.getUri({
        path: filename,
        directory: Directory.Cache,
      });
      await Share.share({
        title: shareTitle,
        files: [uri],
        dialogTitle: shareTitle,
      });
      return 'shared';
    } catch {
      // Fallback to text share if file attachment fails on a specific device
      await Share.share({
        title: shareTitle,
        text: content,
        dialogTitle: shareTitle,
      });
      return 'shared';
    }
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
