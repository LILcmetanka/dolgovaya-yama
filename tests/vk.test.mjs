// Параметры запуска ВК Игр: определение площадки и языка (node --test). Без VK Bridge и DOM.
// Запуск: npm run test:achievements.

import { test } from 'node:test';
import assert from 'node:assert/strict';

const { isVkLaunch, vkLanguage, isVkMobile } = await import('../src/game/vkParams.ts');

test('запуск ВК: vk_app_id в query или hash, обычная страница - нет', () => {
  assert.equal(isVkLaunch('?vk_app_id=123', ''), true);
  assert.equal(isVkLaunch('?utm_source=playtest', '#vk_app_id=123&vk_language=en'), true);
  assert.equal(isVkLaunch('', '#vk_app_id=123'), true);
  assert.equal(isVkLaunch('?utm_source=playtest', '#game'), false);
  assert.equal(isVkLaunch('', ''), false);
});

test('язык ВК: ru и en из query или hash, остальные - null', () => {
  assert.equal(vkLanguage('?vk_language=ru', ''), 'ru');
  assert.equal(vkLanguage('', '#vk_language=en&vk_app_id=1'), 'en');
  assert.equal(vkLanguage('?vk_language=en', '#vk_language=ru'), 'en', 'query важнее hash');
  assert.equal(vkLanguage('?vk_language=uk', ''), null);
  assert.equal(vkLanguage('', ''), null);
});

test('мобильная платформа ВК: mobile_* - true, ПК и внешние - false', () => {
  assert.equal(isVkMobile('?vk_app_id=1&vk_platform=mobile_iphone', ''), true);
  assert.equal(isVkMobile('', '#vk_platform=mobile_android&vk_app_id=1'), true);
  assert.equal(isVkMobile('?vk_app_id=1&vk_platform=mobile_web', ''), true);
  assert.equal(isVkMobile('?vk_app_id=1&vk_platform=mobile_iphone_messenger', ''), true);
  assert.equal(isVkMobile('?vk_app_id=1&vk_platform=desktop_web', ''), false);
  assert.equal(isVkMobile('?vk_app_id=1&vk_platform=desktop_app_messenger', ''), false);
  assert.equal(isVkMobile('?vk_platform=iphone_external', ''), false);
  assert.equal(isVkMobile('', ''), false);
});
