import { useState, type FormEvent } from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import type { CounterItem } from '../types/counter';

interface CounterSidebarProps {
  counters: CounterItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: (name: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export function CounterSidebar({
  counters,
  activeId,
  onSelect,
  onAdd,
  onDuplicate,
  onDelete,
}: CounterSidebarProps) {
  const [newName, setNewName] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewName('');
  };

  const totalSum = counters.reduce((acc, item) => acc + item.value, 0);

  return (
    <aside className="sidebar" aria-label="Lista de contadores">
      <div className="sidebar-header">
        <div>
          <h2>Meus Contadores</h2>
          <p className="muted">
            {counters.length} {counters.length === 1 ? 'ativo' : 'ativos'} · Soma total:{' '}
            <strong>{totalSum}</strong>
          </p>
        </div>
      </div>

      <form className="new-counter-form" onSubmit={handleSubmit}>
        <label htmlFor="new-counter-name" className="sr-only">
          Nome do novo contador
        </label>
        <input
          id="new-counter-name"
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Novo contador (ex: Copos de água)"
          maxLength={40}
        />
        <button type="submit" className="btn btn-primary" aria-label="Criar contador">
          <Plus size={16} />
          <span>Criar</span>
        </button>
      </form>

      <ul className="counter-list">
        {counters.map((counter) => {
          const isActive = counter.id === activeId;
          return (
            <li key={counter.id} className={`counter-item ${isActive ? 'active' : ''}`}>
              <button
                type="button"
                className="counter-item-main"
                onClick={() => onSelect(counter.id)}
                aria-current={isActive ? 'true' : undefined}
              >
                <span className="counter-item-name">{counter.name}</span>
                <span className="counter-item-meta">
                  Passo {counter.step}
                  {counter.max !== null ? ` · Máx ${counter.max}` : ''}
                </span>
              </button>
              <span className="counter-item-value" aria-label={`Valor de ${counter.name}`}>
                {counter.value}
              </span>
              <div className="counter-item-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onDuplicate(counter.id)}
                  aria-label={`Duplicar ${counter.name}`}
                  title="Duplicar contador"
                >
                  <Copy size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => onDelete(counter.id)}
                  disabled={counters.length <= 1}
                  aria-label={`Excluir ${counter.name}`}
                  title={
                    counters.length <= 1
                      ? 'Mantenha ao menos um contador'
                      : 'Excluir contador'
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
