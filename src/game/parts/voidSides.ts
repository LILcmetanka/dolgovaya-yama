import Phaser from 'phaser';
import { VIEW_HEIGHT, ZOOM } from '../layout';
import { VOID_COLOR } from '../theme';
import { offViewportChange, onViewportChange, view } from '../viewport';

/**
 * Темнота по бокам широкого окна и глаза в ней. Комната стоит по центру вида тех же 1138 единиц, поэтому на окне
 * шире 16:9 слева и справа открываются полосы — их закрашиваем ровной темнотой (VOID_COLOR) и сажаем туда глаза.
 * Глаза следят за курсором (зрачок ходит на 4 единицы) и изредка моргают.
 *
 * Всё здесь приклеено к окну (setScrollFactor(0)) и лежит НИЖЕ комнаты и автомата (глубины отрицательные):
 * комната рисуется поверх темноты, а панели, магазин и подсказки — поверх глаз.
 */

const VOID_DEPTH = -10; // темнота: ниже всего в комнате (корпус и комната — 0)
const EYES_DEPTH = -9; // глаза: над темнотой, под комнатой

const MIN_BAND = 30; // уже такой полосы темноты не видно — глаз там не сажаем
const PAIR_MIN_BAND = 60; // узкая полоса — один глаз, пошире — пара
const EYE_Y = 312; // на уровне экрана автомата
const EYE_MARGIN = 19; // от глаза до края полосы: ореол 16 и 3 в запас
const HALO_RADIUS = 16; // тёмное пятно вокруг глаза
const IRIS_RADIUS = 8.5; // янтарная радужка
const PUPIL_RADIUS = 3.6; // зрачок не выходит за радужку, даже когда смотрит в сторону
const PAIR_SPACING = 48; // между глазами пары
const PUPIL_SHIFT = 4; // на сколько зрачок уходит к курсору
const LOOK_DISTANCE = 200; // с такого расстояния зрачок смотрит в полную силу
const SMOOTH_MS = 70; // за столько миллисекунд зрачок проходит ~63% пути к цели — глаз успевает за быстрым движением, но не дёргается
const IRIS_COLOR = 0xfbbf24; // тот же янтарь, что у LED_COLOR (theme.ts)
const PUPIL_COLOR = 0x120c04; // тёмный зрачок — почти цвет темноты
const HALO_ALPHA = 0.1; // тёплое свечение радужки на темноте
const IRIS_ALPHA = 0.85;
const BLINK_MIN = 3000; // моргает раз в 3–7 секунд…
const BLINK_MAX = 7000;
const BLINK_TIME = 45; // …смыкается и раскрывается по 45 мс — вместе около 90 мс
const BLINK_SHUT = 0.08;

type Side = 'left' | 'right';

/** Один глаз: контейнер с ореолом, радужкой и зрачком, который ходит внутри. */
interface Eye {
  side: Side;
  slot: number; // 0 — левый в паре, 1 — правый; на узкой полосе виден только 0
  root: Phaser.GameObjects.Container;
  pupil: Phaser.GameObjects.Arc;
}

