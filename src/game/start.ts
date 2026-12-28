import { createGame } from './config';
import { setupPhoneShell } from './parts/rotateHint';
import { isVkMobile } from './vkParams';

/** Запуск игры: отдельный модуль, который main.ts импортирует после раннего VKWebAppInit. */
export function startGame(): void {
  // В ВК на телефоне сразу 960×540: облегчённый рендер против подлагивания (ТЗ 28.12.2026).
  const lowRes = isVkMobile(window.location.search, window.location.hash);
  createGame('game', lowRes);
  setupPhoneShell();
}
