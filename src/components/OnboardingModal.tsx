import React, { useState } from 'react';
import { ArrowRight, Dumbbell, Sparkles } from 'lucide-react';

interface OnboardingModalProps {
  onCompletePersonal: (params: {
    name: string;
    heightCm: number;
    weightKg: number | null;
  }) => void;
  onStartDemo: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onCompletePersonal,
  onStartDemo,
}) => {
  const [name, setName] = useState('');
  const [heightCm, setHeightCm] = useState('178');
  const [weightKg, setWeightKg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedHeight = parseInt(heightCm, 10);
    if (isNaN(parsedHeight) || parsedHeight < 100 || parsedHeight > 250) return;
    const parsedWeight = parseFloat(weightKg.replace(',', '.'));
    onCompletePersonal({
      name: name.trim(),
      heightCm: parsedHeight,
      weightKg: !isNaN(parsedWeight) && parsedWeight >= 30 ? Math.round(parsedWeight * 10) / 10 : null,
    });
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        position: 'relative',
        zIndex: 2,
      }}
    >
      <div className="lg-card" style={{ width: '100%', maxWidth: 420, padding: 24 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            className="brand-dot"
            style={{
              width: 58,
              height: 58,
              borderRadius: 20,
              margin: '0 auto 12px',
            }}
          >
            <Dumbbell size={26} strokeWidth={2} color="#2f4d78" />
          </div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em' }}>
            Forma
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.45 }}>
            Укажите рост один раз, затем можно сразу переходить к тренировкам.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 5 }}>
              Ваш рост (см) *
            </label>
            <input
              type="number"
              inputMode="numeric"
              className="lg-input tabular"
              placeholder="180"
              min={100}
              max={250}
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                Вес (кг)
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                className="lg-input tabular"
                placeholder="82.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                Имя
              </label>
              <input
                type="text"
                className="lg-input"
                placeholder="Необязательно"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="lg-btn lg-btn-primary lg-btn-block"
            style={{ marginTop: 6, height: 50, fontSize: 15 }}
          >
            Начать дневник <ArrowRight size={17} />
          </button>
        </form>

        <div className="divider-soft" style={{ margin: '16px 0' }} />

        <button
          type="button"
          className="lg-btn lg-btn-block"
          style={{ height: 44, fontSize: 13.5, color: 'var(--ink-secondary)' }}
          onClick={onStartDemo}
        >
          <Sparkles size={15} style={{ color: 'var(--pastel-lavender-deep)' }} />
          Посмотреть готовый пример (6 недель)
        </button>
      </div>
    </div>
  );
};
