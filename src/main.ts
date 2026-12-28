import './style.css';
// VK Bridge и VKWebAppInit должны уйти до загрузки Phaser, поэтому игра грузится динамически ниже.
import './vk-init';
import { applyPlatformLang } from './game/lang';
import { vkLanguage } from './game/vkParams';

// Язык ВК Игр (vk_language) ставится до старта, только если игрок не выбирал его вручную.
const platformLang = vkLanguage(window.location.search, window.location.hash);
if (platformLang) applyPlatformLang(platformLang);

void import('./game/start')
  .then(({ startGame }) => startGame())
  .catch((error: unknown) => console.error('[game] не удалось загрузить игру', error));
