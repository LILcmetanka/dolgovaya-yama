/**
 * Параметры запуска ВК Игр: определить площадку и язык. Без Phaser, DOM и VK Bridge - проверяется в Node.
 * Площадка передаёт vk_app_id и vk_language в query-строке или во фрагменте адреса (#...).
 */

import type { Lang } from './lang';

/** Параметры из query и hash: если ключ есть в обоих местах, берём значение из query. */
function readParams(search: string, hash: string): URLSearchParams {
  const query = new URLSearchParams(search);
  const fragment = hash.startsWith('#') ? hash.slice(1) : hash;
  if (fragment.includes('=')) {
    const fromHash = new URLSearchParams(fragment);
    fromHash.forEach((value, key) => {
      if (!query.has(key)) query.set(key, value);
    });
  }
  return query;
}

/** Игра открыта внутри ВК: площадка добавила vk_app_id. */
export function isVkLaunch(search: string, hash: string): boolean {
  return readParams(search, hash).has('vk_app_id');
}

/** Язык площадки: ru/en. Остальные языки и отсутствие параметра - null (язык игры не меняем). */
export function vkLanguage(search: string, hash: string): Lang | null {
  const value = (readParams(search, hash).get('vk_language') ?? '').toLowerCase();
  if (value.startsWith('ru')) return 'ru';
  if (value.startsWith('en')) return 'en';
  return null;
}

/**
 * Мобильная платформа ВК: приложение на Android, iPhone или iPad, мобильная версия сайта,
 * мобильный Мессенджер. У них vk_platform начинается с mobile_.
 */
export function isVkMobile(search: string, hash: string): boolean {
  const platform = (readParams(search, hash).get('vk_platform') ?? '').toLowerCase();
  return platform.startsWith('mobile_');
}
