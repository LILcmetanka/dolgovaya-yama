/**
 * Яндекс Игры: SDK площадки без Phaser — модуль проверяется в Node и ничего не знает про сцену и звук.
 *
 * Что он делает по требованиям площадки:
 * 1.1  — подключение /sdk.js относительным путём от корня сайта (скрипт в index.html, до этого модуля)
 *        и YaGames.init() до старта игры;
 * 1.19 — LoadingAPI.ready() один раз, когда первый кадр уже отрисован (зовёт GameScene по POST_RENDER);
 * 1.12 — GameplayAPI.start()/stop() на старте/конце игры и на паузе;
 * 1.3  — game_api_pause/game_api_resume площадки отдаются подписчикам (сцена ставит свою паузу);
 * 2.14 — язык площадки (environment.i18n.lang) отдаётся строкой, решение «менять ли язык» — у lang.ts;
 * 4.1–4.7 — полноэкранная реклама в логической паузе: показ идёт через колбэки, а пауза игры и звука —
 *          через переданные хуки (pause/resume), чтобы модуль не тянул за собой sound.ts и сцену.
 *
 * Без SDK (локальная разработка, localhost) все функции — тихие пустышки: игра работает как раньше,
 * в консоли ничего не появляется. Ошибка самого SDK на площадке ловится и пишется предупреждением.
 */

/** Язык игры, который понимает площадка. Остальные языки SDK оставляем русскому по умолчанию. */
export type PlatformLang = 'ru' | 'en';

/** Колбэки полноэкранной рекламы из документации SDK v2. */
interface AdvCallbacks {
  onOpen?: () => void;
  onClose?: (wasShown: boolean) => void;
  onError?: (error: unknown) => void;
}

interface AdvApi {
  showFullscreenAdv?: (options: { callbacks?: AdvCallbacks }) => void;
}

interface LoadingApi {
  ready?: () => void;
}

interface GameplayApi {
  start?: () => void;
  stop?: () => void;
}

/** То, что нам нужно от объекта SDK. Больше ничего не трогаем — типы SDK в проект не тянем. */
export interface YandexSdk {
  environment?: { i18n?: { lang?: string; tld?: string } };
  features?: { LoadingAPI?: LoadingApi; GameplayAPI?: GameplayApi };
  adv?: AdvApi;
  on?: (event: 'game_api_pause' | 'game_api_resume', handler: () => void) => unknown;
}

interface YaGamesApi {
  init: (options?: unknown) => Promise<YandexSdk>;
}

/** Хуки паузы вокруг рекламы: игра и звук замирают на время ролика и продолжаются после (п.4.7). */
export interface AdHooks {
  pause?: () => void;
  resume?: () => void;
}

/** Адреса, на которых SDK площадки не запускается: localhost и файл с диска — обычная разработка. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '']);

let sdk: YandexSdk | null = null;
let initPromise: Promise<boolean> | null = null;
let readySent = false; // LoadingAPI.ready() — ровно один раз
let gameplayOn = false; // GameplayAPI.start() не зовётся дважды подряд
const pauseHandlers = new Set<() => void>();
const resumeHandlers = new Set<() => void>();

/** Глобальный объект SDK: его кладёт скрипт из index.html. Нет скрипта — нет и объекта. */
function yaGames(): YaGamesApi | undefined {
  return (window as Window & { YaGames?: YaGamesApi }).YaGames;
}

/** Локальная страница: сюда площадка игру не пускает, SDK не нужен и не инициализируется. */
function isLocalPage(): boolean {
  const { protocol, hostname } = window.location;
  return protocol === 'file:' || LOCAL_HOSTS.has(hostname);
}

/**
 * Страница площадки: Яндекс (её домен) или iframe — Яндекс Игры открывают игру внутри своей страницы.
 * На своём хостинге (GitHub Pages и т. п.) index.html не грузит /sdk.js: игра работает сама по себе.
 */
function isPlatformPage(): boolean {
  if (window.parent !== window) return true;
  return /(^|\.)yandex\.(ru|com|net)$/.test(window.location.hostname);
}

/** SDK площадки есть и инициализирован. */
export function isYandex(): boolean {
  return sdk !== null;
}

