import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

describe('Avatar Interativo à Esquerda e Copo de Café à Direita', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('posiciona um único avatar no background à esquerda em tela cheia vertical e o copo no background à direita', async () => {
    render(<App />);

    const avatars = screen.getAllByTestId('character-avatar');
    expect(avatars).toHaveLength(1);

    const backgroundStage = screen.getByTestId('background-stage');
    const foregroundContent = screen.getByTestId('foreground-content');
    expect(backgroundStage.className).toContain('z-0');
    expect(foregroundContent.className).toContain('z-10');

    const mascotAside = screen.getByTestId('interactive-mascot');
    expect(mascotAside.className).toContain('left-0');
    expect(mascotAside.className).toContain('inset-y-0');
    expect(within(backgroundStage).getByTestId('interactive-mascot')).toBe(mascotAside);
    expect(within(mascotAside).getByTestId('character-avatar')).toBe(avatars[0]);
    expect(avatars[0].getAttribute('class')).toContain('h-[100dvh]');

    const image = avatars[0].querySelector('image');
    expect(image?.getAttribute('href')).toContain('avatar-cutout.png');

    const leftPupil = screen.getByTestId('left-pupil');
    const rightPupil = screen.getByTestId('right-pupil');
    expect(leftPupil).toHaveAttribute('transform', 'translate(0 0)');
    expect(rightPupil).toHaveAttribute('transform', 'translate(0 0)');

    fireEvent.pointerMove(window, { clientX: 280, clientY: 280 });
    await waitFor(() => {
      expect(leftPupil).toHaveAttribute('transform', 'translate(8 6)');
      expect(rightPupil).toHaveAttribute('transform', 'translate(8 6)');
    });

    const deskBackground = screen.getByTestId('desk-background');
    expect(deskBackground).toHaveAttribute('src', expect.stringContaining('MesaBackground.png'));
    expect(deskBackground.className).toContain('right-0');
    expect(deskBackground.className).toContain('bottom-0');
    expect(within(backgroundStage).getByTestId('desk-background')).toBe(deskBackground);

    const coffeeStation = screen.getByTestId('coffee-station');
    expect(coffeeStation.className).toContain('z-0');
    expect(coffeeStation.className).toContain('right-');
    expect(coffeeStation.className).toContain('bottom-');
    expect(within(backgroundStage).getByTestId('coffee-station')).toBe(coffeeStation);
    expect(within(coffeeStation).getByTestId('draggable-coffee-cup')).toBeInTheDocument();
  });

  it('não exibe balão de conversa no mascote nem botão "Oferecer café" abaixo do copo', () => {
    render(<App />);

    const mascotAside = screen.getByTestId('interactive-mascot');
    expect(within(mascotAside).queryByRole('button')).toBeNull();
    expect(within(mascotAside).queryByText(/Disponível|Falar com Edu/i)).toBeNull();
    expect(screen.queryByRole('group', { name: /Tópicos de conversa/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Oferecer café$/i })).toBeNull();
  });

  it('retorna o copo para a direita se for solto fora da área de entrega do avatar', () => {
    render(<App />);

    const dropZone = screen.getByTestId('avatar-drop-zone');
    vi.spyOn(dropZone, 'getBoundingClientRect').mockReturnValue({
      x: 20,
      y: 680,
      left: 20,
      top: 680,
      right: 116,
      bottom: 776,
      width: 96,
      height: 96,
      toJSON: () => ({}),
    });

    const cup = screen.getByTestId('draggable-coffee-cup');
    fireEvent.pointerDown(cup, { pointerId: 1, button: 0, clientX: 1200, clientY: 720 });
    fireEvent.pointerMove(cup, { pointerId: 1, clientX: 800, clientY: 400 });
    fireEvent.pointerUp(cup, { pointerId: 1, clientX: 800, clientY: 400 });

    expect(screen.getByTestId('coffee-station')).toBeInTheDocument();
    expect(screen.getByTestId('character-avatar')).toHaveAttribute('data-holding-coffee', 'false');
  });

  it('recebe e segura o copo ao arrastar até a zona do avatar, respeitando estado exclusivo sem conflitos', async () => {
    vi.useFakeTimers();
    render(<App />);

    const dropZone = screen.getByTestId('avatar-drop-zone');
    vi.spyOn(dropZone, 'getBoundingClientRect').mockReturnValue({
      x: 20,
      y: 680,
      left: 20,
      top: 680,
      right: 116,
      bottom: 776,
      width: 96,
      height: 96,
      toJSON: () => ({}),
    });

    const cup = screen.getByTestId('draggable-coffee-cup');
    fireEvent.pointerDown(cup, { pointerId: 2, button: 0, clientX: 1200, clientY: 720 });
    fireEvent.pointerMove(cup, { pointerId: 2, clientX: 90, clientY: 720 });

    expect(screen.getByText(/Solte o café aqui/i)).toBeInTheDocument();
    expect(screen.getByTestId('character-coffee-arm')).toBeInTheDocument();

    fireEvent.pointerUp(cup, { pointerId: 2, clientX: 90, clientY: 720 });

    // Copo sai da direita e entra no estado exclusivo receiving_coffee
    expect(screen.queryByTestId('coffee-station')).not.toBeInTheDocument();
    const avatar = screen.getByTestId('character-avatar');
    expect(avatar).toHaveAttribute('data-avatar-state', 'receiving_coffee');
    expect(avatar).toHaveAttribute('data-holding-coffee', 'true');
    expect(screen.getByTestId('avatar-held-coffee')).toBeInTheDocument();

    // Tentar disparar reação durante receiving_coffee não interrompe a animação
    fireEvent.click(screen.getAllByRole('button', { name: /Copiar e-mail/i })[0]);
    expect(avatar).toHaveAttribute('data-avatar-state', 'receiving_coffee');

    // +650 ms: entra em drinking_coffee com olhos fechados, boca bebendo e sem aura Shonen
    await act(async () => {
      await vi.advanceTimersByTimeAsync(650);
    });
    expect(avatar).toHaveAttribute('data-avatar-state', 'drinking_coffee');
    expect(screen.getByTestId('avatar-closed-eyes')).toBeInTheDocument();
    expect(screen.getByTestId('avatar-sipping-mouth')).toBeInTheDocument();
    expect(screen.queryByTestId('coffee-station')).not.toBeInTheDocument();
    expect(screen.queryByTestId('coffee-awakening-aura')).toBeNull();

    // +1200 ms (1850 ms): entra em savoring_coffee com olhos felizes, sorriso e rubor pós-gole
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1200);
    });
    expect(avatar).toHaveAttribute('data-avatar-state', 'savoring_coffee');
    expect(screen.getByTestId('avatar-happy-eyes')).toBeInTheDocument();
    expect(screen.getByTestId('avatar-savoring-mouth')).toBeInTheDocument();
    expect(screen.getByTestId('avatar-coffee-blush')).toBeInTheDocument();

    // +700 ms (2550 ms): devolve o copo ao lugar original e volta para idle
    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(avatar).toHaveAttribute('data-avatar-state', 'idle');
    expect(avatar).toHaveAttribute('data-holding-coffee', 'false');
    expect(screen.queryByTestId('character-coffee-arm')).not.toBeInTheDocument();
    expect(screen.queryByTestId('avatar-held-coffee')).not.toBeInTheDocument();
    expect(screen.getByTestId('coffee-station')).toBeInTheDocument();
    const returnedCup = screen.getByTestId('draggable-coffee-cup');
    expect(returnedCup).toBeInTheDocument();
    expect(screen.getByTestId('avatar-coffee-blush')).toBeInTheDocument();

    // +2300 ms (4850 ms, >3 s após fim do gole): encerra isBlushing e inicia fade-out
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2300);
    });
    // +450 ms (5300 ms): completa os 350 ms de fade-out do AnimatePresence e remove do DOM
    await act(async () => {
      await vi.advanceTimersByTimeAsync(450);
    });
    expect(screen.queryByTestId('avatar-coffee-blush')).not.toBeInTheDocument();

    // Repetibilidade: entregar o copo novamente reinicia a sequência sem erros
    fireEvent.keyDown(returnedCup, { key: 'Enter' });
    expect(screen.queryByTestId('coffee-station')).not.toBeInTheDocument();
    expect(avatar).toHaveAttribute('data-avatar-state', 'receiving_coffee');
    expect(screen.getByTestId('avatar-held-coffee')).toBeInTheDocument();
  }, 10000);

  it('permite entregar o café sem arraste usando teclado no copo interativo', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.queryByRole('button', { name: /^Oferecer café$/i })).toBeNull();

    const cup = screen.getByTestId('draggable-coffee-cup');
    cup.focus();
    await user.keyboard('{Enter}');

    expect(screen.queryByTestId('coffee-station')).not.toBeInTheDocument();
    expect(screen.getByTestId('character-avatar')).toHaveAttribute(
      'data-avatar-state',
      'receiving_coffee',
    );
    expect(screen.getByTestId('avatar-held-coffee')).toBeInTheDocument();
  });
});
