import { createGame } from './config';
import { setupPhoneShell } from './parts/rotateHint';

/** Запуск игры: отдельный модуль, который main.ts импортирует после раннего VKWebAppInit. */
export function startGame(): void {
  createGame('game');
  setupPhoneShell();
}
