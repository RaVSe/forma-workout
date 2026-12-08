import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  Plus,
  Ruler,
  Scale,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AppData, UserProfile, WeightEntry } from '../types/workout';
import { WeightChart } from './WeightChart';
import { formatWeight, getWeightAnalytics } from '../utils/analytics';
import { pushBackHandler } from '../utils/backHandler';
import { formatRussianDate, getTodayKey } from '../utils/date';
import { parseImportedBackup, triggerFileDownload, uid } from '../utils/storage';

interface BodyProfileViewProps {
  isActive: boolean;
  data: AppData;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onAddWeightLog: (entry: WeightEntry) => void;
  onUpdateWeightLog: (entry: WeightEntry) => void;
  onDeleteWeightLog: (id: string) => void;
  onImportBackup: (imported: AppData) => void;
  onResetToFresh: () => void;
  onLoadDemo: () => void;
  onNotify: (msg: string) => void;
}

const BodyProfileViewInner: React.FC<BodyProfileViewProps> = ({
  isActive,
  data,
  onUpdateProfile,
  onAddWeightLog,
  onUpdateWeightLog,
  onDeleteWeightLog,
  onImportBackup,
  onResetToFresh,
  onLoadDemo,
  onNotify,
}) => {
  const todayKey = getTodayKey();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(data.profile.name);
  const [heightInput, setHeightInput] = useState(
    data.profile.heightCm ? String(data.profile.heightCm) : ''
  );
  const [goalInput, setGoalInput] = useState(
    data.profile.goalWeightKg ? String(data.profile.goalWeightKg) : ''
  );

  const [newWeight, setNewWeight] = useState('');
  const [newDate, setNewDate] = useState(todayKey);
  const [newNote, setNewNote] = useState('');

  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editLogWeight, setEditLogWeight] = useState('');
  const [editLogDate, setEditLogDate] = useState('');
  const [editLogNote, setEditLogNote] = useState('');

  useEffect(() => {
    if (!isActive || (!editingProfile && !editingLogId)) return;
    return pushBackHandler(() => {
      if (editingLogId) {
        setEditingLogId(null);
        return true;
      }
      if (editingProfile) {
        setEditingProfile(false);
        return true;
      }
      return false;
    });
  }, [isActive, editingProfile, editingLogId]);

  const weightStats = useMemo(
    () => getWeightAnalytics(data.weightLogs, data.profile.heightCm, todayKey),
    [data.weightLogs, data.profile.heightCm, todayKey]
  );

  const logsDesc = useMemo(
    () => [...weightStats.sortedLogs].reverse(),
    [weightStats.sortedLogs]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseInt(heightInput, 10);
    const g = parseFloat(goalInput.replace(',', '.'));
    onUpdateProfile({
      name: nameInput.trim(),
      heightCm: h >= 100 && h <= 250 ? h : data.profile.heightCm,
      goalWeightKg: !isNaN(g) && g >= 30 && g <= 250 ? Math.round(g * 10) / 10 : null,
    });
    setEditingProfile(false);
    onNotify('Параметры обновлены');
  };

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newWeight.replace(',', '.'));
    if (isNaN(parsed) || parsed < 25 || parsed > 300) {
      onNotify('Введите корректный вес');
      return;
    }
    onAddWeightLog({
      id: uid('weight'),
      date: newDate || todayKey,
      weightKg: Math.round(parsed * 10) / 10,
      note: newNote.trim() || undefined,
    });
    setNewWeight('');
    setNewNote('');
    setNewDate(todayKey);
    onNotify('Замер сохранен');
  };

  const startEditLog = (entry: WeightEntry) => {
    setEditingLogId(entry.id);
    setEditLogWeight(String(entry.weightKg));
    setEditLogDate(entry.date);
    setEditLogNote(entry.note ?? '');
  };

  const handleSaveEditLog = (id: string) => {
    const parsed = parseFloat(editLogWeight.replace(',', '.'));
    if (isNaN(parsed) || parsed < 25 || parsed > 300) return;
    onUpdateWeightLog({
      id,
      date: editLogDate || todayKey,
      weightKg: Math.round(parsed * 10) / 10,
      note: editLogNote.trim() || undefined,
    });
    setEditingLogId(null);
    onNotify('Замер обновлен');
  };

  const handleExportBackup = async () => {
    try {
      const mode = await triggerFileDownload(
        JSON.stringify(data, null, 2),
        `forma-backup-${todayKey}.json`,
        'application/json',
        'Резервная копия Forma'
      );
      onNotify(mode === 'shared' ? 'Резервная копия готова к отправке' : 'Резервная копия сохранена');
    } catch {
      onNotify('Не удалось сохранить копию');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const imported = parseImportedBackup(String(reader.result ?? ''));
      if (imported) {
        onImportBackup(imported);
        onNotify('Данные восстановлены');
      } else {
        onNotify('Неверный формат файла');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="page-content">
      {data.profile.isDemoData && (
        <div
          className="lg-card"
          style={{
            padding: 13,
            background:
              'linear-gradient(140deg, rgba(253, 236, 226, 0.85), rgba(235, 229, 255, 0.78))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <strong style={{ fontSize: 13 }}>Открыт пример с данными</strong>
          <button
            type="button"
            className="lg-btn lg-btn-peach lg-btn-xs"
            onClick={onResetToFresh}
            style={{ flexShrink: 0 }}
          >
            Начать свой
          </button>
        </div>
      )}

      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <Ruler size={17} style={{ color: 'var(--pastel-sky-deep)' }} />
            Параметры
          </h2>
          {!editingProfile && (
            <button
              type="button"
              className="lg-btn lg-btn-xs"
              onClick={() => {
                setNameInput(data.profile.name);
                setHeightInput(data.profile.heightCm ? String(data.profile.heightCm) : '');
                setGoalInput(data.profile.goalWeightKg ? String(data.profile.goalWeightKg) : '');
                setEditingProfile(true);
              }}
            >
              <Edit3 size={12} /> Изменить
            </button>
          )}
        </div>

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)', marginBottom: 4 }}>
                Имя
              </label>
              <input
                type="text"
                className="lg-input"
                placeholder="Ваше имя"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)', marginBottom: 4 }}>
                  Рост (см)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="lg-input tabular"
                  placeholder="180"
                  min={100}
                  max={250}
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)', marginBottom: 4 }}>
                  Цель (кг)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  className="lg-input tabular"
                  placeholder="78"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button type="submit" className="lg-btn lg-btn-primary lg-btn-sm" style={{ flex: 1 }}>
                <Check size={15} /> Сохранить
              </button>
              <button
                type="button"
                className="lg-btn lg-btn-sm"
                onClick={() => setEditingProfile(false)}
              >
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <div className="metrics-grid-3">
            <div className="metric-tile">
              <span className="metric-label">Рост</span>
              <span className="metric-value">
                {data.profile.heightCm ? `${data.profile.heightCm} см` : '-'}
              </span>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Вес</span>
              <span className="metric-value">
                {weightStats.currentWeight !== null
                  ? `${formatWeight(weightStats.currentWeight)} кг`
                  : '-'}
              </span>
              {data.profile.goalWeightKg && (
                <span className="metric-sub">цель {formatWeight(data.profile.goalWeightKg)} кг</span>
              )}
            </div>
            <div className="metric-tile">
              <span className="metric-label">ИМТ</span>
              <span className="metric-value">{weightStats.bmi ?? '-'}</span>
              <span className="metric-sub">{weightStats.bmiLabel}</span>
            </div>
          </div>
        )}
      </section>

      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">
            <Scale size={17} style={{ color: 'var(--pastel-mint-deep)' }} />
            Замер веса
          </h2>
        </div>

        <form onSubmit={handleAddWeight} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)', marginBottom: 4 }}>
                Вес (кг)
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="25"
                max="300"
                className="lg-input tabular"
                placeholder={
                  weightStats.currentWeight ? formatWeight(weightStats.currentWeight) : '82.5'
                }
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 650, color: 'var(--ink-muted)', marginBottom: 4 }}>
                Дата
              </label>
              <input
                type="date"
                className="lg-input tabular"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
              />
            </div>
          </div>

          <input
            type="text"
            className="lg-input"
            placeholder="Комментарий (необязательно)"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
          />

          <button type="submit" className="lg-btn lg-btn-mint lg-btn-block">
            <Plus size={17} /> Записать вес
          </button>
        </form>
      </section>

      <section className="lg-card">
        <div className="section-header">
          <h2 className="section-title">История веса</h2>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600 }}>
            {logsDesc.length} зап.
          </span>
        </div>

        {logsDesc.length >= 2 && (
          <div style={{ marginBottom: 12 }}>
            <WeightChart logs={data.weightLogs} height={134} />
          </div>
        )}

        {logsDesc.length === 0 ? (
          <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', textAlign: 'center', padding: '12px 0' }}>
            Замеров пока нет
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {logsDesc.map((entry, idx) => {
              const prevEntry = logsDesc[idx + 1];
              const delta = prevEntry
                ? Math.round((entry.weightKg - prevEntry.weightKg) * 10) / 10
                : null;
              const isEditing = editingLogId === entry.id;

              if (isEditing) {
                return (
                  <div
                    key={entry.id}
                    className="lg-card-subtle"
                    style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        type="number"
                        step="0.1"
                        inputMode="decimal"
                        className="lg-input tabular"
                        style={{ height: 38 }}
                        value={editLogWeight}
                        onChange={(e) => setEditLogWeight(e.target.value)}
                      />
                      <input
                        type="date"
                        className="lg-input tabular"
                        style={{ height: 38 }}
                        value={editLogDate}
                        onChange={(e) => setEditLogDate(e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      className="lg-input"
                      style={{ height: 36, fontSize: 13 }}
                      placeholder="Комментарий"
                      value={editLogNote}
                      onChange={(e) => setEditLogNote(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="lg-btn lg-btn-primary lg-btn-xs"
                        style={{ flex: 1 }}
                        onClick={() => handleSaveEditLog(entry.id)}
                      >
                        <Check size={13} /> Сохранить
                      </button>
                      <button
                        type="button"
                        className="lg-btn lg-btn-xs"
                        onClick={() => setEditingLogId(null)}
                      >
                        <X size={13} /> Отмена
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={entry.id}
                  className="lg-card-subtle"
                  style={{
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong className="tabular" style={{ fontSize: 15.5 }}>
                        {formatWeight(entry.weightKg)} кг
                      </strong>
                      {delta !== null && delta !== 0 && (
                        <span
                          className="lg-badge tabular"
                          style={{
                            fontSize: 11,
                            background: delta < 0 ? 'var(--pastel-mint)' : 'var(--pastel-peach)',
                            color: delta < 0 ? 'var(--pastel-mint-deep)' : 'var(--pastel-peach-deep)',
                          }}
                        >
                          {delta > 0 ? `+${formatWeight(delta)}` : `-${formatWeight(Math.abs(delta))}`} кг
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                      {formatRussianDate(entry.date, true)}
                      {entry.note ? ` · ${entry.note}` : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="lg-btn lg-btn-icon-sm"
                      aria-label="Редактировать замер"
                      onClick={() => startEditLog(entry)}
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      type="button"
                      className="lg-btn lg-btn-icon-sm"
                      aria-label="Удалить замер"
                      onClick={() => onDeleteWeightLog(entry.id)}
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="lg-card">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title" style={{ fontSize: 14.5 }}>
            Резервная копия
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button type="button" className="lg-btn lg-btn-sm" onClick={handleExportBackup}>
            <Download size={14} /> Сохранить (.json)
          </button>
          <button
            type="button"
            className="lg-btn lg-btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} /> Загрузить
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>

        {!data.profile.isDemoData && data.workouts.length === 0 && (
          <button
            type="button"
            className="lg-btn lg-btn-sm lg-btn-block"
            style={{ marginTop: 8, color: 'var(--pastel-lavender-deep)' }}
            onClick={onLoadDemo}
          >
            <Sparkles size={14} /> Загрузить пример на 6 недель
          </button>
        )}
      </section>

      <div
        style={{
          textAlign: 'center',
          fontSize: 11.5,
          color: 'var(--ink-subtle)',
          padding: '2px 0 6px',
        }}
      >
        Exercise data by{' '}
        <a
          href="https://repdb.co"
          target="_blank"
          rel="noopener noreferrer nofollow"
          style={{ color: 'var(--ink-muted)', textDecoration: 'none', fontWeight: 650 }}
        >
          RepDB (repdb.co)
        </a>
      </div>
    </div>
  );
};

export const BodyProfileView = React.memo(
  BodyProfileViewInner,
  (prev, next) => !prev.isActive && !next.isActive
);
