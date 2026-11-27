import Phaser from 'phaser';
import { createAtmosphereTextures, DUST_TEXTURE, SCANLINES_TEXTURE, VIGNETTE_TEXTURE, VIGNETTE_RED_TEXTURE } from '../decor';
import { SCREEN, VIEW_HEIGHT } from '../layout';
import { offViewportChange, onViewportChange, view } from '../viewport';

// Пыль в свете лампы.
const DUST_COUNT = 18;
const DUST_RISE = { min: 40, max: 90 }; // на столько px пылинка поднимается за свой полёт
const DUST_TIME = { min: 6000, max: 11000 }; // столько летит, мс
// Мигание света: свет на миг гаснет.
const FLICKER_PAUSE = { min: 9000, max: 22000 }; // между миганиями, мс
const FLICKER_ALPHA = 0.3;
const FLICKER_TIME = 70;
// Тёмные края от тревоги.
const VIGNETTE_MAX_ALPHA = 0.7;
const ATMOSPHERE_DEPTH = 20; // вспышка света: над игрой, но под подсказкой и экраном DEATH
// Тёмные края вида — ПОД панелью магазина (9) и трещинами (8): иначе виньетка съедала правый край панели,
// и надпись выхода «К СЛОТ-МАШИНЕ ✕» тонула в тени (баг шага 43).
const VIGNETTE_DEPTH = 7.5;
// Раунд спасения: красная плёнка на весь вид и пульсирующее свечение по краям.
// Глубины ниже окна ачивки (13) и деталей планшета (20–23), но выше комнаты и автомата (0–3): красное видно
// сквозь стекло, а панель планшета и окно ачивки остаются поверх.
const RESCUE_WASH_DEPTH = 12;
const RESCUE_VIGNETTE_DEPTH = 12.5;
const RESCUE_WASH_ALPHA = 0.16;
const RESCUE_VIGNETTE_ALPHA = 0.9;
const RESCUE_PULSE_TIME = 900; // полный вдох-выдох свечения, мс
export const RESCUE_FADE_TIME = 400; // столько гаснет красный режим — и только потом открывается магазин (шаг 32)

/**
 * Атмосфера комнаты: пыль в воздухе, полосы развёртки на экране автомата, иногда мигает свет,
 * края вида темнеют, когда близка беда. Всё лёгкое: несколько картинок и твинов.
 * Случайность — Phaser.Math.RND, а не Math.random: эффекты идут всё время и не должны сбивать проверочные сценарии.
 */
