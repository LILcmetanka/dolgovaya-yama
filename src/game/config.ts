import Phaser from 'phaser';
import { GameScene } from './GameScene';
import { initMetrics } from './metrics';
import { forgetSafeInsets } from './safeArea';
import { IS_TOUCH_ONLY, VOID_COLOR } from './theme';
import { computeViewMetrics, initViewport, setViewport } from './viewport';

/** Цвет темноты за комнатой строкой для CSS/Phaser: '#070504'. */
export const VOID_BACKGROUND = '#' + VOID_COLOR.toString(16).padStart(6, '0');

/** Окно тянут за край: пересчитываем вид, когда отпустили, а не на каждый пиксель. */
const RESIZE_DEBOUNCE = 150;

export function createGame(parent: string): Phaser.Game {
  initMetrics(); // один раз на старте: номер счётчика и флаги init живут в metrics.ts

  // Телефон вид не расширяет: там холст остаётся 16:9 и вписывается в окно, как раньше (portraitHint, mobile-проверки).
  const allowWide = !IS_TOUCH_ONLY;
  const start = initViewport(window.innerWidth, window.innerHeight, allowWide);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: start.gameWidth, // Full HD по высоте: камера увеличивает раскладку (layout.ts, ZOOM)
    height: start.gameHeight,
    // Поля за холстом — темнота, а не тон комнаты: на широком окне они смыкаются с полосами по бокам (voidSides.ts).
    backgroundColor: VOID_BACKGROUND,
    scene: [GameScene],
    scale: {
      mode: Phaser.Scale.FIT, // холст вписан в окно; на широком окне он сам шире 16:9 (viewport.ts)
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Звуки Phaser не нужны: весь звук синтезирует sound.ts. Без этого Phaser сам создаёт ещё один AudioContext при запуске.
    audio: { noAudio: true },
  };

  const game = new Phaser.Game(config);
  watchResize(game, allowWide);
  return game;
}

/**
 * Смена размера окна: пересчитать вид, при широком окне — растянуть холст, потом сказать сцене и частям (viewport.ts).
 * Phaser в режиме FIT и сам вписывает холст в окно; здесь меняется только его собственный размер.
 */
function watchResize(game: Phaser.Game, allowWide: boolean): void {
  let timer: number | undefined;
  const apply = (): void => {
    timer = undefined;
    const next = computeViewMetrics(window.innerWidth, window.innerHeight, allowWide);
    if (next.gameWidth !== game.scale.width || next.gameHeight !== game.scale.height) {
      game.scale.setGameSize(next.gameWidth, next.gameHeight);
    }
    setViewport(window.innerWidth, window.innerHeight); // подписчики — камера сцены, темнота, панели
    forgetSafeInsets(); // кэш считался по старому виду: отступы перемеряются при следующем обращении
  };
  window.addEventListener('resize', () => {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = window.setTimeout(apply, RESIZE_DEBOUNCE);
  });
}
