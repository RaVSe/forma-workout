import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type {
  EquipmentType,
  ExerciseDefinition,
  MuscleGroup,
  WorkoutSession,
} from '../types/workout';
import { EQUIPMENT_LABELS, EQUIPMENT_LIST, MUSCLE_GROUPS, MUSCLE_META_MAP } from '../data/muscleMeta';
import { BottomSheet } from './BottomSheet';
import { ExerciseIllustration } from './ExerciseIllustration';
import { formatWeight, getExerciseHistory, getSetSummaryString } from '../utils/analytics';
import { pushBackHandler } from '../utils/backHandler';
import { uid } from '../utils/storage';

interface ExercisePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  allExercises: ExerciseDefinition[];
  workouts: WorkoutSession[];
  activeDate: string;
  alreadyAddedIds: string[];
  onAddExercises: (exerciseIds: string[]) => void;
  onCreateCustomExercise: (exercise: ExerciseDefinition) => void;
  title?: string;
  confirmLabel?: string;
  zIndex?: number;
}

const DEFAULT_ILLUSTRATION_BY_MUSCLE: Record<MuscleGroup, string> = {
  chest: 'chest_barbell_bench',
  back: 'back_lat_pulldown_wide',
  legs: 'legs_barbell_squat',
  glutes: 'glutes_barbell_hip_thrust',
  shoulders: 'shoulders_ohp_barbell',
  biceps: 'biceps_dumbbell_curl',
  triceps: 'triceps_rope_pushdown',
  core: 'core_machine_crunch',
  calves_forearms: 'calves_standing_raise',
  cardio: 'cardio_treadmill_run',
};

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  isOpen,
  onClose,
  allExercises,
  workouts,
  activeDate,
  alreadyAddedIds,
  onAddExercises,
  onCreateCustomExercise,
  title = 'Упражнения',
  confirmLabel = 'Добавить',
  zIndex = 105,
}) => {
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all' | 'recent'>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentType | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [creatingCustom, setCreatingCustom] = useState(false);

  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>('chest');
  const [customEquipment, setCustomEquipment] = useState<EquipmentType>('dumbbell');

  useEffect(() => {
    if (!isOpen || !creatingCustom) return;
    return pushBackHandler(() => {
      setCreatingCustom(false);
      return true;
    });
  }, [isOpen, creatingCustom]);

  const historyMap = useMemo(() => {
    if (!isOpen) return new Map<string, ReturnType<typeof getExerciseHistory>>();
    const seenIds = new Set<string>();
    for (const w of workouts) {
      for (const e of w.exercises) seenIds.add(e.exerciseId);
    }
    const map = new Map<string, ReturnType<typeof getExerciseHistory>>();
    for (const id of seenIds) {
      const h = getExerciseHistory(id, workouts, activeDate);
      if (h.sessionCount > 0) map.set(id, h);
    }
    return map;
  }, [isOpen, workouts, activeDate]);

  const recentIds = useMemo(() => {
    const map = new Map<string, string>();
    for (const w of workouts) {
      for (const e of w.exercises) {
        const prev = map.get(e.exerciseId);
        if (!prev || w.date > prev) {
          map.set(e.exerciseId, w.date);
        }
      }
    }
    return [...map.entries()]
      .sort((a, b) => b[1].localeCompare(a[1]))
      .map(([id]) => id);
  }, [workouts]);

  const filteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\u0451/g, 'е');

    let list = allExercises;

    if (muscleFilter === 'recent') {
      const recentSet = new Set(recentIds);
      list = list
        .filter((e) => recentSet.has(e.id))
        .sort((a, b) => recentIds.indexOf(a.id) - recentIds.indexOf(b.id));
    } else if (muscleFilter !== 'all') {
      list = list.filter((e) => e.muscleGroup === muscleFilter);
    }

    if (equipmentFilter !== 'all') {
      list = list.filter((e) => e.equipment === equipmentFilter);
    }

    if (q) {
      const terms = q.split(/\s+/).filter(Boolean);
      list = list.filter((e) => {
        const muscleLabel = MUSCLE_META_MAP[e.muscleGroup]?.label.toLowerCase() ?? '';
        const eqLabel = EQUIPMENT_LABELS[e.equipment]?.toLowerCase() ?? '';
        const haystack = [
          e.name,
          ...e.aliases,
          e.targetMuscles,
          muscleLabel,
          eqLabel,
        ]
          .join(' ')
          .toLowerCase()
          .replace(/\u0451/g, 'е');
        return terms.every((t) => haystack.includes(t));
      });
    }

    if (!q && muscleFilter === 'all' && equipmentFilter === 'all' && recentIds.length > 0) {
      const recentSet = new Set(recentIds);
      return [...list].sort((a, b) => {
        const aRec = recentSet.has(a.id) ? 0 : 1;
        const bRec = recentSet.has(b.id) ? 0 : 1;
        if (aRec !== bRec) return aRec - bRec;
        return 0;
      });
    }

    return list;
  }, [allExercises, query, muscleFilter, equipmentFilter, recentIds]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmAdd = () => {
    if (selectedIds.length === 0) return;
    onAddExercises(selectedIds);
    setSelectedIds([]);
    setQuery('');
    onClose();
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const newEx: ExerciseDefinition = {
      id: uid('custom_ex'),
      name: trimmed,
      aliases: [trimmed.toLowerCase()],
      muscleGroup: customMuscle,
      targetMuscles: MUSCLE_META_MAP[customMuscle].label,
      equipment: customEquipment,
      illustration: DEFAULT_ILLUSTRATION_BY_MUSCLE[customMuscle],
      isBodyweight: customEquipment === 'bodyweight',
      isCardio: customMuscle === 'cardio',
      isCustom: true,
    };
    onCreateCustomExercise(newEx);
    setSelectedIds((prev) => [...prev, newEx.id]);
    setCustomName('');
    setCreatingCustom(false);
    setQuery('');
  };

  const sheetHeader = (
    <div className="sheet-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>
          {title}
        </h2>
        {selectedIds.length > 0 && (
          <span
            className="lg-badge tabular"
            style={{ background: 'var(--pastel-sky)', color: 'var(--pastel-sky-deep)' }}
          >
            Выбрано: {selectedIds.length}
          </span>
        )}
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

  const sheetSubHeader = (
    <div style={{ padding: '0 18px 10px', flexShrink: 0 }}>
      <div style={{ position: 'relative', marginBottom: 10 }}>
        <Search
          size={17}
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--ink-muted)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          className="lg-input"
          style={{ paddingLeft: 40, paddingRight: query ? 36 : 14 }}
          placeholder="Поиск: жим, тяга, ноги, пуловер..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Очистить поиск"
            style={{
              position: 'absolute',
              right: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 26,
              height: 26,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ink-muted)',
            }}
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="chip-scroll">
        <button
          type="button"
          className={`lg-chip ${muscleFilter === 'all' ? 'active' : ''}`}
          onClick={() => setMuscleFilter('all')}
        >
          Все
        </button>
        {recentIds.length > 0 && (
          <button
            type="button"
            className={`lg-chip ${muscleFilter === 'recent' ? 'active' : ''}`}
            onClick={() => setMuscleFilter('recent')}
          >
            <Clock size={12} /> Недавние
          </button>
        )}
        {MUSCLE_GROUPS.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`lg-chip ${muscleFilter === m.id ? 'active' : ''}`}
            onClick={() => setMuscleFilter(m.id)}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: m.dotColor,
              }}
            />
            {m.shortLabel}
          </button>
        ))}
      </div>

      <div className="chip-scroll" style={{ paddingTop: 2 }}>
        <button
          type="button"
          className={`lg-chip ${equipmentFilter === 'all' ? 'active' : ''}`}
          style={{ fontSize: 11.5, padding: '4px 10px' }}
          onClick={() => setEquipmentFilter('all')}
        >
          Любой снаряд
        </button>
        {EQUIPMENT_LIST.map((eq) => (
          <button
            key={eq.id}
            type="button"
            className={`lg-chip ${equipmentFilter === eq.id ? 'active' : ''}`}
            style={{ fontSize: 11.5, padding: '4px 10px' }}
            onClick={() => setEquipmentFilter(eq.id)}
          >
            {eq.label}
          </button>
        ))}
      </div>
    </div>
  );

  const sheetFooter =
    selectedIds.length > 0 ? (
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
          className="lg-btn lg-btn-danger"
          style={{ padding: '0 15px', fontSize: 13.5 }}
          onClick={() => setSelectedIds([])}
          aria-label="Сбросить выбранные упражнения"
        >
          <RotateCcw size={15} />
          Сбросить
        </button>
        <button
          type="button"
          className="lg-btn lg-btn-primary"
          style={{ flex: 1 }}
          onClick={handleConfirmAdd}
        >
          <Plus size={18} />
          {confirmLabel} ({selectedIds.length})
        </button>
      </div>
    ) : null;

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={title}
      zIndex={zIndex}
      header={sheetHeader}
      subHeader={sheetSubHeader}
      footer={sheetFooter}
    >
          {creatingCustom ? (
            <form
              onSubmit={handleCreateCustom}
              className="lg-card-subtle"
              style={{
                padding: 14,
                marginBottom: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14 }}>Новое упражнение</strong>
                <button
                  type="button"
                  onClick={() => setCreatingCustom(false)}
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <X size={16} />
                </button>
              </div>
              <input
                type="text"
                className="lg-input"
                placeholder="Название упражнения"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
                autoFocus
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <select
                  className="lg-input"
                  value={customMuscle}
                  onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                  style={{ height: 40, fontSize: 13.5 }}
                >
                  {MUSCLE_GROUPS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <select
                  className="lg-input"
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value as EquipmentType)}
                  style={{ height: 40, fontSize: 13.5 }}
                >
                  {EQUIPMENT_LIST.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.label}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="lg-btn lg-btn-primary lg-btn-sm lg-btn-block">
                <Plus size={15} /> Сохранить и выбрать
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCustomName(query);
                setCreatingCustom(true);
              }}
              className="lg-btn lg-btn-sm lg-btn-block"
              style={{ marginBottom: 12, justifyContent: 'center' }}
            >
              <Sparkles size={14} /> Создать свое упражнение
            </button>
          )}

          {filteredExercises.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: 0, color: 'var(--ink-secondary)', fontWeight: 600 }}>
                Ничего не найдено по запросу «{query}»
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredExercises.map((ex) => {
                const isSelected = selectedIds.includes(ex.id);
                const isAlreadyInWorkout = alreadyAddedIds.includes(ex.id);
                const meta = MUSCLE_META_MAP[ex.muscleGroup];
                const hist = historyMap.get(ex.id);

                return (
                  <button
                    key={ex.id}
                    type="button"
                    className="picker-row"
                    onClick={() => toggleSelect(ex.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 12px',
                      borderRadius: 20,
                      background: isSelected
                        ? 'linear-gradient(145deg, #e1efff, #ece6ff)'
                        : '#ffffff',
                      border: isSelected
                        ? '1px solid rgba(154, 186, 238, 0.72)'
                        : '1px solid rgba(203, 213, 225, 0.45)',
                      boxShadow: isSelected
                        ? '0 3px 10px -5px rgba(86, 128, 204, 0.25)'
                        : 'none',
                    }}
                  >
                    <ExerciseIllustration
                      illustration={ex.illustration}
                      muscleGroup={ex.muscleGroup}
                      size={54}
                    />

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 14.2,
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
                          flexWrap: 'wrap',
                          gap: 6,
                          marginTop: 4,
                        }}
                      >
                        <span
                          className="lg-badge"
                          style={{
                            background: meta.pastelBg,
                            color: meta.accentColor,
                            padding: '2px 7px',
                            fontSize: 11,
                          }}
                        >
                          {meta.shortLabel}
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 500 }}>
                          {EQUIPMENT_LABELS[ex.equipment]}
                        </span>
                        {isAlreadyInWorkout && (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 650,
                              color: 'var(--pastel-mint-deep)',
                            }}
                          >
                            · в тренировке
                          </span>
                        )}
                      </div>

                      {hist && (hist.lastSets.length > 0 || hist.recordWeight > 0) && (
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 6,
                            marginTop: 5,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {hist.lastSets.length > 0 && (
                            <span className="tabular">
                              Прошлый: {getSetSummaryString(hist.lastSets, ex.isCardio)}
                            </span>
                          )}
                          {!ex.isCardio && hist.recordWeight > 0 && (
                            <span
                              className="tabular"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                color: '#9c6c1d',
                              }}
                            >
                              <Trophy size={11} /> {formatWeight(hist.recordWeight)} кг
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isSelected
                          ? 'linear-gradient(145deg, #6b9ce8, #8a7ce0)'
                          : 'rgba(255, 255, 255, 0.85)',
                        border: isSelected ? 'none' : '1.5px solid rgba(148, 163, 184, 0.35)',
                        color: isSelected ? '#ffffff' : 'transparent',
                      }}
                    >
                      <Check size={15} strokeWidth={2.8} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
    </BottomSheet>
  );
};
