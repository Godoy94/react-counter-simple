import { Minus, Plus, Redo2, RotateCcw, Undo2 } from 'lucide-react';
import type { CounterItem } from '../types/counter';
import { getProgressPercent } from '../utils/counterLogic';

interface CounterStageProps {
  counter: CounterItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateConfig: (updates: Partial<Pick<CounterItem, 'name' | 'step' | 'min' | 'max'>>) => void;
}

const STEP_PRESETS = [1, 5, 10, 25];

export function CounterStage({
  counter,
  onIncrement,
  onDecrement,
  onReset,
  onUndo,
  onRedo,
  onUpdateConfig,
}: CounterStageProps) {
  const progress = getProgressPercent(counter);
  const atMin = counter.min !== null && counter.value <= counter.min;
  const atMax = counter.max !== null && counter.value >= counter.max;

  const handleNullableNumber = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  };

  return (
    <section className="stage" aria-label="Painel do contador ativo">
      <div className="stage-top">
        <div className="title-edit">
          <label htmlFor="active-counter-name" className="field-label">
            Nome do contador
          </label>
          <input
            id="active-counter-name"
            className="title-input"
            type="text"
            value={counter.name}
            onChange={(e) => onUpdateConfig({ name: e.target.value })}
            maxLength={40}
          />
        </div>

        <div className="undo-redo-group">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onUndo}
            disabled={counter.past.length === 0}
            aria-label="Desfazer última ação"
          >
            <Undo2 size={16} />
            <span>Desfazer</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onRedo}
            disabled={counter.future.length === 0}
            aria-label="Refazer ação"
          >
            <Redo2 size={16} />
            <span>Refazer</span>
          </button>
        </div>
      </div>

      <div className="display-card">
        <div className="display-badges">
          <span className="badge">Passo: ±{counter.step}</span>
          {counter.min !== null && <span className="badge">Mín: {counter.min}</span>}
          {counter.max !== null && <span className="badge">Máx: {counter.max}</span>}
        </div>

        <output className="counter-value" aria-live="polite" data-testid="counter-value">
          {counter.value}
        </output>

        {progress !== null && (
          <div className="progress-block" aria-label={`Progresso: ${progress}%`}>
            <div className="progress-header">
              <span>Progresso até o limite máximo</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="primary-controls">
          <button
            type="button"
            className="btn btn-control"
            onClick={onDecrement}
            disabled={atMin}
            aria-label="Diminuir contador"
          >
            <Minus size={20} />
            <span>-{counter.step}</span>
          </button>

          <button
            type="button"
            className="btn btn-reset"
            onClick={onReset}
            aria-label="Zerar contador"
          >
            <RotateCcw size={18} />
            <span>Reiniciar</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-control"
            onClick={onIncrement}
            disabled={atMax}
            aria-label="Aumentar contador"
          >
            <Plus size={20} />
            <span>+{counter.step}</span>
          </button>
        </div>
      </div>

      <div className="config-grid">
        <div className="config-card">
          <span className="field-label">Tamanho do passo</span>
          <div className="preset-row">
            {STEP_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`chip ${counter.step === preset ? 'chip-active' : ''}`}
                onClick={() => onUpdateConfig({ step: preset })}
              >
                {preset}
              </button>
            ))}
            <input
              aria-label="Passo personalizado"
              type="number"
              min={1}
              max={10000}
              value={counter.step}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (Number.isFinite(parsed) && parsed > 0) {
                  onUpdateConfig({ step: parsed });
                }
              }}
              className="compact-input"
            />
          </div>
        </div>

        <div className="config-card">
          <span className="field-label">Limites opcionais</span>
          <div className="limits-row">
            <label className="limit-field">
              <span>Mínimo</span>
              <input
                type="number"
                placeholder="Sem mín."
                value={counter.min ?? ''}
                onChange={(e) => onUpdateConfig({ min: handleNullableNumber(e.target.value) })}
              />
            </label>
            <label className="limit-field">
              <span>Máximo</span>
              <input
                type="number"
                placeholder="Sem máx."
                value={counter.max ?? ''}
                onChange={(e) => onUpdateConfig({ max: handleNullableNumber(e.target.value) })}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="shortcuts-bar" aria-label="Atalhos de teclado">
        <span>Atalhos:</span>
        <kbd>↑</kbd> / <kbd>+</kbd> Somar
        <span className="sep">·</span>
        <kbd>↓</kbd> / <kbd>-</kbd> Subtrair
        <span className="sep">·</span>
        <kbd>R</kbd> Reiniciar
        <span className="sep">·</span>
        <kbd>Ctrl+Z</kbd> Desfazer
        <span className="sep">·</span>
        <kbd>Ctrl+Y</kbd> Refazer
      </div>
    </section>
  );
}
