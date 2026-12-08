import './style.css';
import { createGame } from './game/config';
import { applyPlatformLang } from './game/lang';
import { setupPhoneShell } from './game/parts/rotateHint';
import { initYandex, platformLang } from './game/yandex';

/**
 * Запуск: сначала SDK площадки (Яндекс Игры), потом игра. Площадка требует, чтобы YaGames.init() прошёл
 * до старта, а сцена лишь потом позовёт LoadingAPI.ready() (yandex.ts, GameScene).
 * SDK нет (localhost, файл с диска, скрипт заблокирован) — initYandex сразу возвращает false, и всё идёт как раньше.
 */
async function start(): Promise<void> {
  await initYandex();
  // Язык площадки — только если игрок не выбирал сам (ручной выбор в localStorage сильнее, lang.ts).
  const lang = platformLang();
  if (lang) applyPlatformLang(lang);
  createGame('game');
  setupPhoneShell();
}

void start();
