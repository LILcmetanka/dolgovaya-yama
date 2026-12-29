/**
 * ВК Игры: VK Bridge и события площадки. Без Phaser и звука.
 *
 * Что делает по требованиям площадки:
 * - VKWebAppInit - первое сообщение платформе, не позже 30 секунд после старта (зовёт vk-init.ts первым импортом main.ts,
 *   до динамической загрузки игры и Phaser);
 * - VKWebAppViewHide - сворачивание приложения: сцена ставит свою паузу через подписчиков;
 * - VKWebAppViewRestore - паузу не снимаем, игрок продолжает кнопкой (решение в ТЗ 28.12.2026);
 * - VKWebAppShowNativeAds (interstitial) - реклама между экранами после конца забега, не чаще раза в 30 секунд.
 *
 * Вне ВК (GitHub Pages, localhost, file://) initVk ничего не делает: игра работает как раньше.
 * Покупки и каталог в эту интеграцию не входят.
 */

import bridge from '@vkontakte/vk-bridge';
import { isVkLaunch } from './vkParams';

/** Минимальный интервал между показами рекламы: правило ВК - не чаще раза в 30 секунд. */
const AD_COOLDOWN_MS = 30_000;

const pauseHandlers = new Set<() => void>();
let started = false;
let lastAdAt = 0;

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

/** Хуки паузы вокруг рекламы: игра и звук стоят, пока ролик на экране. */
export interface AdHooks {
  pause?: () => void;
  resume?: () => void;
}

/**
 * Реклама между экранами ВК. Зовётся в конце забега, когда экран уже погас.
 * Не чаще раза в 30 секунд и только в ВК; вне ВК, при ошибке или если рекламы нет - сразу false.
 * pause() вызывается до запроса к ВК, resume() - после ответа (успех, отказ или ошибка).
 */
export function showInterstitialAd(hooks: AdHooks = {}): Promise<boolean> {
  if (!started) return Promise.resolve(false);
  const now = Date.now();
  if (lastAdAt > 0 && now - lastAdAt < AD_COOLDOWN_MS) return Promise.resolve(false);
  lastAdAt = now;
  hooks.pause?.();
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (shown: boolean): void => {
      if (settled) return;
      settled = true;
      hooks.resume?.();
      resolve(shown);
    };
    try {
      void bridge
        .send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
        .then((data) => finish(Boolean(data && data.result)))
        .catch((error: unknown) => {
          console.warn('[vk] реклама не показана, игра идёт дальше', error);
          finish(false);
        });
    } catch (error) {
      console.warn('[vk] реклама не запустилась, игра идёт дальше', error);
      finish(false);
    }
  });
}

/** Подписка на сворачивание игры в ВК; возвращает отписку. */
export function onPlatformPause(handler: () => void): () => void {
  pauseHandlers.add(handler);
  return () => {
    pauseHandlers.delete(handler);
  };
}