export class VoidSides {
  private readonly scene: Phaser.Scene;
  private readonly back: Phaser.GameObjects.Rectangle; // темнота на весь вид
  private readonly eyes: Eye[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.back = scene.add
      .rectangle(0, 0, view().viewWidth, VIEW_HEIGHT, VOID_COLOR, 1)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(VOID_DEPTH);
    for (const side of ['left', 'right'] as const) {
      for (let slot = 0; slot < 2; slot++) this.eyes.push(this.makeEye(side, slot));
    }
    this.reflow();
    onViewportChange(this.reflow);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.track, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offViewportChange(this.reflow);
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.track, this);
    });
  }

  /** Глаз: тёплый ореол, янтарная радужка и зрачок. Виден только там, где полоса темноты достаточно широкая. */
  private makeEye(side: Side, slot: number): Eye {
    const scene = this.scene;
    const halo = scene.add.circle(0, 0, HALO_RADIUS, IRIS_COLOR, HALO_ALPHA);
    const iris = scene.add.circle(0, 0, IRIS_RADIUS, IRIS_COLOR, IRIS_ALPHA);
    const pupil = scene.add.circle(0, 0, PUPIL_RADIUS, PUPIL_COLOR, 1);
    const root = scene.add
      .container(0, EYE_Y, [halo, iris, pupil])
      .setScrollFactor(0)
      .setDepth(EYES_DEPTH)
      .setVisible(false);
    for (const part of [halo, iris, pupil]) part.setScrollFactor(0);
    const eye: Eye = { side, slot, root, pupil };
    this.scheduleBlink(eye);
    return eye;
  }

  /**
   * Разложить темноту и глаза по нынешнему виду: полоса темноты слева и справа от комнаты, глаза — по её середине.
   * Полоса уже MIN_BAND — глаз нет; уже PAIR_MIN_BAND — один.
   */
  private readonly reflow = (): void => {
    const metrics = view();
    this.back.setSize(metrics.viewWidth, VIEW_HEIGHT);
    for (const eye of this.eyes) {
      const band = eye.side === 'left' ? metrics.voidLeftWidth : metrics.voidRightWidth;
      const isPair = band >= PAIR_MIN_BAND;
      const visible = band > MIN_BAND && (eye.slot === 0 || isPair);
      eye.root.setVisible(visible);
      if (!visible) {
        eye.pupil.setPosition(0, 0);
        continue;
      }
      // Пара не вылезает за полосу: между глазами не больше, чем позволяет её ширина.
      const spacing = isPair ? Math.min(PAIR_SPACING, Math.max(0, (band - 2 * EYE_MARGIN) / 2)) : 0;
      const middle = eye.side === 'left' ? band / 2 : metrics.viewWidth - band / 2;
      const offset = eye.slot === 0 ? -spacing : spacing;
      eye.root.setPosition(middle + offset, EYE_Y);
    }
  };

  /**
   * Каждый кадр зрачок сглаженно двигается к цели под курсором. Курсор приходит в пикселях холста:
   * делим на ZOOM и получаем единицы вида — те же, в которых стоят глаза (они приклеены к окну,
   * поэтому scroll камеры здесь не участвует).
   */
  private readonly track = (_time: number, delta: number): void => {
    const pointer = this.scene.input.activePointer;
    const pointerX = pointer.x / ZOOM;
    const pointerY = pointer.y / ZOOM;
    const k = 1 - Math.exp(-delta / SMOOTH_MS); // сглаживание, не зависящее от кадра: 1 - e^(-delta/τ)
    for (const eye of this.eyes) {
      if (!eye.root.visible) continue;
      const dx = pointerX - eye.root.x;
      const dy = pointerY - eye.root.y;
      const distance = Math.hypot(dx, dy);
      let targetX = 0;
      let targetY = 0;
      if (distance >= 1) {
        // курсор ровно на глазу (distance < 1) — цель в середине, (0, 0)
        const strength = Math.min(1, distance / LOOK_DISTANCE); // рядом с глазом зрачок почти не ходит
        targetX = (dx / distance) * PUPIL_SHIFT * strength;
        targetY = (dy / distance) * PUPIL_SHIFT * strength;
      }
      eye.pupil.x += (targetX - eye.pupil.x) * k;
      eye.pupil.y += (targetY - eye.pupil.y) * k;
    }
  };

  /** Моргание: через случайную паузу глаз смыкается и открывается, потом пауза заново. */
  private scheduleBlink(eye: Eye): void {
    this.scene.time.delayedCall(Phaser.Math.RND.between(BLINK_MIN, BLINK_MAX), () => {
      if (!eye.root.active) return;
      this.scene.tweens.add({
        targets: eye.root,
        scaleY: BLINK_SHUT,
        duration: BLINK_TIME,
        yoyo: true,
        ease: 'Sine.easeInOut',
        onComplete: () => this.scheduleBlink(eye),
      });
    });
  }
}
