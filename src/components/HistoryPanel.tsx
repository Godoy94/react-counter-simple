import { Clock, Trash } from 'lucide-react';
import type { HistoryEntry } from '../types/counter';
import { formatActionLabel, formatTime } from '../utils/counterLogic';

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onClear: () => void;
}

export function HistoryPanel({ entries, onClear }: HistoryPanelProps) {
  return (
    <section className="history-panel" aria-label="Histórico de alterações">
      <div className="history-header">
        <div className="history-title">
          <Clock size={16} />
          <h2>Histórico recente</h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onClear}
          disabled={entries.length === 0}
        >
          <Trash size={14} />
          <span>Limpar</span>
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="empty-history">
          Nenhuma alteração registrada ainda. Use os botões ou atalhos do teclado para começar.
        </p>
      ) : (
        <ul className="history-list">
          {entries.map((entry) => {
            const deltaText = entry.delta > 0 ? `+${entry.delta}` : `${entry.delta}`;
            const deltaClass = entry.delta > 0 ? 'positive' : entry.delta < 0 ? 'negative' : 'neutral';
            return (
              <li key={entry.id} className="history-item">
                <div>
                  <span className="history-action">{formatActionLabel(entry.action)}</span>
                  <span className="history-transition">
                    {entry.previousValue} → <strong>{entry.nextValue}</strong>
                  </span>
                </div>
                <div className="history-right">
                  <span className={`delta-pill ${deltaClass}`}>{deltaText}</span>
                  <time className="history-time">{formatTime(entry.timestamp)}</time>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