/** Язык площадки: ru/en — то, что игра умеет; остальное — null (язык игры не меняем). */
export function platformLang(): PlatformLang | null {
  const lang = sdk?.environment?.i18n?.lang?.toLowerCase() ?? '';
  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('en')) return 'en';
  return null;
}

/**
 * Подключить SDK: YaGames.init(). Зовётся из main.ts до createGame — площадка требует инициализацию первой.
 * Возвращает true, только если SDK правда поднялся. Никогда не бросает: без SDK или с ошибкой — false.
 */
export function initYandex(): Promise<boolean> {
  initPromise ??= startSdk();
  return initPromise;
}

async function startSdk(): Promise<boolean> {
  if (isLocalPage() || !isPlatformPage()) return false; // разработка или свой хостинг: как раньше, без SDK
  // Скрипт /sdk.js подключает index.html до этого модуля — глобальный YaGames к этому моменту уже есть.
  // Нет его (скрипт не отдали, старый кэш страницы) — игра идёт без площадки, как локально.
  const api = yaGames();
  if (!api) return false;
  try {
    sdk = await api.init();
  } catch (error) {
    sdk = null;
    console.warn('[yandex] SDK площадки не запустился, игра идёт как обычно', error);
    return false;
  }
  // Пауза площадки (её меню, звонок, реклама): сцена ставит свою паузу через подписчиков.
  sdk.on?.('game_api_pause', () => forEach(pauseHandlers));
  sdk.on?.('game_api_resume', () => forEach(resumeHandlers));
  return true;
}

function forEach(handlers: Set<() => void>): void {
  for (const handler of [...handlers]) {
    try {
      handler();
    } catch (error) {
      console.warn('[yandex] обработчик площадки упал', error);
    }
  }
}

/** LoadingAPI.ready(): первый кадр отрисован, играть можно. Повторные вызовы и вызовы без SDK — молча. */
export function sdkReady(): void {
  if (readySent || !sdk) return;
  readySent = true;
  guarded(() => sdk?.features?.LoadingAPI?.ready?.());
}

/** GameplayAPI.start(): игрок в игре (новый забег, продолжение после паузы). */
export function gameplayStart(): void {
  if (!sdk || gameplayOn) return;
  gameplayOn = true;
  guarded(() => sdk?.features?.GameplayAPI?.start?.());
}

/** GameplayAPI.stop(): игра стоит (пауза, конец забега, экран улучшений). */
export function gameplayStop(): void {
  if (!sdk || !gameplayOn) return;
  gameplayOn = false;
  guarded(() => sdk?.features?.GameplayAPI?.stop?.());
}

/** Метод SDK может бросить или пропасть в старой версии — площадка не должна ломать игру. */
function guarded(action: () => void): void {
  try {
    action();
  } catch (error) {
    console.warn('[yandex] метод SDK не сработал', error);
  }
}

/** Подписка на паузу площадки; возвращает отписку. */
export function onPlatformPause(handler: () => void): () => void {
  pauseHandlers.add(handler);
  return () => pauseHandlers.delete(handler);
}

/** Подписка на продолжение площадки; возвращает отписку. */
export function onPlatformResume(handler: () => void): () => void {
  resumeHandlers.add(handler);
  return () => resumeHandlers.delete(handler);
}

/**
 * Полноэкранная реклама в логической паузе. Зовётся из сцены, когда игра и так стоит (конец забега),
 * и не чаще одного раза за забег — это решает вызывающий.
 *
 * Колбэки: onOpen — ролик на экране, пауза; onClose/onError — продолжить. Promise разрешается
 * после того, как игра снова пошла, со значением «ролик показан». Без SDK — сразу false, без паузы.
 */
export function showFullscreenAd(hooks: AdHooks = {}): Promise<boolean> {
  const adv = sdk?.adv;
  const show = adv?.showFullscreenAdv;
  if (!adv || typeof show !== 'function') return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (shown: boolean): void => {
      if (settled) return;
      settled = true;
      hooks.resume?.();
      resolve(shown);
    };
    try {
      show.call(adv, {
        callbacks: {
          // Пауза именно на открытии: если ролика нет, игра и не вставала.
          onOpen: () => hooks.pause?.(),
          onClose: (wasShown: boolean) => finish(Boolean(wasShown)),
          onError: () => finish(false),
        },
      });
    } catch {
      finish(false);
    }
  });
}
