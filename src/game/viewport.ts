import { CENTER_X, GAME_HEIGHT, GAME_WIDTH, VIEW_CENTER_X, VIEW_WIDTH, ZOOM } from './layout';

/**
 * Вид на окне шире 16:9. Холст растягивается по ширине окна (до потолка), комната остаётся тех же 1138 единиц
 * по центру вида, а по бокам открывается темнота с глазами (parts/voidSides.ts). Здесь только арифметика вида и
 * текущее состояние — ни Phaser, ни window: метрики считаются и тестами в Node.
 *
 * Вид (view) — это то, что приклеено к окну (setScrollFactor(0)): левый край 0, правый viewWidth, высота VIEW_HEIGHT.
 * Комната стоит в мире 0…VIEW_WIDTH, её центр CENTER_X; камера сдвинута так, чтобы этот центр был в середине вида,
 * поэтому комната в единицах вида занимает -scrollX … -scrollX + VIEW_WIDTH.
 */

export const TARGET_H = GAME_HEIGHT; // высота холста: раскладка увеличивается камерой в ZOOM раз
export const MIN_GAME_WIDTH = GAME_WIDTH; // 1920: 16:9 и уже — как раньше, без полей
export const MAX_GAME_WIDTH = 2700; // 2700 / ZOOM = 1600 единиц по ширине вида — дальше поля по краям окна
/** Самая широкая возможная полоса вида: по ней раскладываются текстуры на всю ширину (reveal.ts). */
export const MAX_VIEW_WIDTH = MAX_GAME_WIDTH / ZOOM;
const WIDE_SLACK = 0.005; // 16:9 с точностью до полупикселя — ещё не «широкое» окно
const SNAP_SCROLL = 0.5; // сдвиг меньше половины единицы считаем нулевым: раскладка 16:9 не дрожит

/** Размеры холста и вида для окна windowW × windowH. */
export interface ViewMetrics {
  /** Размер холста в пикселях: его вписывает Phaser (Scale.FIT). */
  gameWidth: number;
  gameHeight: number;
  /** Ширина вида в единицах раскладки: gameWidth / ZOOM. */
  viewWidth: number;
  /** Середина вида — для всего, что приклеено к окну. */
  viewCenterX: number;
  /** Сдвиг камеры по x: левый край вида в мировых координатах комнаты. */
  scrollX: number;
  /** Ширина тёмных полос по краям вида: слева и справа от комнаты, в единицах вида. */
  voidLeftWidth: number;
  voidRightWidth: number;
}

/**
 * Метрики вида. Окно 16:9 и уже — холст 1920×1080 и вид 1138 единиц, как раньше. Шире 16:9 — холст по ширине
 * окна, но не шире MAX_GAME_WIDTH; высота та же 1080, поэтому в ZOOM раз увеличивается всё то же, а по бокам
 * комнаты остаётся темнота. allowWide = false — телефон: вид остаётся 16:9 (мобильная раскладка не меняется).
 */
export function computeViewMetrics(windowW: number, windowH: number, allowWide = true): ViewMetrics {
  const width = Number.isFinite(windowW) && windowW > 0 ? windowW : GAME_WIDTH;
  const height = Number.isFinite(windowH) && windowH > 0 ? windowH : GAME_HEIGHT;
  const isWide = allowWide && width / height > 16 / 9 + WIDE_SLACK;
  const gameWidth = isWide
    ? Math.min(MAX_GAME_WIDTH, Math.max(MIN_GAME_WIDTH, Math.round((TARGET_H * width) / height)))
    : GAME_WIDTH;
  const gameHeight = TARGET_H;
  const viewWidth = gameWidth / ZOOM;
  const viewCenterX = viewWidth / 2;
  // Камера смотрит в середину комнаты, а не в ноль: иначе автомат уезжал бы влево на широком окне.
  const scrollX = Math.abs(CENTER_X - viewCenterX) < SNAP_SCROLL ? 0 : CENTER_X - viewCenterX;
  return {
    gameWidth,
    gameHeight,
    viewWidth,
    viewCenterX,
    scrollX,
    voidLeftWidth: scrollX < 0 ? -scrollX : 0,
    voidRightWidth: scrollX + viewWidth > VIEW_WIDTH ? scrollX + viewWidth - VIEW_WIDTH : 0,
  };
}

let wideAllowed = true; // телефон вид не расширяет (см. config.ts)
let current: ViewMetrics = computeViewMetrics(GAME_WIDTH, GAME_HEIGHT);
const listeners = new Set<(metrics: ViewMetrics) => void>();

/** Задать вид до создания игры: размер окна и можно ли его расширять (телефон — нет). */
export function initViewport(windowW: number, windowH: number, allowWide = true): ViewMetrics {
  wideAllowed = allowWide;
  current = computeViewMetrics(windowW, windowH, allowWide);
  return current;
}

/** Текущий вид. Всё, что раньше брало VIEW_WIDTH/VIEW_CENTER_X, читает ширину отсюда. */
export function view(): ViewMetrics {
  return current;
}

/**
 * Пересчитать вид после смены размера окна. Подписчиков зовём, только если вид правда изменился
 * (перетаскивание края окна шлёт resize десятки раз).
 */
export function setViewport(windowW: number, windowH: number): ViewMetrics {
  const next = computeViewMetrics(windowW, windowH, wideAllowed);
  const changed = next.gameWidth !== current.gameWidth || next.scrollX !== current.scrollX;
  current = next;
  if (changed) for (const listener of [...listeners]) listener(next);
  return next;
}

export function onViewportChange(listener: (metrics: ViewMetrics) => void): void {
  listeners.add(listener);
}

export function offViewportChange(listener: (metrics: ViewMetrics) => void): void {
  listeners.delete(listener);
}

/**
 * Насколько центр вида правее центра комнаты (VIEW_CENTER_X). На него сдвигаются панели, нарисованные
 * в координатах вида (пауза, планшет, настройки): на широком окне они остаются посередине экрана.
 */
export function viewShift(): number {
  return current.viewCenterX - VIEW_CENTER_X;
}