export class Atmosphere {
  private readonly scene: Phaser.Scene;
  private readonly flash: Phaser.GameObjects.Rectangle; // чёрный слой: свет мигает
  private readonly vignette: Phaser.GameObjects.Image; // тёмные края
  private readonly redWash: Phaser.GameObjects.Rectangle; // красная плёнка на весь вид (раунд спасения)
  private readonly redVignette: Phaser.GameObjects.Image; // красное свечение по краям (раунд спасения)
  private rescuePulse: Phaser.Tweens.Tween | null = null; // пульс свечения; null — свечения нет

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    createAtmosphereTextures(scene, SCREEN);
    scene.add.image(SCREEN.x, SCREEN.y, SCANLINES_TEXTURE); // полосы развёртки поверх сетки
    for (let index = 0; index < DUST_COUNT; index++) this.floatDust(scene.add.image(0, 0, DUST_TEXTURE), true);
    this.vignette = scene.add.image(0, 0, VIGNETTE_TEXTURE).setOrigin(0).setScrollFactor(0).setAlpha(0).setDepth(VIGNETTE_DEPTH);
    this.flash = scene.add.rectangle(0, 320, 0, VIEW_HEIGHT, 0x000000, 1).setScrollFactor(0).setAlpha(0).setDepth(ATMOSPHERE_DEPTH);
    // Красный режим поверх комнаты и автомата, но под окном ачивки (13), деталями планшета (20–23),
    // подсказкой (25) и экранами конца забега (30).
    this.redWash = scene.add.rectangle(0, 320, 0, VIEW_HEIGHT, 0xdc2626, 1).setScrollFactor(0).setAlpha(0).setDepth(RESCUE_WASH_DEPTH);
    this.redVignette = scene.add.image(0, 0, VIGNETTE_RED_TEXTURE).setOrigin(0).setScrollFactor(0).setAlpha(0).setDepth(RESCUE_VIGNETTE_DEPTH);
    this.reflow();
    onViewportChange(this.reflow);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offViewportChange(this.reflow));
    this.scheduleFlicker();
  }

  /**
   * Ширина вида поменялась: пыль летает по всей комнате (её теперь шире), а полноэкранные слои растягиваются
   * на весь вид. Виньетки — картинки на комнату: они переезжают на её место, чтобы тёмные края легли на края комнаты.
   */
  private readonly reflow = (): void => {
    const metrics = view();
    // Виньетки — картинки на комнату: стоят там, где комната (на широком окне она сдвинута влево от края вида),
    // поэтому их тёмные края ложатся ровно на края комнаты и шов с темнотой не режет глаз.
    this.vignette.setPosition(-metrics.scrollX, 0);
    this.redVignette.setPosition(-metrics.scrollX, 0);
    this.flash.setPosition(metrics.viewCenterX, 320).setSize(metrics.viewWidth, VIEW_HEIGHT);
    this.redWash.setPosition(metrics.viewCenterX, 320).setSize(metrics.viewWidth, VIEW_HEIGHT);
  };

  /**
   * Раунд спасения: включить или снять красный режим. Плёнка и свечение проявляются за RESCUE_FADE_TIME;
   * включённое свечение дышит (альфа ходит вниз-вверх), чтобы экран не был статичной картинкой.
   */
  setRescueAlert(isOn: boolean): void {
    this.scene.tweens.killTweensOf([this.redWash, this.redVignette]);
    this.rescuePulse?.remove();
    this.rescuePulse = null;
    this.scene.tweens.add({ targets: this.redWash, alpha: isOn ? RESCUE_WASH_ALPHA : 0, duration: RESCUE_FADE_TIME });
    const fade = this.scene.tweens.add({
      targets: this.redVignette,
      alpha: isOn ? RESCUE_VIGNETTE_ALPHA : 0,
      duration: RESCUE_FADE_TIME,
    });
    if (isOn) {
      fade.on('complete', () => {
        if (this.redVignette.alpha === 0) return; // успели снять режим, пока проявлялось
        this.rescuePulse = this.scene.tweens.add({
          targets: this.redVignette,
          alpha: { from: RESCUE_VIGNETTE_ALPHA, to: RESCUE_VIGNETTE_ALPHA * 0.55 },
          duration: RESCUE_PULSE_TIME,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      });
    }
  }

  /** Пылинка медленно поднимается и тает, потом появляется в новом месте. first — первый полёт начинается с середины. */
  private floatDust(dust: Phaser.GameObjects.Image, first = false): void {
    const rnd = Phaser.Math.RND;
    const metrics = view(); // пыль летает по всему виду: на широком окне и над темнотой по бокам комнаты
    const x = rnd.between(Math.round(metrics.scrollX), Math.round(metrics.scrollX + metrics.viewWidth));
    const y = rnd.between(80, 600);
    const time = rnd.between(DUST_TIME.min, DUST_TIME.max);
    dust.setPosition(x, y).setAlpha(0).setScale(rnd.realInRange(0.6, 1.4));
    this.scene.tweens.add({
      targets: dust,
      y: y - rnd.between(DUST_RISE.min, DUST_RISE.max),
      x: x + rnd.between(-20, 20),
      alpha: { from: 0, to: rnd.realInRange(0.3, 0.8) },
      duration: time,
      delay: first ? rnd.between(0, time) : 0,
      yoyo: false,
      ease: 'Sine.easeInOut',
      onComplete: () => this.floatDust(dust),
    });
  }

  /** Свет мигает через случайную паузу: на миг темнеет дважды. */
  private scheduleFlicker(): void {
    const pause = Phaser.Math.RND.between(FLICKER_PAUSE.min, FLICKER_PAUSE.max);
    this.scene.time.delayedCall(pause, () => {
      this.scene.tweens.add({ targets: this.flash, alpha: FLICKER_ALPHA, duration: FLICKER_TIME, yoyo: true, repeat: 1 });
      this.scheduleFlicker();
    });
  }

  /** Тревога 0…1: чем она выше, тем темнее края вида. */
  setTension(tension: number): void {
    this.scene.tweens.killTweensOf(this.vignette);
    this.scene.tweens.add({ targets: this.vignette, alpha: tension * VIGNETTE_MAX_ALPHA, duration: 600 });
  }
}
