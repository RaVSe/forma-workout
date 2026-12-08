import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Check,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Flame,
  Scale,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type { AppData, ExerciseDefinition } from '../types/workout';
import { MUSCLE_META_MAP } from '../data/muscleMeta';
import { ExerciseIllustration } from './ExerciseIllustration';
import { WeightChart } from './WeightChart';
import { ExerciseProgressChart } from './ExerciseProgressChart';
import { ExerciseProgressSheet } from './ExerciseProgressSheet';
import {
  formatWeight,
  generateAIExportMarkdown,
  getBiggestProgressList,
  getLoggedExercises,
  getPersonalRecords,
  getTopExercises,
  getWeightAnalytics,
} from '../utils/analytics';
import { formatRussianDate, getTodayKey } from '../utils/date';
import { copyTextToClipboard, triggerFileDownload } from '../utils/storage';

interface ReportsViewProps {
  isActive: boolean;
  data: AppData;
  allExercises: ExerciseDefinition[];
  onNotify: (message: string) => void;
}

const ReportsViewInner: React.FC<ReportsViewProps> = ({
  data,
  allExercises,
  onNotify,
}) => {
  const todayKey = getTodayKey();
  const [copiedAI, setCopiedAI] = useState(false);
  const [showAIPreview, setShowAIPreview] = useState(false);
  const [selectedChartExId, setSelectedChartExId] = useState<string | null>(null);
  const [modalExercise, setModalExercise] = useState<ExerciseDefinition | null>(null);

  const exerciseMap = useMemo(
    () => new Map(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  const weightStats = useMemo(
    () => getWeightAnalytics(data.weightLogs, data.profile.heightCm, todayKey),
    [data.weightLogs, data.profile.heightCm, todayKey]
  );

  const loggedExercises = useMemo(
    () => getLoggedExercises(data.workouts, exerciseMap),
    [data.workouts, exerciseMap]
  );

  const activeChartExercise = useMemo(() => {
    if (loggedExercises.length === 0) return null;
    if (selectedChartExId) {
      const found = loggedExercises.find((i) => i.exercise.id === selectedChartExId);
      if (found) return found.exercise;
    }
    return loggedExercises[0].exercise;
  }, [loggedExercises, selectedChartExId]);

  const top3 = useMemo(
    () => getTopExercises(data.workouts, exerciseMap, 3),
    [data.workouts, exerciseMap]
  );

  const progressList = useMemo(
    () => getBiggestProgressList(data.workouts, exerciseMap),
    [data.workouts, exerciseMap]
  );

  const personalRecords = useMemo(
    () => getPersonalRecords(data.workouts, exerciseMap),
    [data.workouts, exerciseMap]
  );

  // Lazy AI markdown preview: NEVER compute during normal taps or tab switches
  const previewMarkdown = useMemo(
    () => (showAIPreview ? generateAIExportMarkdown(data, allExercises, todayKey) : ''),
    [showAIPreview, data, allExercises, todayKey]
  );

  const totalWorkouts = data.workouts.filter((w) => w.exercises.length > 0).length;

  const formatWeightDelta = (delta: number | null) => {
    if (delta === null) return { text: '-', color: 'var(--ink-muted)', sub: 'мало замеров' };
    if (delta < 0) {
      return {
        text: `-${formatWeight(Math.abs(delta))} кг`,
        color: '#217354',
        sub: 'сброшено',
      };
    }
    if (delta > 0) {
      return {
        text: `+${formatWeight(delta)} кг`,
        color: '#b06443',
        sub: 'прибавка',
      };
    }
    return { text: '0 кг', color: 'var(--ink-secondary)', sub: 'без изменений' };
  };

  const dTotal = formatWeightDelta(weightStats.totalDeltaKg);
  const dWeek = formatWeightDelta(weightStats.weekDeltaKg);
  const dMonth = formatWeightDelta(weightStats.monthDeltaKg);

  const handleDownloadAI = async () => {
    try {
      const md = generateAIExportMarkdown(data, allExercises, todayKey);
      const mode = await triggerFileDownload(
        md,
        `forma-ai-report-${todayKey}.md`,
        'text/markdown;charset=utf-8',
        'Отчет тренировок Forma для ИИ'
      );
      onNotify(mode === 'shared' ? 'Файл готов к отправке' : 'Отчет для ИИ скачан (.md)');
    } catch {
      onNotify('Не удалось выгрузить файл');
    }
  };

  const handleCopyAI = async () => {
    const md = generateAIExportMarkdown(data, allExercises, todayKey);
    const ok = await copyTextToClipboard(md);
    if (ok) {
      setCopiedAI(true);
      onNotify('Данные скопированы');
      setTimeout(() => setCopiedAI(false), 2200);
    } else {
      onNotify('Не удалось скопировать');
    }
  };

  const topBreakthrough = progressList[0] ?? null;

  return (
    <div className="page-content">
      {/* Weight Loss & Trend */}
      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <Scale size={17} style={{ color: 'var(--pastel-mint-deep)' }} />
            Динамика веса
          </h2>
          {weightStats.currentWeight !== null && (
            <span
              className="lg-badge tabular"
              style={{ background: 'var(--pastel-mint)', color: 'var(--pastel-mint-deep)' }}
            >
              {formatWeight(weightStats.currentWeight)} кг
            </span>
          )}
        </div>

        <div className="metrics-grid-3" style={{ marginBottom: 14 }}>
          <div className="metric-tile">
            <span className="metric-label">С начала</span>
            <span className="metric-value" style={{ color: dTotal.color, fontSize: 17 }}>
              {dTotal.text}
            </span>
            <span className="metric-sub">{dTotal.sub}</span>
          </div>
          <div className="metric-tile">
            <span className="metric-label">За неделю</span>
            <span className="metric-value" style={{ color: dWeek.color, fontSize: 17 }}>
              {dWeek.text}
            </span>
            <span className="metric-sub">{dWeek.sub}</span>
          </div>
          <div className="metric-tile">
            <span className="metric-label">За месяц</span>
            <span className="metric-value" style={{ color: dMonth.color, fontSize: 17 }}>
              {dMonth.text}
            </span>
            <span className="metric-sub">{dMonth.sub}</span>
          </div>
        </div>

        <WeightChart logs={data.weightLogs} />
      </section>

      {/* Per-Exercise Progress Charts */}
      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <BarChart3 size={17} style={{ color: 'var(--pastel-sky-deep)' }} />
            Прогресс по упражнениям
          </h2>
          {activeChartExercise && (
            <button
              type="button"
              className="lg-btn lg-btn-xs"
              onClick={() => setModalExercise(activeChartExercise)}
            >
              История
            </button>
          )}
        </div>

        {loggedExercises.length === 0 || !activeChartExercise ? (
          <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', textAlign: 'center', padding: '14px 0' }}>
            Запишите тренировку, чтобы увидеть графики по упражнениям
          </div>
        ) : (
          <>
            {/* Scrollable Exercise Selector Chips */}
            <div className="chip-scroll" style={{ marginBottom: 10 }}>
              {loggedExercises.map(({ exercise }) => {
                const isActive = exercise.id === activeChartExercise.id;
                return (
                  <button
                    key={exercise.id}
                    type="button"
                    className={`lg-chip ${isActive ? 'active' : ''}`}
                    style={{ padding: '4px 11px 4px 5px', gap: 7 }}
                    onClick={() => setSelectedChartExId(exercise.id)}
                  >
                    <ExerciseIllustration
                      illustration={exercise.illustration}
                      muscleGroup={exercise.muscleGroup}
                      size={26}
                    />
                    <span
                      style={{
                        maxWidth: 165,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {exercise.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <ExerciseProgressChart
              exercise={activeChartExercise}
              workouts={data.workouts}
              showHistoryList={false}
            />
          </>
        )}
      </section>

      {/* Top 3 Exercises (tappable to open exercise stats modal) */}
      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <Flame size={17} style={{ color: 'var(--pastel-peach-deep)' }} />
            Топ-3 упражнения
          </h2>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600 }}>
            Тренировок: {totalWorkouts}
          </span>
        </div>

        {top3.length === 0 ? (
          <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', textAlign: 'center', padding: '14px 0' }}>
            Данных пока нет
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {top3.map((item, idx) => {
              const medalColors = [
                { bg: '#FBF2DB', text: '#9A6C1B' },
                { bg: '#EBF1F8', text: '#51657F' },
                { bg: '#FCEBE2', text: '#A85F3E' },
              ][idx];

              return (
                <button
                  key={item.exercise.id}
                  type="button"
                  onClick={() => setModalExercise(item.exercise)}
                  className="lg-card-subtle"
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 11,
                  }}
                >
                  <div
                    className="tabular"
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 10,
                      background: medalColors.bg,
                      color: medalColors.text,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <ExerciseIllustration
                    illustration={item.exercise.illustration}
                    muscleGroup={item.exercise.muscleGroup}
                    size={46}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 750,
                        color: 'var(--ink-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.exercise.name}
                    </div>
                    <div className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                      {item.sessionCount} трен. · {item.totalSets} подх.
                      {item.recordWeight > 0 && (
                        <span style={{ color: '#8f641c', fontWeight: 700 }}>
                          {' '}
                          · Рекорд {formatWeight(item.recordWeight)} кг × {item.recordReps}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={15} style={{ color: 'var(--ink-subtle)', flexShrink: 0 }} />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Biggest Progress */}
      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <TrendingUp size={17} style={{ color: 'var(--pastel-lavender-deep)' }} />
            Наибольший успех
          </h2>
        </div>

        {!topBreakthrough ? (
          <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', textAlign: 'center', padding: '14px 0' }}>
            Нужно минимум 2 тренировки с ростом веса
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              onClick={() => setModalExercise(topBreakthrough.exercise)}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: 14,
                borderRadius: 20,
                background:
                  'linear-gradient(140deg, rgba(235, 229, 255, 0.72) 0%, rgba(220, 244, 234, 0.72) 100%)',
                border: '1px solid #ffffff',
                boxShadow: 'inset 0 1.5px 1px rgba(255,255,255,0.95)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <ExerciseIllustration
                illustration={topBreakthrough.exercise.illustration}
                muscleGroup={topBreakthrough.exercise.muscleGroup}
                size={54}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    fontWeight: 750,
                    color: '#5a46a3',
                    marginBottom: 2,
                  }}
                >
                  <Sparkles size={12} /> Лидер прогресса
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink-primary)' }}>
                  {topBreakthrough.exercise.name}
                </div>
                <div className="tabular" style={{ fontSize: 13, fontWeight: 700, color: '#217354', marginTop: 3 }}>
                  {topBreakthrough.firstMaxWeight > 0
                    ? `${formatWeight(topBreakthrough.firstMaxWeight)} кг -> ${formatWeight(topBreakthrough.currentMaxWeight)} кг (+${formatWeight(topBreakthrough.weightGainKg)} кг / +${topBreakthrough.percentGain}%)`
                    : `+${topBreakthrough.weightGainKg} повт. (+${topBreakthrough.percentGain}%)`}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  За {topBreakthrough.sessionsCount} трен. · лучший подход:{' '}
                  {topBreakthrough.currentMaxWeight > 0
                    ? `${formatWeight(topBreakthrough.currentMaxWeight)} кг × ${topBreakthrough.bestRepsAtCurrent}`
                    : `${topBreakthrough.bestRepsAtCurrent} повт.`}
                </div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
            </button>

            {progressList.slice(1, 4).map((item) => (
              <button
                key={item.exercise.id}
                type="button"
                onClick={() => setModalExercise(item.exercise)}
                className="lg-card-subtle"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '9px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.exercise.name}
                  </div>
                  <div className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {item.firstMaxWeight > 0
                      ? `${formatWeight(item.firstMaxWeight)} -> ${formatWeight(item.currentMaxWeight)} кг`
                      : `Макс. ${item.bestRepsAtCurrent} повт.`}
                  </div>
                </div>
                <span
                  className="lg-badge tabular"
                  style={{
                    background: 'var(--pastel-mint)',
                    color: 'var(--pastel-mint-deep)',
                    flexShrink: 0,
                  }}
                >
                  +{item.percentGain}%
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Personal Records */}
      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <Trophy size={17} style={{ color: 'var(--pastel-amber-deep)' }} />
            Личные рекорды
          </h2>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600 }}>
            {personalRecords.length} упр.
          </span>
        </div>

        {personalRecords.length === 0 ? (
          <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', textAlign: 'center', padding: '14px 0' }}>
            Рекордов пока нет
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {personalRecords.slice(0, 8).map((pr) => {
              const meta = MUSCLE_META_MAP[pr.exercise.muscleGroup];
              return (
                <button
                  key={pr.exercise.id}
                  type="button"
                  onClick={() => setModalExercise(pr.exercise)}
                  className="lg-card-subtle"
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '9px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <ExerciseIllustration
                    illustration={pr.exercise.illustration}
                    muscleGroup={pr.exercise.muscleGroup}
                    size={42}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {pr.exercise.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      {meta.shortLabel} · {formatRussianDate(pr.recordDate)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div
                      className="tabular"
                      style={{ fontSize: 14, fontWeight: 800, color: '#8f641c' }}
                    >
                      {pr.recordWeight > 0
                        ? `${formatWeight(pr.recordWeight)} кг × ${pr.recordReps}`
                        : `${pr.recordReps} повт.`}
                    </div>
                    {pr.estimated1RM > 0 && (
                      <div className="tabular" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                        1ПМ ~ {formatWeight(pr.estimated1RM)} кг
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* AI Export */}
      <section
        className="lg-card"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.92) 0%, rgba(232, 241, 255, 0.72) 100%)',
        }}
      >
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">
            <Award size={17} style={{ color: 'var(--pastel-sky-deep)' }} />
            Экспорт для ИИ
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
          <button
            type="button"
            className="lg-btn lg-btn-primary"
            style={{ padding: '0 12px', fontSize: 13.5 }}
            onClick={handleDownloadAI}
          >
            <Download size={15} /> Скачать .md
          </button>
          <button
            type="button"
            className="lg-btn lg-btn-mint"
            style={{ padding: '0 12px', fontSize: 13.5 }}
            onClick={handleCopyAI}
          >
            {copiedAI ? <Check size={15} /> : <Copy size={15} />}
            {copiedAI ? 'Скопировано' : 'Скопировать'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAIPreview((v) => !v)}
          style={{
            marginTop: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 12,
            fontWeight: 650,
            color: 'var(--ink-muted)',
          }}
        >
          <Eye size={13} /> {showAIPreview ? 'Скрыть предпросмотр' : 'Посмотреть текст файла'}
        </button>

        {showAIPreview && (
          <pre
            style={{
              marginTop: 10,
              padding: 12,
              borderRadius: 16,
              background: 'rgba(255,255,255,0.84)',
              border: '1px solid rgba(148,163,184,0.2)',
              fontSize: 11,
              lineHeight: 1.45,
              maxHeight: 240,
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              color: 'var(--ink-secondary)',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            }}
          >
            {previewMarkdown}
          </pre>
        )}
      </section>

      <ExerciseProgressSheet
        exercise={modalExercise}
        workouts={data.workouts}
        onClose={() => setModalExercise(null)}
      />
    </div>
  );
};

export const ReportsView = React.memo(
  ReportsViewInner,
  (prev, next) => !prev.isActive && !next.isActive
);
