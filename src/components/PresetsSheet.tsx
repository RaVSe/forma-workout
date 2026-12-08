import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Check,
  ChevronLeft,
  Edit3,
  Layers,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ExerciseDefinition,
  WorkoutPreset,
  WorkoutPresetExercise,
  WorkoutSession,
} from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { BottomSheet } from './BottomSheet';
import { ExerciseIllustration } from './ExerciseIllustration';
import { ExercisePickerModal } from './ExercisePickerModal';
import { pushBackHandler } from '../utils/backHandler';
import { uid } from '../utils/storage';

interface PresetsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  presets: WorkoutPreset[];
  allExercises: ExerciseDefinition[];
  workouts: WorkoutSession[];
  activeDate: string;
  currentSession: WorkoutSession | null;
  onApplyPreset: (preset: WorkoutPreset) => void;
  onSavePreset: (preset: WorkoutPreset) => void;
  onDeletePreset: (presetId: string) => void;
  onCreateCustomExercise: (exercise: ExerciseDefinition) => void;
  initialMode?: 'list' | 'create' | 'edit';
  initialEditPreset?: WorkoutPreset | null;
}

export const PresetsSheet: React.FC<PresetsSheetProps> = ({
  isOpen,
  onClose,
  presets,
  allExercises,
  workouts,
  activeDate,
  currentSession,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  onCreateCustomExercise,
  initialMode = 'list',
  initialEditPreset = null,
}) => {
  const [mode, setMode] = useState<'list' | 'editor'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftExercises, setDraftExercises] = useState<WorkoutPresetExercise[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const exerciseMap = useMemo(
    () => new Map(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  // Sync mode when opening sheet
  useEffect(() => {
    if (!isOpen) return;
    if (initialMode === 'edit' && initialEditPreset) {
      setEditingId(initialEditPreset.id);
      setDraftName(initialEditPreset.name);
      setDraftExercises(initialEditPreset.exercises.map((e) => ({ ...e })));
      setMode('editor');
    } else if (initialMode === 'create') {
      setEditingId(null);
      setDraftName('');
      setDraftExercises([]);
      setMode('editor');
    } else {
      setMode('list');
    }
  }, [isOpen, initialMode, initialEditPreset]);

  // Android Back inside editor returns to presets list first (unless picker is open above)
  useEffect(() => {
    if (!isOpen || mode !== 'editor' || pickerOpen) return;
    return pushBackHandler(() => {
      setMode('list');
      return true;
    });
  }, [isOpen, mode, pickerOpen]);

  const startCreate = () => {
    setEditingId(null);
    setDraftName('');
    setDraftExercises([]);
    setMode('editor');
  };

  const startSaveFromCurrent = () => {
    if (!currentSession || currentSession.exercises.length === 0) return;
    setEditingId(null);
    setDraftName(currentSession.title?.trim() || 'Моя тренировка');
    setDraftExercises(
      currentSession.exercises.map((entry) => ({
        id: uid('pe'),
        exerciseId: entry.exerciseId,
        defaultSetsCount: Math.max(1, entry.sets.length),
        note: entry.note,
      }))
    );
    setMode('editor');
  };

  const startEdit = (preset: WorkoutPreset) => {
    setEditingId(preset.id);
    setDraftName(preset.name);
    setDraftExercises(preset.exercises.map((e) => ({ ...e })));
    setMode('editor');
  };

  const handleAddExercisesToDraft = (exerciseIds: string[]) => {
    setDraftExercises((prev) => [
      ...prev,
      ...exerciseIds.map((exId) => ({
        id: uid('pe'),
        exerciseId: exId,
        defaultSetsCount: 3,
      })),
    ]);
  };

  const updateDraftSetCount = (itemId: string, delta: number) => {
    setDraftExercises((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              defaultSetsCount: Math.max(1, Math.min(12, item.defaultSetsCount + delta)),
            }
          : item
      )
    );
  };

  const moveDraftItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    setDraftExercises((prev) => {
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const removeDraftItem = (itemId: string) => {
    setDraftExercises((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleSave = () => {
    const trimmed = draftName.trim();
    if (!trimmed || draftExercises.length === 0) return;
    const nowIso = new Date().toISOString();
    const existing = editingId ? presets.find((p) => p.id === editingId) : null;
    onSavePreset({
      id: editingId ?? uid('preset'),
      name: trimmed,
      exercises: draftExercises,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
    });
    setMode('list');
  };

  const getMuscleBadges = (preset: WorkoutPreset) => {
    const seen = new Set<string>();
    const badges: { label: string; bg: string; color: string }[] = [];
    for (const item of preset.exercises) {
      const ex = exerciseMap.get(item.exerciseId);
      if (ex && !seen.has(ex.muscleGroup)) {
        seen.add(ex.muscleGroup);
        const m = MUSCLE_META_MAP[ex.muscleGroup];
        badges.push({ label: m.shortLabel, bg: m.pastelBg, color: m.accentColor });
        if (badges.length >= 3) break;
      }
    }
    return badges;
  };

  const canSave = draftName.trim().length > 0 && draftExercises.length > 0;

  const sheetHeader = (
    <div className="sheet-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {mode === 'editor' && (
          <button
            type="button"
            className="lg-btn lg-btn-icon-sm"
            onClick={() => setMode('list')}
            aria-label="Назад к пресетам"
          >
            <ChevronLeft size={17} />
          </button>
        )}
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>
          {mode === 'list'
            ? 'Пресеты тренировок'
            : editingId
              ? 'Редактировать пресет'
              : 'Новый пресет'}
        </h2>
      </div>
      <button
        type="button"
        className="lg-btn lg-btn-icon"
        onClick={onClose}
        aria-label="Закрыть"
      >
        <X size={18} />
      </button>
    </div>
  );

  const sheetFooter =
    mode === 'list' ? (
      <div
        style={{
          padding: '12px 16px calc(var(--safe-bottom) + 14px)',
          borderTop: '1px solid rgba(203, 213, 225, 0.45)',
          background: '#ffffff',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <button
          type="button"
          className="lg-btn lg-btn-primary lg-btn-block"
          onClick={startCreate}
        >
          <Plus size={18} /> Создать пресет
        </button>
        {currentSession && currentSession.exercises.length > 0 && (
          <button
            type="button"
            className="lg-btn lg-btn-sm lg-btn-block"
            onClick={startSaveFromCurrent}
          >
            <BookmarkPlus size={15} style={{ color: 'var(--pastel-mint-deep)' }} />
            Сохранить текущую как пресет
          </button>
        )}
      </div>
    ) : (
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
        <button
          type="button"
          className="lg-btn"
          style={{ padding: '0 16px' }}
          onClick={() => setMode('list')}
        >
          Отмена
        </button>
        <button
          type="button"
          className="lg-btn lg-btn-primary"
          style={{ flex: 1 }}
          disabled={!canSave}
          onClick={handleSave}
        >
          <Check size={17} /> Сохранить пресет
        </button>
      </div>
    );

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        ariaLabel="Пресеты тренировок"
        zIndex={104}
        header={sheetHeader}
        footer={sheetFooter}
      >
        {mode === 'list' ? (
          presets.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 12px' }}>
              <div className="empty-icon-circle">
                <Layers size={25} strokeWidth={1.9} />
              </div>
              <div style={{ fontSize: 15.5, fontWeight: 750, color: 'var(--ink-primary)' }}>
                Пресетов пока нет
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)', maxWidth: 280 }}>
                Соберите заранее 3-4 программы с вашими упражнениями, чтобы запускать тренировку в один клик.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 8 }}>
              {presets.map((preset) => {
                const badges = getMuscleBadges(preset);
                const previewNames = preset.exercises
                  .map((item) => exerciseMap.get(item.exerciseId)?.name)
                  .filter(Boolean)
                  .slice(0, 4);

                return (
                  <div
                    key={preset.id}
                    className="lg-card-subtle"
                    style={{
                      padding: '12px 13px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 15.5,
                            fontWeight: 800,
                            color: 'var(--ink-primary)',
                            lineHeight: 1.25,
                          }}
                        >
                          {preset.name}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 5,
                            marginTop: 5,
                          }}
                        >
                          {badges.map((b) => (
                            <span
                              key={b.label}
                              className="lg-badge"
                              style={{
                                background: b.bg,
                                color: b.color,
                                fontSize: 10.5,
                                padding: '2px 7px',
                              }}
                            >
                              {b.label}
                            </span>
                          ))}
                          <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600 }}>
                            {preset.exercises.length} упр.
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="lg-btn lg-btn-icon-sm"
                          onClick={() => startEdit(preset)}
                          aria-label="Редактировать пресет"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="lg-btn lg-btn-icon-sm"
                          onClick={() => onDeletePreset(preset.id)}
                          aria-label="Удалить пресет"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Mini thumbnails row */}
                    {preset.exercises.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {preset.exercises.slice(0, 5).map((item) => {
                          const ex = exerciseMap.get(item.exerciseId);
                          if (!ex) return null;
                          return (
                            <ExerciseIllustration
                              key={item.id}
                              illustration={ex.illustration}
                              muscleGroup={ex.muscleGroup}
                              size={36}
                            />
                          );
                        })}
                        {preset.exercises.length > 5 && (
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: 'var(--ink-muted)',
                              paddingLeft: 2,
                            }}
                          >
                            +{preset.exercises.length - 5}
                          </span>
                        )}
                      </div>
                    )}

                    {previewNames.length > 0 && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--ink-secondary)',
                          lineHeight: 1.38,
                        }}
                      >
                        {previewNames.join(' · ')}
                        {preset.exercises.length > 4 ? '...' : ''}
                      </div>
                    )}

                    <button
                      type="button"
                      className="lg-btn lg-btn-primary lg-btn-sm lg-btn-block"
                      onClick={() => {
                        onApplyPreset(preset);
                        onClose();
                      }}
                    >
                      <Play size={14} /> Выбрать тренировку
                    </button>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 10 }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--ink-muted)',
                  marginBottom: 5,
                }}
              >
                Название тренировки
              </label>
              <input
                type="text"
                className="lg-input"
                placeholder="Например: День А - Грудь и спина"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
              />
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
                  Упражнения в пресете ({draftExercises.length})
                </span>
              </div>

              {draftExercises.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                  {draftExercises.map((item, idx) => {
                    const ex = exerciseMap.get(item.exerciseId);
                    if (!ex) return null;
                    const meta = MUSCLE_META_MAP[ex.muscleGroup];

                    return (
                      <div
                        key={item.id}
                        className="lg-card-subtle"
                        style={{
                          padding: '9px 10px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <ExerciseIllustration
                          illustration={ex.illustration}
                          muscleGroup={ex.muscleGroup}
                          size={44}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 13.5,
                              fontWeight: 700,
                              color: 'var(--ink-primary)',
                              lineHeight: 1.25,
                            }}
                          >
                            {ex.name}
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              marginTop: 5,
                            }}
                          >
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

                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <button
                                type="button"
                                className="stepper-micro"
                                style={{ width: 24, height: 24, fontSize: 13 }}
                                onClick={() => updateDraftSetCount(item.id, -1)}
                                aria-label="Уменьшить подходы"
                              >
                                -
                              </button>
                              <span
                                className="tabular"
                                style={{
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: 'var(--ink-secondary)',
                                  minWidth: 46,
                                  textAlign: 'center',
                                }}
                              >
                                {item.defaultSetsCount} подх.
                              </span>
                              <button
                                type="button"
                                className="stepper-micro"
                                style={{ width: 24, height: 24, fontSize: 13 }}
                                onClick={() => updateDraftSetCount(item.id, 1)}
                                aria-label="Увеличить подходы"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
                          <div style={{ display: 'flex', gap: 3 }}>
                            <button
                              type="button"
                              className="stepper-micro"
                              style={{ width: 26, height: 26 }}
                              disabled={idx === 0}
                              onClick={() => moveDraftItem(idx, -1)}
                              aria-label="Переместить выше"
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              className="stepper-micro"
                              style={{ width: 26, height: 26 }}
                              disabled={idx === draftExercises.length - 1}
                              onClick={() => moveDraftItem(idx, 1)}
                              aria-label="Переместить ниже"
                            >
                              <ArrowDown size={13} />
                            </button>
                            <button
                              type="button"
                              className="stepper-micro"
                              style={{ width: 26, height: 26, color: '#b54558' }}
                              onClick={() => removeDraftItem(item.id)}
                              aria-label="Убрать упражнение"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                className="lg-btn lg-btn-sm lg-btn-block"
                onClick={() => setPickerOpen(true)}
              >
                <Plus size={15} /> Добавить упражнения в пресет
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      <ExercisePickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        allExercises={allExercises}
        workouts={workouts}
        activeDate={activeDate}
        alreadyAddedIds={draftExercises.map((e) => e.exerciseId)}
        onAddExercises={handleAddExercisesToDraft}
        onCreateCustomExercise={onCreateCustomExercise}
        title="Упражнения для пресета"
        confirmLabel="В пресет"
        zIndex={120}
      />
    </>
  );
};
