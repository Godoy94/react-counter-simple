import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders default counters and increments/decrements the active counter', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: /Contador Pro/i })).toBeInTheDocument();
    expect(screen.getByTestId('counter-value')).toHaveTextContent('12');

    await user.click(screen.getByRole('button', { name: /Aumentar contador/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('13');

    await user.click(screen.getByRole('button', { name: /Diminuir contador/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('12');
  });

  it('supports undo, redo, and reset actions', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Aumentar contador/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('13');

    await user.click(screen.getByRole('button', { name: /Desfazer última ação/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('12');

    await user.click(screen.getByRole('button', { name: /Refazer ação/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('13');

    await user.click(screen.getByRole('button', { name: /Zerar contador/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('0');
  });

  it('creates a new named counter and switches to it', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/Nome do novo contador/i);
    await user.type(input, 'Copos de água');
    await user.click(screen.getByRole('button', { name: /Criar contador/i }));

    expect(screen.getByDisplayValue('Copos de água')).toBeInTheDocument();
    expect(screen.getByTestId('counter-value')).toHaveTextContent('0');
  });

  it('changes step preset and applies it on increment', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '5' }));
    await user.click(screen.getByRole('button', { name: /Aumentar contador/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('17');
  });

  it('responds to keyboard shortcuts', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('{ArrowUp}');
    expect(screen.getByTestId('counter-value')).toHaveTextContent('13');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByTestId('counter-value')).toHaveTextContent('12');
  });
});
