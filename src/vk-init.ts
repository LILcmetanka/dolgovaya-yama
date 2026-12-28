/**
 * Ранний запуск VK Bridge для ВК Игр. Подключается первым в main.ts, до загрузки Phaser,
 * чтобы VKWebAppInit ушёл раньше тяжёлых ресурсов. Вне ВК ничего не делает.
 */

import { initVk } from './game/vk';

initVk();
