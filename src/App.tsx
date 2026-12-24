import { Layers } from 'lucide-react';
import { CounterSidebar } from './components/CounterSidebar';
import { CounterStage } from './components/CounterStage';
import { HistoryPanel } from './components/HistoryPanel';
import { useCounters } from './hooks/useCounters';

export function App() {
  const {
    counters,
    activeCounter,
    selectCounter,
    addCounter,
    duplicateCounter,
    deleteCounter,
    increment,
    decrement,
    reset,
    undo,
    redo,
    updateConfig,
    clearHistory,
  } = useCounters();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Layers size={20} />
          </div>
          <div>
            <h1>Contador Pro</h1>
            <p>Suíte de contadores nomeados com limites, histórico e atalhos</p>
          </div>
        </div>
        <span className="status-pill">Salvo automaticamente no navegador</span>
      </header>

      <main className="workspace">
        <CounterSidebar
          counters={counters}
          activeId={activeCounter.id}
          onSelect={selectCounter}
          onAdd={addCounter}
          onDuplicate={duplicateCounter}
          onDelete={deleteCounter}
        />

        <div className="main-column">
          <CounterStage
            counter={activeCounter}
            onIncrement={increment}
            onDecrement={decrement}
            onReset={reset}
            onUndo={undo}
            onRedo={redo}
            onUpdateConfig={updateConfig}
          />
          <HistoryPanel entries={activeCounter.history} onClear={clearHistory} />
        </div>
      </main>
    </div>
  );
}

export default App;
