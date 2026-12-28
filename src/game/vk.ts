/**
 * ВК Игры: VK Bridge и события площадки. Без Phaser и звука.
 *
 * Что делает по требованиям площадки:
 * - VKWebAppInit - первое сообщение платформе, не позже 30 секунд после старта (зовёт vk-init.ts первым импортом main.ts,
 *   до динамической загрузки игры и Phaser);
 * - VKWebAppViewHide - сворачивание приложения: сцена ставит свою паузу через подписчиков;
 * - VKWebAppViewRestore - паузу не снимаем, игрок продолжает кнопкой (решение в ТЗ 28.12.2026).
 *
 * Вне ВК (GitHub Pages, localhost, file://) initVk ничего не делает: игра работает как раньше.
 * Реклама, покупки и каталог в эту интеграцию не входят.
 */

import bridge from '@vkontakte/vk-bridge';
import { isVkLaunch } from './vkParams';

const pauseHandlers = new Set<() => void>();
let started = false;

/**
 * Запуск VK Bridge. Зовётся из vk-init.ts первым импортом main.ts, до динамической загрузки игры и Phaser.
 * Повторный вызов безопасен. Вне ВК (нет vk_app_id) - тихий выход. Ошибки библиотеки игру не роняют.
 */
export function initVk(): void {
  if (started || !isVkLaunch(location.search, location.hash)) return;
  started = true;
  try {
    void bridge.send('VKWebAppInit').catch((error: unknown) => {
      console.warn('[vk] VKWebAppInit не прошёл, игра идёт как обычно', error);
    });
    bridge.subscribe((event) => {
      if (event.detail.type === 'VKWebAppViewHide') runHandlers(pauseHandlers);
    });
  } catch (error) {
    console.warn('[vk] VK Bridge не запустился, игра идёт как обычно', error);
  }
}

function runHandlers(handlers: Set<() => void>): void {
  for (const handler of [...handlers]) {
    try {
      handler();
    } catch (error) {
      console.warn('[vk] обработчик площадки упал', error);
    }
  }
}

/** Подписка на сворачивание игры в ВК; возвращает отписку. */
export function onPlatformPause(handler: () => void): () => void {
  pauseHandlers.add(handler);
  return () => {
    pauseHandlers.delete(handler);
  };
}
