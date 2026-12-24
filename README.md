# Contador Pro (React Counter Simple)

Suíte de contadores nomeados construída com **React 19**, **TypeScript** e **Vite**, com suporte a passo configurável, limites mínimo e máximo, pilha de desfazer/refazer, histórico de operações, atalhos de teclado e persistência automática no `localStorage`.

![Prévia do Contador Pro](docs/screenshot.png)

## Funcionalidades

- **Múltiplos contadores nomeados:** crie, renomeie, duplique e exclua contadores com soma total em tempo real.
- **Passo configurável:** atalhos rápidos (`1`, `5`, `10`, `25`) ou valor personalizado.
- **Limites mínimo e máximo:** restrição automática de valores e barra de progresso percentual quando ambos os limites estão definidos.
- **Desfazer e Refazer:** histórico de estados com suporte a `Ctrl+Z` e `Ctrl+Y` / `Ctrl+Shift+Z`.
- **Histórico detalhado:** registro cronológico de cada incremento, decremento, reinício ou ação desfeita.
- **Atalhos de teclado:** `↑` / `+` para somar, `↓` / `-` para subtrair e `R` para reiniciar.
- **Persistência local:** todos os contadores e configurações são salvos automaticamente no navegador.

## Stack

- React 19.3.1 + TypeScript 5
- Vite 6
- Vitest + Testing Library
- ESLint 9 (flat config)
- Lucide React
- GitHub Actions CI (Node 22)

## Estrutura do projeto

```text
src/
├── components/
│   ├── CounterSidebar.tsx   # Lista, criação, duplicação e remoção de contadores
│   ├── CounterStage.tsx     # Painel principal, controles, passo, limites e atalhos
│   └── HistoryPanel.tsx     # Log cronológico de alterações
├── hooks/
│   └── useCounters.ts       # Estado global, persistência em localStorage e atalhos
├── types/
│   └── counter.ts           # Tipagens de domínio
├── utils/
│   ├── counterLogic.ts      # Regras puras de cálculo, clamping e undo/redo
│   └── counterLogic.test.ts # Testes unitários da lógica
├── App.tsx
├── App.test.tsx             # Testes de componente e interação
└── main.tsx
```

## Como executar

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run dev

# Executar lint
npm run lint

# Executar testes
npm test

# Gerar build de produção
npm run build
```
