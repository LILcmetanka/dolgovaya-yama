/**
 * Язык игры: русский или английский. Без Phaser.
 * В первый раз язык берётся из браузера (русский браузер — русский, иначе английский),
 * потом — тот, что выбрал игрок (L или «RU/EN» в углу); выбор запоминается в localStorage.
 * Все надписи — здесь, в TEXTS, а названия и описания предметов и амулетов — рядом с ними, в items.ts и amulets.ts.
 */

export type Lang = 'ru' | 'en';

/** Надпись на двух языках. */
export type Words = Record<Lang, string>;

const LANG_KEY = 'dolgovaya-yama-lang'; // ключ выбранного языка в localStorage

/** Все надписи игры. Текста на экране минимум — поэтому их так мало. */
const TEXTS = {
  debt: { ru: 'ДОЛГ', en: 'DEBT' }, // на записке
  goal: { ru: 'ЦЕЛЬ', en: 'GOAL' }, // на второй записке — над экраном на стене
  again: { ru: 'ЗАНОВО', en: 'AGAIN' },
  debtsPaid: { ru: 'Долгов закрыто', en: 'Debts paid' },
  best: { ru: 'Рекорд', en: 'Best' },
  // Экран победы: набрано 1 000 000 за забег — на экране автомата заголовок, под ним итог и «ЗАНОВО» с «ДАЛЬШЕ».
  // «ДАЛЬШЕ» продолжает тот же забег с целью 10 000 000 — там уже экран РЕКОРД и только «ЗАНОВО».
  victory: { ru: 'ПОБЕДА', en: 'VICTORY' },
  record: { ru: 'РЕКОРД', en: 'RECORD' },
  continueRun: { ru: 'ДАЛЬШЕ', en: 'CONTINUE' },
  victoryScore: { ru: 'Набрано: {0} · рекорд: {1}', en: 'Earned: {0} · record: {1}' },
  newSymbol: { ru: 'НОВЫЙ СИМВОЛ', en: 'NEW SYMBOL' },
  warning: { ru: 'ВНИМАНИЕ', en: 'WARNING' },
  phase: { ru: 'ФАЗА', en: 'PHASE' }, // «ФАЗА 2» на стекле
  // Экранчик доли черепов слева от сетки — что он значит (замечание 19: черепа растут сами, фаза 2 даёт прокрутку).
  skullShareTitle: { ru: 'Доля черепов', en: 'Skull share' },
  skullShareWhat: {
    ru: 'Столько клеток автомата — 💀. Каждый раунд доля растёт; 🧄 уменьшает её вдвое до конца раунда',
    en: 'That much of the machine is 💀. The share grows every round; 🧄 halves it until the round ends',
  },
  phase2Title: { ru: 'Фаза 2', en: 'Phase 2' },
  phase3Choices: {
    ru: 'ФАЗА 3: кассета или другие покупки?\nСделка Дилера: взять или отказаться?',
    en: 'PHASE 3: rewind tape or other items?\nDealer offer: accept or decline?',
  },
  // Подсказка к знаку фазы 2: знак ×▲ автор убрал (DONTLIKE б.1), поэтому сейчас эти две строки нигде не показываются.
  // Оставлены резервом: вернуть знак в PHASE_SIGNS — и подсказка снова заработает, тексты готовы.
  phase2What: {
    ru: '+1 прокрутка в каждом раунде; доля черепов растёт с каждым раундом сама',
    en: '+1 spin every round; the skull share grows on its own every round',
  },
  debtCovered: { ru: 'ДАЛЬШЕ — ПРИБЫЛЬ', en: "NOW IT'S PROFIT" }, // на стекле: на долг хватает — дальше крутишь себе в плюс
  // Цель забега: новость на стекле, когда набранное перевалило порог (сама цель — на записке над экраном).
  chipsMilestone: { ru: 'НАБРАНО {0}', en: '{0} EARNED' },
  patternNew: { ru: 'НОВЫЙ ПАТТЕРН ×{0}', en: 'NEW PATTERN ×{0}' }, // на стекле: паттерн выпал впервые
  patternKnown: { ru: 'ПАТТЕРН ×{0}', en: 'PATTERN ×{0}' }, // он уже открывался раньше (например, до отката кассетой)
  rerollAskRespin: { ru: 'ПЕРЕКРУТИТЬ?', en: 'RESPIN?' }, // новость на стекле: перемешка заряжена
  rerollAskSwap: { ru: 'ПОДМЕНА?', en: 'SWAP?' },
  // Раунд спасения (шаг 27; сообщения вместо полосы — шаг 32): на экране автомата короткая заставка, на стекле
  // паттернов — подсказка после прокрутки. Счётчик оставшихся прокруток живёт только внутри подсказки.
  rescueAlert1: { ru: 'ВНИМАНИЕ!', en: 'WARNING!' },
  rescueAlert2: { ru: 'АКТИВИРОВАН ПОСЛЕДНИЙ ШАНС', en: 'LAST CHANCE ACTIVATED' },
  rescueAlert3: { ru: 'СОБЕРИ ЛЮБОЙ ПАТТЕРН ЧТОБЫ ВЫЖИТЬ', en: 'LAND ANY PATTERN TO SURVIVE' },
  // Вторая и следующие ямы за сессию: полное объяснение уже было — только короткая строка (DONTLIKE п.6).
  rescueLastChanceShort: { ru: 'ПОСЛЕДНИЙ ШАНС', en: 'LAST CHANCE' },
  rescueFreezeHint: { ru: 'ЗАМОРОЗЬ СТОЛБЕЦ · ОСТАЛОСЬ {0}', en: 'FREEZE A COLUMN · {0} LEFT' },
  rescuePullHint: { ru: 'КРУТИ РЫЧАГ · ОСТАЛОСЬ {0}', en: 'PULL THE LEVER · {0} LEFT' },
  rescueLastSpin: { ru: 'ПОСЛЕДНЯЯ ПРОКРУТКА', en: 'LAST SPIN' },
  rescueSurvived: { ru: 'ПАТТЕРН СОБРАН', en: 'PATTERN LANDED' },
  // Провал спасения текстов больше не имеет: он сразу кончает забег (KABOOM, шаг 34).
  // Память амулетов (шаг 38, DONTLIKE п.2): на старте забега — список амулетов прошлого забега, бесплатно.
  // Это тот же экранный список, что у улучшений и выбора автомата (шаг 37): строки на экране автомата.
  memoryPickTitle: { ru: 'АМУЛЕТ ИЗ ПРОШЛОГО ЗАБЕГА', en: 'AMULET FROM THE LAST RUN' },
  memoryPickWhat: { ru: 'Возьми один бесплатно — или откажись', en: 'Take one for free — or refuse' },
  memoryPickMore: { ru: 'Можно взять ещё один: {0}', en: 'You can take one more: {0}' },
  // Улучшения после смерти (шаг 28, upgrades.ts): экран после гибели, три карточки, второе — за 6 билетов
  // из остатка погибшего забега. Название и описание каждого улучшения — ниже, ключами из upgrades.ts.
  upgTitle: { ru: 'УЛУЧШЕНИЯ', en: 'UPGRADES' },
  upgFreeHint: { ru: 'Возьми одно бесплатно', en: 'Take one for free' },
  upgSecondHint: { ru: 'Второе — {0} билетов · у тебя {1}', en: 'A second one is {0} tickets · you have {1}' },
  upgSecondNoTickets: { ru: 'На второе не хватает билетов', en: 'Not enough tickets for a second one' },
  upgGroupSpins: { ru: 'ПРОКРУТКИ', en: 'SPINS' },
  upgGroupDebt: { ru: 'ДОЛГ', en: 'DEBT' },
  upgGroupChips: { ru: 'ФИШКИ', en: 'CHIPS' },
  upgGroupTickets: { ru: 'БИЛЕТЫ', en: 'TICKETS' },
  upgGroupItems: { ru: 'ПРЕДМЕТЫ', en: 'ITEMS' },
  upgGroupAmulets: { ru: 'АМУЛЕТЫ', en: 'AMULETS' },
  upgGroupGrid: { ru: 'СЕТКА', en: 'GRID' },
  upgGroupShop: { ru: 'МАГАЗИН', en: 'SHOP' },
  upgGroupTape: { ru: 'КАССЕТА', en: 'TAPE' },
  upgGroupOther: { ru: 'ПРОЧЕЕ', en: 'OTHER' },
  upgTake: { ru: 'ВЗЯТЬ', en: 'TAKE' },
  upgBought: { ru: 'ВЗЯТО', en: 'TAKEN' },
  // №1–15 первой партии (28а). Текст описания — то же, что в upgradeEffects: числа обязаны совпадать.
  upgSpinFirstRound: { ru: 'Первый рывок', en: 'Fast start' },
  upgSpinFirstRoundWhat: { ru: '+1 прокрутка в первом раунде', en: '+1 spin in the first round' },
  upgSpinCap: { ru: 'Запас прокруток', en: 'Spin reserve' },
  upgSpinCapWhat: { ru: '+2 к потолку прокруток за раунд', en: '+2 to the spin cap per round' },
  upgSpinSkullFree: { ru: 'Прокрутка за череп', en: 'Skull spin' },
  upgSpinSkullFreeWhat: { ru: 'Бесплатная прокрутка после первого паттерна черепов в раунде', en: 'A free spin after the first skull pattern in a round' },
  upgDebtStart: { ru: 'Легче на старте', en: 'Lighter start' },
  upgDebtStartWhat: { ru: 'Стартовый долг −5%', en: 'Starting debt −5%' },
  upgDebtGrowth: { ru: 'Долг растёт медленнее', en: 'Slower debt growth' },
  upgDebtGrowthWhat: { ru: 'Рост долга ×3,6 → ×3,4', en: 'Debt growth ×3.6 → ×3.4' },
  upgDebtForgive: { ru: 'Прощение долга', en: 'Debt amnesty' },
  upgDebtForgiveWhat: { ru: 'Первый долг забега прощается раз в пять забегов', en: 'The first debt is forgiven once every five runs' },
  upgDebtDefer: { ru: 'Отсрочка', en: 'Deferral' },
  upgDebtDeferWhat: { ru: 'Раз за забег долг платится на раунд позже (он прибавится к следующему)', en: 'Once per run the debt is paid a round later (it adds to the next one)' },
  upgWinPatterns: { ru: 'Дороже паттерны', en: 'Richer patterns' },
  upgWinPatternsWhat: { ru: 'Выигрыш паттернов +5%', en: 'Pattern wins +5%' },
  upgWinInterest: { ru: 'Лучше проценты', en: 'Better interest' },
  upgWinInterestWhat: { ru: 'Проценты на остаток +5%', en: 'Interest on your chips +5%' },
  upgWinPiggy: { ru: 'Щедрая копилка', en: 'Generous piggy' },
  upgWinPiggyWhat: { ru: 'Копилка даёт +1 фишку за прокрутку', en: 'The piggy bank pays +1 chip per spin' },
  upgWinInsurance: { ru: 'Щедрая страховка', en: 'Better insurance' },
  upgWinInsuranceWhat: { ru: 'Страховка возвращает 80% вместо 75%', en: 'Insurance returns 80% instead of 75%' },
  // №16–30 второй партии (28б): билеты, предметы, амулеты. Числа описаний — те же, что в константах upgrades.ts.
  upgTicketStart: { ru: 'Билет на старте', en: 'Ticket up front' },
  upgTicketStartWhat: { ru: '+1 билет в начале забега', en: '+1 ticket at the start of a run' },
  upgTicketThird: { ru: 'Билет за третий долг', en: 'Third-debt ticket' },
  upgTicketThirdWhat: { ru: '+1 билет за долг, закрытый в третьем раунде (только в третьем)', en: '+1 ticket for the debt closed in round three (round three only)' },
  upgTicketJackpot: { ru: 'Второй за джекпот', en: 'Jackpot bonus ticket' },
  upgTicketJackpotWhat: { ru: 'Джекпот даёт на 1 билет больше', en: 'The jackpot pays 1 more ticket' },
  upgItemPrice: { ru: 'Дешевле предметы', en: 'Cheaper items' },
  upgItemPriceWhat: { ru: 'Предметы в магазине дешевле на 10%', en: 'Shop items cost 10% less' },
  upgItemClover: { ru: 'Тяжёлый клевер', en: 'Heavier clover' },
  upgItemCloverWhat: { ru: 'Клевер 🍀 выпадает чаще: вес +1', en: 'Clover 🍀 drops more often: weight +1' },
  upgItemCherry: { ru: 'Спелые вишни', en: 'Ripe cherries' },
  upgItemCherryWhat: { ru: 'Вишни 🍒 выпадают чаще: вес +1', en: 'Cherries 🍒 drop more often: weight +1' },
  upgItemHammer: { ru: 'Бережливый молот', en: 'Thrifty hammer' },
  upgItemHammerWhat: { ru: 'Молот не тратится на прокрутке без выигрыша', en: 'The hammer is not spent on a spin without a win' },
  upgAmuletPrice: { ru: 'Дешевле амулеты', en: 'Cheaper amulets' },
  upgAmuletPriceWhat: { ru: 'Амулеты дешевле на 1 билет (не меньше 1)', en: 'Amulets cost 1 ticket less (at least 1)' },
  upgAmuletCopy: { ru: 'Ещё копия', en: 'One more copy' },
  upgAmuletCopyWhat: { ru: '+1 к потолку копий любого амулета (берётся дважды)', en: '+1 to the copy cap of every amulet (can be taken twice)' },
  upgAmuletSocket: { ru: 'Первое гнездо', en: 'First socket' },
  upgAmuletSocketWhat: { ru: 'Первое гнездо в забеге — бесплатно', en: 'The first socket of a run is free' },
  upgAmuletRare: { ru: 'Редкий в витрине', en: 'Rare on display' },
  upgAmuletRareWhat: { ru: 'В первом магазине всегда есть редкий амулет', en: 'The first shop always offers a rare amulet' },
  upgAmuletDeath: { ru: 'Амулет в памяти', en: 'Amulet in memory' },
  upgAmuletDeathWhat: { ru: 'На старте забега из прошлого берут не один амулет, а два — оба бесплатно', en: 'At the start of a run you take two amulets from the last run instead of one — both free' },
  // №31–40 третьей партии (28в): сетка и магазин. Числа описаний — те же, что в константах upgrades.ts.
  upgGridSkull: { ru: 'Реже черепа', en: 'Fewer skulls' },
  upgGridSkullWhat: { ru: 'Доля черепов ниже на 1 % — складывается со сделками и колокольчиком', en: 'The skull share is 1% lower — stacks with deals and the little bell' },
  upgGridJoker: { ru: 'Джокер на старте', en: 'Joker start' },
  upgGridJokerWhat: { ru: 'На первой сетке забега есть джокер 🃏', en: 'The first grid of a run has a joker 🃏' },
  upgGridSymbol: { ru: 'Свой первый символ', en: 'Your first symbol' },
  upgGridSymbolWhat: { ru: 'Перед забегом выбери символ: он выпадет на первой сетке', en: 'Before the run, pick a symbol: it lands on the first grid' },
  upgGridJackpot: { ru: 'Джекпот ×120', en: 'Jackpot ×120' },
  upgGridJackpotWhat: { ru: 'Джекпот платит ×120 вместо ×100', en: 'The jackpot pays ×120 instead of ×100' },
  upgGridBlood: { ru: 'Кровь чаще', en: 'More blood' },
  upgGridBloodWhat: { ru: 'Кровь 🩸 выпадает чаще: вес +2', en: 'Blood 🩸 drops more often: weight +2' },
  upgShopDiscount: { ru: 'Скидка 10%', en: '10% off' },
  upgShopDiscountWhat: { ru: 'Всё в магазине дешевле на 10% — складывается со скидкой сделки', en: 'Everything in the shop costs 10% less — stacks with a deal discount' },
  upgShopTicket: { ru: 'Дешёвый билет', en: 'Cheap ticket' },
  upgShopTicketWhat: { ru: 'Первый билет за фишки — 30% банка вместо 40%; шаг роста прежний', en: 'The first ticket for chips costs 30% of your chips instead of 40%; the growth step is unchanged' },
  upgShopAmulet: { ru: 'Мини-чемодан дешевле', en: 'Cheaper mini case' },
  upgShopAmuletWhat: { ru: 'Амулет за фишки в мини-чемодане стоит вдвое меньше', en: 'The amulet for chips in the mini case costs half as much' },
  upgShopGift: { ru: 'Подарок в магазине', en: 'Shop gift' },
  upgShopGiftWhat: { ru: 'В первом магазине забега — один случайный предмет бесплатно', en: 'One random item is free in the first shop of a run' },
  // №42, 44, 45 четвёртой партии (28г): кассета. Числа описаний — те же, что в константах upgrades.ts.
  upgTapeStreak: { ru: 'Серия на плёнке', en: 'Streak on tape' },
  upgTapeStreakWhat: { ru: 'Откат кассетой не сбрасывает серию: множитель остаётся, какой был', en: 'Rewinding does not reset the streak: the multiplier stays as it was' },
  upgTapeFree: { ru: 'Кассета бесплатно', en: 'Free tape' },
  upgTapeFreeWhat: { ru: 'Кассета в магазине бесплатна: билеты за неё не платишь', en: 'The tape in the shop is free: no tickets for it' },
  upgTapeTickets: { ru: 'Билеты с плёнки', en: 'Tickets off the tape' },
  upgTapeTicketsWhat: { ru: 'Откат возвращает билеты, потраченные после записи — не больше, чем потрачено', en: 'Rewinding returns the tickets spent after recording — no more than you spent' },
  // №48–50 четвёртой партии (28г): прочее. №46 «Рекорд в кармане» и №47 «Билет за ачивку» удалены шагом 38.
  upgMachineNoSwap: { ru: 'Автомат не меняется', en: 'The machine stays' },
  upgMachineNoSwapWhat: { ru: 'В начале раунда автомат больше не меняется сам', en: 'The machine no longer swaps on its own at the start of a round' },
  upgMachinePick: { ru: 'Свой автомат', en: 'Your machine' },
  upgMachinePickWhat: { ru: 'В начале забега выбираешь автомат из трёх', en: 'At the start of a run, pick a machine out of three' },
  upgSkullCancel: { ru: 'Отмена черепа', en: 'Skull cancel' },
  upgSkullCancelWhat: { ru: 'Раз за забег можно отменить выпавший череп: кон цел, серия на месте', en: 'Once per run you can cancel a landed skull: the pot is safe and the streak stays' },
  // Выбор стартового автомата (улучшение №49): список в начале забега на экране автомата (шаг 37).
  machinePickTitle: { ru: 'СТАРТОВЫЙ АВТОМАТ', en: 'STARTING MACHINE' },
  machinePickWhat: { ru: 'Выбери автомат: с него начнётся забег', en: 'Pick a machine: the run starts on it' },
  // Отмена черепа (улучшение №50): строка списка на экране автомата, видна, только пока череп можно отменить.
  skullCancel: { ru: 'ОТМЕНИТЬ ЧЕРЕП', en: 'CANCEL SKULL' },
  skullCancelTitle: { ru: 'ЧЕРЕП ВЫПАЛ', en: 'A SKULL LANDED' },
  skullCancelCaption: { ru: 'Раз за забег — можно оставить кон и серию', en: 'Once per run — keep the pot and the streak' },
  skullCancelWhat: { ru: 'Кон и серия останутся как были', en: 'The pot and the streak stay as they were' },
  skullCancelled: { ru: 'ЧЕРЕП ОТМЕНЁН', en: 'SKULL CANCELLED' },
  // №33: выбор первого символа забега — список символов и их весов на экране автомата.
  symbolPickTitle: { ru: 'ПЕРВЫЙ СИМВОЛ', en: 'FIRST SYMBOL' },
  symbolPickWhat: { ru: 'Выбери символ: он выпадет на первой сетке забега', en: 'Pick a symbol: it lands on the first grid of the run' },
  symbolPickWeight: { ru: 'вес {0}', en: 'weight {0}' },
  symbolPickPrice: { ru: 'цена {0}', en: 'pays {0}' },
  // Общие подписи списков на экране автомата (шаг 37): текстовая кнопка справа.
  screenPick: { ru: 'ВЫБРАТЬ', en: 'PICK' },
  screenSell: { ru: 'ПРОДАТЬ', en: 'SELL' },
  // Действия вне прокрутки (шаг 29): табличка на стене и панель с шестью действиями.
  actionsSign: { ru: 'ДЕЙСТВИЯ', en: 'ACTIONS' },
  actionsSignHint: { ru: 'между прокрутками', en: 'between spins' },
  actionsTitle: { ru: 'ДЕЙСТВИЯ ВНЕ ПРОКРУТКИ', en: 'BETWEEN SPINS' },
  actionsWhat: {
    ru: 'Обмен символа, лотерея, обслуживание, кража, продажа символа, долговая биржа. Каждое — раз за раунд',
    en: 'Symbol swap, lottery, servicing, theft, symbol sale, debt exchange. Each once per round',
  },
  actionsCaption: {
    ru: 'Каждое действие — раз в раунде',
    en: 'Each action once a round',
  },
  actionExchange: { ru: 'ОБМЕН СИМВОЛА', en: 'SYMBOL SWAP' },
  actionExchangeWhat: {
    ru: 'Поменять веса двух символов автомата местами до конца раунда',
    en: 'Swap the weights of two machine symbols until the round ends',
  },
  actionExchangeFrom: { ru: 'Что убрать: символ с сетки', en: 'What to swap out: a symbol on the grid' },
  actionExchangeTo: { ru: 'На что менять: символ автомата', en: 'What to swap in: a machine symbol' },
  actionExchangeDone: { ru: 'СИМВОЛ ОБМЕНЯН', en: 'SYMBOL SWAPPED' },
  actionLottery: { ru: 'ЛОТЕРЕЯ', en: 'LOTTERY' },
  actionLotteryWhat: {
    ru: 'Случайный баф или дебаф на раунд: выигрыш, черепа или прокрутки',
    en: 'A random buff or debuff for the round: wins, skulls or spins',
  },
  actionLotteryWinUp: { ru: 'ЛОТЕРЕЯ: ВЫИГРЫШ +25%', en: 'LOTTERY: WINS +25%' },
  actionLotteryWinDown: { ru: 'ЛОТЕРЕЯ: ВЫИГРЫШ −20%', en: 'LOTTERY: WINS −20%' },
  actionLotterySkullDown: { ru: 'ЛОТЕРЕЯ: ЧЕРЕПА РЕЖЕ', en: 'LOTTERY: FEWER SKULLS' },
  actionLotterySkullUp: { ru: 'ЛОТЕРЕЯ: ЧЕРЕПА ЧАЩЕ', en: 'LOTTERY: MORE SKULLS' },
  actionLotterySpinsUp: { ru: 'ЛОТЕРЕЯ: +2 ПРОКРУТКИ', en: 'LOTTERY: +2 SPINS' },
  actionLotterySpinsDown: { ru: 'ЛОТЕРЕЯ: −1 ПРОКРУТКА', en: 'LOTTERY: −1 SPIN' },
  actionService: { ru: 'ОБСЛУЖИВАНИЕ АВТОМАТА', en: 'MACHINE SERVICING' },
  actionServiceWhat: {
    ru: 'Черепа реже на 4% два раунда: этот и следующий (доля долга, но не меньше 30 фишек)',
    en: 'Skulls 4% rarer for two rounds: this one and the next (a share of the debt, at least 30 chips)',
  },
  actionServiceDone: { ru: 'АВТОМАТ ОБСЛУЖЕН', en: 'MACHINE SERVICED' },
  actionServiceActive: { ru: 'уже чистится', en: 'already serviced' },
  actionTheft: { ru: 'КРАЖА', en: 'THEFT' },
  actionTheftWhat: {
    // Шаг 42: строку чуть укоротили — описание должно влезать в две строки 12 px, как у остальных действий.
    ru: 'Вытащить кон из кассы Коллектора: провал — последний шанс, успех — фишки и рост шанса',
    en: 'Take the pot from the Collector: failure is your last chance, success pays. The odds grow each round',
  },
  actionTheftDone: { ru: 'УКРАЛ!', en: 'STOLEN!' },
  actionSale: { ru: 'ПРОДАЖА СИМВОЛА', en: 'SYMBOL SALE' },
  actionSaleWhat: {
    // Шаг 42: тоже короче на слово — две строки 12 px, как у остальных действий.
    ru: 'Убрать символ из автомата и получить его цену за каждую клетку — с поправкой на разгон',
    en: 'Remove a symbol from the machine and get its price for every cell — scaled by the current multiplier',
  },
  actionSalePick: { ru: 'Что продать: символ с сетки', en: 'What to sell: a symbol on the grid' },
  // №8 (шаг 38): формула словами — цена символа × клетки × множитель серии (без потолка).
  actionSaleNote: { ru: 'цена {0} × {1} кл. × {2} = {3}', en: 'pays {0} × {1} cells × {2} = {3}' },
  actionSaleDone: { ru: 'СИМВОЛ ПРОДАН', en: 'SYMBOL SOLD' },
  actionDebt: { ru: 'ДОЛГОВАЯ БИРЖА', en: 'DEBT EXCHANGE' },
  actionDebtWhat: { ru: 'Заплати {0} сейчас — следующий долг меньше на {1}', en: 'Pay {0} now — the next debt drops by {1}' },
  actionDebtDone: { ru: 'ДОЛГ ВЫКУПЛЕН', en: 'DEBT BOUGHT' },
  actionDebtUsed: { ru: 'уже выкуплен', en: 'already bought' },
  actionUsed: { ru: 'уже в этом раунде', en: 'already this round' },
  actionNoGrid: { ru: 'сначала прокрути', en: 'spin first' },
  actionNoTickets: { ru: 'мало билетов', en: 'not enough tickets' },
  actionNoChips: { ru: 'мало фишек', en: 'not enough chips' },
  actionDev: { ru: 'в ТЕСТ нельзя', en: 'not in TEST' },
  actionChips: { ru: '{0} фишек', en: '{0} chips' },
  actionTickets: { ru: '{0} 🎟', en: '{0} 🎟' },
  actionPick: { ru: 'выбор', en: 'pick' },
  actionRisk: { ru: 'риск', en: 'risk' },
  // Мини-чемодан за фишки (DONTLIKE п.7): отказы — строкой на экране автомата, без окон.
  miniCaseNoSocket: { ru: 'НЕТ СВОБОДНОГО ГНЕЗДА', en: 'NO FREE SOCKET' },
  miniCaseNoChips: { ru: 'МАЛО ФИШЕК', en: 'NOT ENOUGH CHIPS' },
  miniCaseUsed: { ru: 'АМУЛЕТЫ ЗА ФИШКИ УЖЕ ВЗЯТЫ', en: 'CHIP AMULETS ALREADY TAKEN' },
  miniCaseNoCopies: { ru: 'КОПИЙ БОЛЬШЕ НЕТ', en: 'NO MORE COPIES' },
  // №10: долг отложен — сообщение на экране автомата перед магазином.
  debtDeferred: { ru: 'ДОЛГ ОТЛОЖЕН', en: 'DEBT DEFERRED' },
  // №8 (шаг 38): первый долг забега прощён — новость на стекле, чтобы игрок видел, что улучшение сработало.
  debtForgiven: { ru: 'ДОЛГ ПРОЩЁН', en: 'DEBT FORGIVEN' },
  pause: { ru: 'ПАУЗА', en: 'PAUSE' }, // над знаком паузы
  // Экран на стене (WallScreen): вкладки и их надписи.
  tabSymbols: { ru: 'СИМВОЛЫ', en: 'SYMBOLS' },
  tabWho: { ru: 'КТО ЕСТЬ КТО', en: "WHO'S WHO" },
  tabItems: { ru: 'ПРЕДМЕТЫ', en: 'ITEMS' },
  tabAchievements: { ru: 'АЧИВКИ', en: 'ACHIEVEMENTS' }, // вкладка планшета: все ачивки, полученные и нет
  tabEmpty: { ru: 'Пока ничего не встретил', en: 'Nothing met yet' },
  // Режим разработчика: раздел «?» на планшете (строка с кодом) и его вкладка «ТЕСТ».
  devTab: { ru: 'ТЕСТ', en: 'TEST' },
  devCodeAsk: { ru: 'КОД', en: 'CODE' },
  devCodeHint: { ru: 'Enter — подтвердить', en: 'Enter to confirm' },
  devConfirm: { ru: 'ОК', en: 'OK' },
  devCodeWrong: { ru: 'НЕВЕРНО', en: 'WRONG' },
  devItems: { ru: 'ПРЕДМЕТЫ', en: 'ITEMS' },
  devAmulets: { ru: 'АМУЛЕТЫ', en: 'AMULETS' },
  devChips: { ru: '+{0} фишек', en: '+{0} chips' },
  devTickets: { ru: '+{0} билетов', en: '+{0} tickets' },
  devExit: { ru: 'ВЫЙТИ', en: 'EXIT' },
  whoCollector: { ru: 'Коллектор', en: 'Collector' },
  whoCollectorWhat: {
    ru: 'За долгом; не хватило фишек — раунд спасения',
    en: 'For the debt; short on chips — rescue round',
  },
  whoDealer: { ru: 'Дилер', en: 'Dealer' },
  whoDealerWhat: {
    ru: 'Предлагает сделку: баф за дебаф',
    en: 'Offers a deal: a buff for a debuff',
  },
  // Сделки Дилера (dealerGame.ts): карта на сукне — две подписи и две строки (сами тексты сделок — в dealerGame.PACTS).
  pactBonus: { ru: 'ПОЛУЧАЕШЬ', en: 'YOU GET' },
  pactCost: { ru: 'ПЛАТИШЬ', en: 'YOU PAY' },
  pactRefuse: { ru: 'ОТКАЗАТЬСЯ', en: 'REFUSE' }, // кнопка внизу сукна, перед ней ✕
  pactPickSymbol: { ru: 'ВЫБЕРИ СИМВОЛ', en: 'PICK A SYMBOL' }, // карта №11: ряд кнопок-символов на сукне
  pactPickMachine: { ru: 'ВЫБЕРИ АВТОМАТ', en: 'PICK A MACHINE' }, // карта №38: три кнопки-автомата на сукне
  pactAmuletBurned: { ru: 'АМУЛЕТ СГОРЕЛ', en: 'THE AMULET BURNED' }, // сделка №34: следующий купленный сгорает сразу
  pactNews: { ru: 'СДЕЛКА: {0} / {1}', en: 'DEAL: {0} / {1}' }, // новость на стекле, когда сделку взяли
  pactOver: { ru: 'СДЕЛКА КОНЧИЛАСЬ', en: 'THE DEAL IS OVER' }, // новость на стекле, когда срок вышел
  pactNoRoom: { ru: 'НЕТ МЕСТА ПОД АМУЛЕТ', en: 'NO ROOM FOR AN AMULET' }, // карта №13: сосуд занят — взять нельзя
  shopClosedByPact: { ru: 'МАГАЗИН ЗАКРЫТ СДЕЛКОЙ', en: 'SHOP CLOSED BY THE DEAL' }, // вместо панели магазина
  closedSocket: { ru: 'Закрытое гнездо', en: 'Locked socket' },
  closedSocketHow: { ru: 'Открывается за билеты в витрине', en: 'Opens for tickets in the showcase' },
  socket: { ru: 'Гнездо', en: 'Socket' },
  socketWhat: { ru: 'Ещё одно место для амулета', en: 'One more place for an amulet' },
  // Маленький автомат в магазине (DONTLIKE п.8): дверцы нет, товар и цены видны сразу; внизу — плашка выдачи.
  ticket: { ru: 'Билет', en: 'Ticket' }, // без эмодзи 🎟: билет в игре — одна красная картинка (decor.ts)
  ticketWhat: { ru: 'На амулеты и гнёзда', en: 'Buys amulets and sockets' },
  // Билет за фишки — четвёртый ряд торгового автомата (шаг 13): цена — доля фишек на руках, и она растёт с покупками.
  shopTicket: { ru: 'Билет', en: 'Ticket' },
  shopTicketWhat: {
    ru: 'Один билет за долю фишек на руках; каждый следующий дороже',
    en: 'One ticket for a share of your chips; each next one costs more',
  },
  // Потолок билетов за магазин (items.TICKETS_PER_SHOP): ряд погас после покупки — почему и где взять ещё.
  shopTicketSold: {
    ru: 'За заход больше не продают — приходи в следующий магазин',
    en: 'No more this visit — come back to the next shop',
  },
  drum: { ru: 'Барабан', en: 'Wheel' }, // колесо в магазине
  drumWhat: { ru: 'Крути за фишки. Каждая следующая прокрутка — цена ×{0}', en: 'Spin for chips. Each next spin: price ×{0}' },
  tape: { ru: 'Кассета', en: 'Cassette' },
  tapeWhat: { ru: 'Запиши забег как есть — и вернись к записи, когда попадёшь в беду. Автомат съест кассету', en: 'Record the run as it is — and go back to it when things go wrong. The machine eats the tape' },
  tapeBlank: { ru: 'Чистая. Между прокрутками — запиши забег как есть, переписать нельзя', en: 'Blank. Between spins — record the run as it is, no re-recording' },
  tapeRecorded: { ru: 'Записано. Между прокрутками — вернись к записи', en: 'Recorded. Between spins — go back to the recording' },
  vcr: { ru: 'Видеомагнитофон', en: 'VCR' },
  vcrWhat: { ru: 'Кассета к нему — в магазине', en: 'Its cassette is sold in the shop' },
  // Полка предметов: закрытое место говорит, чем открывается (раньше — заколочено досками, теперь кодовый замок).
  closedSlot: { ru: 'Закрытое место', en: 'Locked slot' },
  closedSlotHow: { ru: 'Открывается за фишки в магазине', en: 'Opens for chips in the shop' },
  shelfSlot: { ru: 'Место на полке', en: 'Shelf slot' },
  shelfSlotWhat: { ru: 'Ещё одна клетка для предмета', en: 'One more place for an item' },
  // Включённые предметы у экрана: четыре места, лишний предмет не включается, пока место не освободили кликом.
  effectsFull: { ru: 'Все 4 места заняты — снимите предмет у экрана', en: 'All 4 slots are taken — remove an item from the screen' },
  effectRemove: { ru: 'Нажмите, чтобы убрать', en: 'Click to remove' },
  // Кнопка выхода в шапке панели магазина — единственный выход (ручки-язычка больше нет).
  shopLeave: { ru: 'К СЛОТ-МАШИНЕ', en: 'TO THE SLOT MACHINE' },
  // Монитор справа: что делает каждый особый символ. {0}, {1} — числа из правил (их подставляет монитор).
  skullNote: { ru: 'Паттерн из черепов сжигает кон; сейчас {0}% клеток', en: 'A skull pattern burns the pot; {0}% of cells now' },
  ticketNote: { ru: '{0} на экране — билет', en: '{0} on screen — a ticket' },
  jokerNote: { ru: 'Заменяет любой символ в паттерне', en: 'Stands in for any symbol in a pattern' },
  diceNote: { ru: 'Игра Дилера: сделка', en: "Dealer's game: a deal" },
  spiderNote: { ru: 'Съедает {0}% кона', en: 'Eats {0}% of the pot' },
  cloverNote: { ru: 'Следующая прокрутка — с паттерном; клеверов больше — паттерн сильнее', en: 'Next spin hits a pattern; more clovers — a stronger pattern' },
  lockNote: { ru: 'Паттерны через его столбец не считаются', en: "Patterns through its column don't count" },
  crownNote: {
    ru: '{0} на экране — прокрутки без черепов, кубика, пауков, замков и крови: {1}',
    en: '{0} on screen — free spins, no skulls, dice, spiders, locks or blood: {1}',
  },
  bloodNote: { ru: 'Следующая прокрутка ×{0}, но черепа жгут и табло', en: 'Next spin ×{0}, but skulls burn your chips too' },
  jackpotNote: { ru: 'Джекпот: билеты +{0}, прокрутки +{1}', en: 'Jackpot: tickets +{0}, spins +{1}' },
  // ---------- Ачивки (achievements.ts): подпись окна, названия и описания. Формулировки автора — в названиях. ----------
  achievementUnlocked: { ru: 'АЧИВКА', en: 'ACHIEVEMENT' },
  achievementNews: { ru: '🏆 {0}', en: '🏆 {0}' }, // новость на стекле: только название, как просил автор
  // ТЕСТ: запись ачивок запрещена (progress.grantAchievement) — вместо молчания один раз за забег новость на стекле.
  achievementDevNotice: { ru: 'ТЕСТ: ачивки не пишутся', en: 'TEST: achievements are not saved' },
  // Панель подробностей ачивки на планшете (wallScreen.ts): статус и то, что видно у неполученной вместо описания.
  achEarned: { ru: 'ПОЛУЧЕНО', en: 'EARNED' },
  achNotEarned: { ru: 'НЕ ПОЛУЧЕНО', en: 'NOT EARNED' },
  achConditionHidden: { ru: 'Условие скрыто', en: 'Condition hidden' },
  achNoSmoke: { ru: 'Не кури', en: "Don't smoke" },
  achNoSmokeWhat: { ru: 'Впервые включил сигарету', en: 'You used a cigarette for the first time' },
  achProtectedShield: { ru: 'Защищён', en: 'Protected' },
  achProtectedShieldWhat: { ru: 'Впервые включил щит', en: 'You used a shield for the first time' },
  achCalm: { ru: 'Спокойствие', en: 'Calm' },
  achCalmWhat: { ru: 'Впервые включил чеснок', en: 'You used garlic for the first time' },
  achMuchTriple: { ru: 'Ого как много', en: 'Oh, so much' },
  achMuchTripleWhat: { ru: 'Впервые включил тройное «забрать»', en: 'You used the triple take for the first time' },
  achManyBerries: { ru: 'Много ягод', en: 'So many berries' },
  achManyBerriesWhat: { ru: 'Впервые включил вишни', en: 'You used cherries for the first time' },
  achDing: { ru: 'Дзынь', en: 'Ding' },
  achDingWhat: { ru: 'Впервые включил колокольчики', en: 'You used bells for the first time' },
  achManyDiamonds: { ru: 'Как много алмазов', en: 'So many diamonds' },
  achManyDiamondsWhat: { ru: 'Впервые включил алмазы', en: 'You used diamonds for the first time' },
  achLuckyMe: { ru: 'Мне повезёт', en: 'Feeling lucky' },
  achLuckyMeWhat: { ru: 'Впервые включил удачу', en: 'You used luck for the first time' },
  achWhatTheHell: { ru: 'Была — не была', en: 'Here goes nothing' },
  achWhatTheHellWhat: { ru: 'Впервые включил риск', en: 'You used risk for the first time' },
  achDamnLock: { ru: 'Туда этот замок!', en: 'Damn this lock!' },
  achDamnLockWhat: { ru: 'Впервые включил молоток', en: 'You used the hammer for the first time' },
  achNoSkulls: { ru: 'Вы где черепа?', en: 'Any skulls here?' },
  achNoSkullsWhat: { ru: 'Впервые включил фарт', en: 'You used the lucky spin for the first time' },
  achLuckyShuffle: { ru: 'Хоть бы повезло', en: 'Fingers crossed' },
  achLuckyShuffleWhat: { ru: 'Впервые включил перемешку', en: 'You used a shuffle for the first time' },
  achSwapJackpot: { ru: 'Это КиШ!', en: "That's a jackpot!" },
  achSwapJackpotWhat: { ru: 'Впервые включил подмену', en: 'You used a swap for the first time' },
  achMoreBerries: { ru: 'Больше ягод', en: 'More berries' },
  achMoreBerriesWhat: { ru: 'Впервые получил «вишнёвую косточку»', en: 'You got the cherry pit amulet for the first time' },
  achPseudoInfinity: { ru: 'Псевдо-бесконечность', en: 'Pseudo-infinity' },
  achPseudoInfinityWhat: { ru: 'Впервые получил амулет «колокольчик»', en: 'You got the bell amulet for the first time' },
  achSoSo: { ru: 'Толи да толи нет', en: 'Hit or miss' },
  achSoSoWhat: { ru: 'Впервые получил копилку', en: 'You got the piggy bank for the first time' },
  achInsured: { ru: 'Застрахован', en: 'Insured' },
  achInsuredWhat: { ru: 'Впервые получил страховку', en: 'You got the insurance amulet for the first time' },
  achBoostSpeed: { ru: 'Разгон', en: 'Boost' },
  achBoostSpeedWhat: { ru: 'Впервые получил разгон', en: 'You got the boost amulet for the first time' },
  achVestOn: { ru: 'На мне бронежилет', en: 'I wear a vest' },
  achVestOnWhat: { ru: 'Впервые получил бронежилет', en: 'You got the vest amulet for the first time' },
  achMoreDiamonds: { ru: 'БОЛЬШЕ АЛМАЗОВ', en: 'MORE DIAMONDS' },
  achMoreDiamondsWhat: { ru: 'Впервые получил «огранку»', en: 'You got the cut amulet for the first time' },
  achStrangeSchemes: { ru: 'Странные схемы', en: 'Strange schemes' },
  achStrangeSchemesWhat: { ru: 'Впервые получил «проценты»', en: 'You got the interest amulet for the first time' },
  achImmoral: { ru: 'Аморальный', en: 'Immoral' },
  achImmoralWhat: { ru: 'Впервые получил «коллекционера костей»', en: 'You got the bone collector for the first time' },
  achSkeletonPack: { ru: 'Пачка скелетов в кармане', en: 'A pack of skeletons in the pocket' },
  achSkeletonPackWhat: { ru: 'Впервые получил «череп в кармане»', en: 'You got the skull-in-pocket amulet for the first time' },
  achGreedyWins: { ru: 'Скупой выигрывает дважды', en: 'The greedy one wins twice' },
  achGreedyWinsWhat: { ru: 'Впервые получил «жадность»', en: 'You got the greed amulet for the first time' },
  achOccupied: { ru: 'ЗАНЯТО!', en: 'OCCUPIED!' },
  achOccupiedWhat: { ru: 'Все шесть гнёзд заняты амулетами', en: 'All six sockets are taken by amulets' },
  achFreebie: { ru: 'Халява', en: 'Freebie' },
  achFreebieWhat: { ru: 'Впервые включил свечку', en: 'You used a candle for the first time' },
  achWrongGame: { ru: 'Я играю не туда', en: 'Playing the wrong game' },
  achWrongGameWhat: { ru: 'Включён предмет «Риск» и «череп в кармане» одновременно', en: 'The Risk item is on and the skull-in-pocket amulet is in place' },
  achInfinity: { ru: 'Бесконечность', en: 'Infinity' },
  achInfinityWhat: { ru: 'Колокольчики и амулет «колокольчик» одновременно', en: 'Bells item and the bell amulet at the same time' },
  achSkeletonKing: { ru: 'Король скелетов', en: 'Skeleton King' },
  achSkeletonKingWhat: { ru: '«Коллекционер костей» и «череп в кармане» одновременно', en: 'Bones collector and skull-in-pocket at the same time' },
  achCheapAndAngry: { ru: 'Дешёво и сердито', en: 'Cheap and cheerful' },
  achCheapAndAngryWhat: { ru: '«Вишнёвая косточка» и вишни одновременно', en: 'Cherry pit amulet and cherries at the same time' },
  achWhereAreSkulls: { ru: 'А где черепа?', en: 'Where are the skulls?' },
  achWhereAreSkullsWhat: { ru: 'Чеснок и амулет, удваивающий выпадение', en: 'Garlic and an amulet that doubles a symbol' },
  achSkullsAreSoLastCentury: { ru: 'Черепа это прошлый век!', en: 'Skulls are so last century!' },
  achSkullsAreSoLastCenturyWhat: { ru: 'Чеснок, алмазы и «огранка» одновременно', en: 'Garlic, diamonds and the cut amulet at the same time' },
  achBank: { ru: 'Банк', en: 'Bank' },
  achBankWhat: { ru: '«Страховка» и «проценты» одновременно', en: 'Insurance and interest at the same time' },
  achSmoker: { ru: 'Курильщик', en: 'Smoker' },
  achSmokerWhat: { ru: 'Три сигареты за один раунд', en: 'Three cigarettes in one round' },
  achLuckyOne: { ru: 'Везунчик', en: 'Lucky one' },
  achLuckyOneWhat: { ru: 'Включён предмет «Риск», «череп в кармане» и тройное «забрать» в выигрышном раунде', en: 'The Risk item is on, skull-in-pocket is in place and a triple take lands in a winning round' },
  achNope: { ru: 'Неа', en: 'Nope' },
  achNopeWhat: { ru: 'Попробуй включить «Риск» вместе с «Фартом» — игра ответит «неа»', en: 'Try to turn Risk on together with Lucky spin - the game will say nope' },
  achFiftyFifty: { ru: '50 на 50', en: '50/50' },
  achFiftyFiftyWhat: { ru: 'Паттерн выиграл, когда доля черепов была 50% или выше', en: 'A pattern won when the skull share was 50% or higher' },
  achMyGold: { ru: 'Моё золото', en: 'My gold' },
  achMyGoldWhat: { ru: 'Все слоты полки забиты одним предметом', en: 'Every shelf slot holds the same item' },
  achDuplicate: { ru: 'Дубликат', en: 'Duplicate' },
  achDuplicateWhat: { ru: 'Две копии одного амулета', en: 'Two copies of the same amulet' },
  achTheEnd: { ru: 'Конец?', en: 'The end?' },
  achTheEndWhat: { ru: 'Набрано 1 000 000 фишек', en: '1 000 000 chips earned' },
  achNotTheEnd: { ru: 'Это не конец...', en: 'This is not the end...' },
  achNotTheEndWhat: { ru: 'Набрано 10 000 000 фишек', en: '10 000 000 chips earned' },
  achYourTicket: { ru: 'Ваш билетик!', en: 'Your ticket!' },
  achYourTicketWhat: { ru: '20 билетов на табло', en: '20 tickets on the board' },
  achIAmSpeed: { ru: 'Я скорость', en: 'I am speed' },
  achIAmSpeedWhat: { ru: 'Множитель серии ×50', en: 'Streak multiplier ×50' },
  achBloodSpill: { ru: 'Я пролью много крови', en: 'I will spill much blood' },
  achBloodSpillWhat: { ru: '«Жадность», и на старте раунда всего две прокрутки', en: 'Greed amulet, only two spins at the start of a round' },
  // ---------- Обучение текстами (шаг «обучение») ----------
  // Новый сценарий интро (шаг 46б): 10 битов Диллера, строки короткие — по 2–4 слова, как автор и просил.
  tutWhatLooking: { ru: 'Что смотришь?', en: 'What are you looking at?' },
  tutFirstGoal: { ru: 'Копи миллион, выплачивая долги', en: 'Pay your debts and save a million' },
  tutPullLever: { ru: 'Дёрни рычаг или нажми пробел', en: 'Pull the lever or press Space' },
  tutTapLever: { ru: 'Коснись красного рычага', en: 'Tap the red lever' },
  tutTryAgain: { ru: 'Попробуй ещё раз', en: 'Try again' },
  tutTakePot: { ru: 'Забери кон', en: 'Take the pot' },
  tutSpinFurther: { ru: 'Крути дальше', en: 'Spin further' },
  // Долг: слово ДОЛГ идёт вторым рядом и красное (tone red в tutorial.ts). Числа в строке нет — автор его не просил.
  tutDebtPrefix: { ru: 'Это твой текущий', en: 'This is your current' },
  tutDebtWord: { ru: 'ДОЛГ', en: 'DEBT' },
  tutMustReturn: { ru: 'Ты обязан его', en: 'You have to' },
  tutReturnWord: { ru: 'ВЕРНУТЬ', en: 'RETURN' },
  // Перенос здесь авторский: «КОН» — отдельным рядом и красным, остальная строка обычная.
  tutSkullsBurnPrefix: { ru: 'Черепа сожгут весь', en: 'Skulls burn the whole' },
  tutPotWord: { ru: 'КОН', en: 'POT' },
  tutThisIsMonitor: { ru: 'Это монитор', en: 'This is the monitor' },
  tutUselessThing: { ru: 'Бесполезная вещь', en: 'A useless thing' },
  tutWhatQ: { ru: 'Что?', en: 'What?' },
  tutGoalQ: { ru: 'Цель?', en: 'The goal?' },
  tutForgetIt: { ru: 'Забей.', en: 'Forget it.' },
  tutNeverReach: { ru: 'Ты никогда не дойдёшь', en: 'You will never get there' },
  // Места под предметы: ПРЕДМЕТОВ — оранжевым, ДОЛГ — красным (tone в tutorial.ts).
  tutBoxesFor: { ru: 'Ящики для', en: 'Boxes for' },
  tutItemsWord: { ru: 'ПРЕДМЕТОВ', en: 'ITEMS' },
  tutIfYouSurvive: { ru: 'Если ты выживешь\nТо сможешь купить их', en: 'If you survive\nYou can buy them' },
  tutWhereQ: { ru: 'Где?', en: 'Where?' },
  tutInShop: { ru: 'В магазине', en: 'In the shop' },
  tutIfOfCourse: { ru: 'Если конечно', en: 'If, of course,' },
  tutSurviveDebt: { ru: 'Переживёшь', en: 'You survive' },
  // Дорожка денег — один раз после первой оплаты долга (MONEY_LINES в tutorial.ts).
  tutPaidDebt: { ru: 'Ты отдал долг\nМолодец...', en: 'You paid the debt\nWell done...' },
  tutLookUp: { ru: 'Посмотри наверх', en: 'Look up at the screen' },
  tutNoticedFunds: { ru: 'Ты точно заметил', en: 'You surely noticed' },
  tutChipsWord: { ru: 'ФИШКИ', en: 'CHIPS' },
  tutTicketsWord: { ru: 'БИЛЕТЫ', en: 'TICKETS' },
  tutYourFunds: { ru: 'Это твои средства на', en: 'These are your means to' },
  tutSurviveWord: { ru: 'ВЫЖИВАНИЕ', en: 'SURVIVE' },
  tutChipsSimple: { ru: 'Основная валюта', en: 'The main currency' },
  tutTicketsRare: { ru: 'Редкие', en: 'Are rare' },
  tutSpendWisely: { ru: 'Трать их с умом', en: 'Spend them wisely' },
  // Старый сценарий интро (13 битов): в игре больше не звучит, ключи оставлены — старые сборки и тесты их знают.
  tutPull: { ru: 'Привет, нажми на рычаг', en: 'Hi, pull the lever' },
  tutAgain: { ru: 'Попробуй ещё раз', en: 'Try again' },
  tutTake: { ru: 'Забери кон из автомата', en: 'Take the pot from the machine' },
  tutLever: { ru: 'Жми рычаг', en: 'Pull the lever' },
  tutDebt: { ru: 'Это твой долг', en: 'This is your debt' },
  tutPayByRound: { ru: 'Отдай его до конца раунда', en: 'Pay it by the end of the round' },
  tutSkullsBurn: { ru: 'Черепа сжигают кон и множитель', en: 'Skulls burn the pot and the multiplier' },
  tutTv: { ru: 'Телевизор', en: 'The TV' },
  tutTvInfo: { ru: 'Тут много информации', en: 'There is a lot of information here' },
  tutGoalNotMillion: { ru: 'Твоя цель не 1.000.000', en: 'Your goal is not 1,000,000' },
  tutGoal: { ru: 'Твоя цель', en: 'Your goal' },
  tutSurvive: { ru: 'ВЫЖИТЬ', en: 'SURVIVE' },
  tutItemPlaces: { ru: 'Это места под предметы', en: 'These are the item slots' },
  tutBuyInShop: { ru: 'Покупай в магазине', en: 'Buy them in the shop' },
  tutUseWisely: { ru: 'Используй обдуманно', en: 'Use them wisely' },
  // {1} — форма слова «гнездо» по числу (socketWord): «2 гнезда», «5 гнёзд». В EN множественное число простое, форма не нужна.
  tutSlots: { ru: 'Видишь сверху {0} {1} под амулеты?', en: 'See the {0} sockets at the top?' },
  tutAmulets: { ru: 'Это амулеты', en: 'Those are amulets' },
  tutBestHere: { ru: 'Лучшее что есть тут', en: 'The best thing here' },
  tutBuyTickets: { ru: 'Покупай за билеты', en: 'Buy them with tickets' },
  tutAmuletsUntilDeath: { ru: 'Они работают, пока ты не умрёшь', en: 'They last until you die' },
  // Новые дорожки магазина и ранней оплаты (по одной реплике за обучение): shopEmpty, firstItem, firstAmulet, earlyPay.
  tutShopEmptyQ: { ru: 'Ты уверен что\nТебе ничего не нужно?', en: 'Are you sure\nYou need nothing?' },
  tutShopEmptyOk: { ru: 'Как знаешь', en: 'As you wish' },
  // {0} — имя купленного предмета на текущем языке.
  tutBoughtItemQ: { ru: 'Купил {0}?', en: 'Bought {0}?' },
  tutDontHope: { ru: 'Не надейся на это', en: "Don't count on it" },
  tutUseWhenNeeded: { ru: 'Используй его когда требуется', en: 'Use it when it is needed' },
  tutNotCheap: { ru: 'Они не дешевые', en: 'They are not cheap' },
  tutSeeAboveQ: { ru: 'Видишь сверху?', en: 'See the top?' },
  tutYouBoughtAmulet: { ru: 'Ты купил амулет', en: 'You bought an amulet' },
  tutAmuletWithYou: { ru: 'Он будет с тобой', en: 'It stays with you' },
  tutUntilYour: { ru: 'До твоей', en: 'Until your' },
  tutDeathWord: { ru: 'СМЕРТИ', en: 'DEATH' },
  // Ранняя оплата: числа подставляются из констант правил (EARLY_PAY_MIN_SPINS, EARLY_PAY_TICKETS, TICKETS_PER_DEBT).
  tutEarlyForgot: { ru: 'Забыл сказать', en: 'Forgot to say' },
  tutEarlyCanPay: { ru: 'Ты можешь отдать долг\nРАНЬШЕ', en: 'You can pay the debt\nEARLIER' },
  tutEarlyIfLeft: { ru: 'Если у тебя осталось', en: 'If you have left' },
  tutEarlyCount: { ru: '{0}', en: '{0}' },
  tutEarlySpinsWord: { ru: 'ПРОКРУТКИ', en: 'SPINS' },
  tutEarlyPayAndGet: { ru: 'Отдай долг и получи', en: 'Pay the debt and get' },
  tutEarlyTicketsWord: { ru: 'БИЛЕТА', en: 'TICKETS' },
  // {0} — сколько билетов даёт долг без ранней оплаты (TICKETS_PER_DEBT): «2 билета, а не 1».
  tutEarlyNotOne: { ru: 'а не {0}', en: 'and not {0}' },
  // Смерть: первое объяснение раунда спасения — полная заставка «ПОСЛЕДНИЙ ШАНС».
  tutDeathEndQ: { ru: 'Ты думал конец?', en: 'You thought it was over?' },
  tutDeathNo: { ru: 'Нет...', en: 'No...' },
  tutDeathYouHave: { ru: 'У тебя есть', en: 'You have' },
  tutDeathLastChance: { ru: 'ПОСЛЕДНИЙ ШАНС', en: 'ONE LAST CHANCE' },
  tutDeathTryPattern: { ru: 'Попытайся собрать паттерн', en: 'Try to land a pattern' },
  tutDeathCanFreeze: { ru: 'Ты можешь заморозить', en: 'You can freeze' },
  tutDeathColumn: { ru: 'СТОЛБЕЦ', en: 'A COLUMN' },
  tutDeathEverySpin: { ru: 'Каждую крутку', en: 'Every spin' },
  tutDeathWontHelp: { ru: 'Но это вряд ли тебе поможет', en: 'But it probably will not help' },
  tutDeathSeeAfter: { ru: 'Встретимся после смерти', en: 'See you after death' },
  // Победа в спасении: Диллер недоволен.
  tutWinSurvivedQ: { ru: 'Ты выжил?', en: 'You survived?' },
  tutWinPraise: { ru: 'Похвально', en: 'Praiseworthy' },
  tutWinDontForget: { ru: 'Не забывай', en: "Don't forget" },
  tutWinNextDeath: { ru: 'В следующий раз\nТы сразу умрешь', en: 'Next time\nYou die at once' },
  // Первая смерть: выбор улучшения.
  tutDeathIsItAll: { ru: 'Думаешь это всё?', en: 'Think this is it?' },
  tutDeathBeginning: { ru: 'Это только начало', en: 'This is only the beginning' },
  tutDeathPickUpgrade: { ru: 'Выбери улучшение на следующий забег', en: 'Pick an upgrade for the next run' },
  tutDeathMaybe: { ru: 'Возможно\nКогда-нибудь', en: 'Maybe\nSomeday' },
  tutDeathMillion: { ru: 'Ты реально сможешь\nДойти до миллиона', en: 'You can really\nReach a million' },
  tutDeathLuck: { ru: 'Удачи', en: 'Good luck' },
  // Действия между прокрутками: первое появление полки действий.
  tutActionsOh: { ru: 'Ах да', en: 'Oh, right' },
  tutActionsForgot: { ru: 'Забыл сказать', en: 'Forgot to say' },
  tutActionsLeftOfYou: { ru: 'Слева от тебя есть', en: 'To your left there is' },
  tutActionsPanel: { ru: 'ПАНЕЛЬ ДЕЙСТВИЙ', en: 'ACTION PANEL' },
  tutActionsUseful: { ru: 'Полезная штука', en: 'A useful thing' },
  tutActionsYouCanUse: { ru: 'Ты можешь использовать', en: 'You can use' },
  tutActionsEach: { ru: 'КАЖДОЕ', en: 'EACH' },
  // «КАЖДОЕ действие» — одной строкой с КАЖДОЕ (оно зелёное): слово-хвост, а не перенос строки (DONTLIKE, 25.11).
  tutActionWord: { ru: 'действие', en: 'action' },
  tutActionsOncePerRound: { ru: 'Всего 1 раз за раунд', en: 'Only once per round' },
  tutActionsThinkWhen: { ru: 'Думай когда\nИспользовать', en: 'Think when\nTo use it' },
} satisfies Record<string, Words>;

export type TextKey = keyof typeof TEXTS;

/** Язык при запуске: выбранный раньше, иначе русский — игра изначально русская (DONTLIKE п.1). */
function startLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {
    // localStorage запрещён — русский по умолчанию
  }
  return 'ru';
}

let current: Lang = startLang();

/** Какой язык сейчас. */
export function lang(): Lang {
  return current;
}

/** Переключить язык (русский ↔ английский) и запомнить выбор. */
export function toggleLang(): void {
  current = current === 'ru' ? 'en' : 'ru';
  try {
    localStorage.setItem(LANG_KEY, current);
  } catch {
    // не запомнили — в следующий раз язык снова по браузеру
  }
}

/**
 * Игрок уже выбирал язык сам (в localStorage есть сохранённый выбор) - он сильнее площадки.
 */
export function hasLangChoice(): boolean {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'ru' || saved === 'en';
  } catch {
    return false; // хранилище запрещено - выбора нет
  }
}

/**
 * Язык площадки (ВК Игры: vk_language) при запуске. Ставится, только если игрок
 * не выбирал язык сам, и не записывается: ручной выбор остаётся сильнее и на следующий запуск.
 */
export function applyPlatformLang(next: Lang): void {
  if (hasLangChoice()) return;
  current = next;
}

/**
 * Надпись на текущем языке: ключ из TEXTS или своя пара { ru, en } (название предмета, амулета).
 * values — числа для {0}, {1}… в надписи: так числа на экране всегда те же, что в правилах.
 */
export function t(text: TextKey | Words, ...values: (string | number)[]): string {
  const words = typeof text === 'string' ? TEXTS[text] : text;
  return values.reduce<string>((line, value, index) => line.replace(`{${index}}`, String(value)), words[current]);
}

/**
 * Форма слова «гнездо» по числу для счётных строк (tutSlots): 1 гнездо, 2 гнезда, 5 гнёзд.
 * 11–14 — всегда «гнёзд»: одиннадцать гнёзд, хотя последняя цифра и единица.
 */
export function socketWord(count: number): string {
  const tens = count % 100;
  const ones = count % 10;
  if (ones === 1 && tens !== 11) return 'гнездо';
  if (ones >= 2 && ones <= 4 && (tens < 12 || tens > 14)) return 'гнезда';
  return 'гнёзд';
}

/**
 * Число фишек с разделителями между тысячами: 1234567 → «1 234 567». Так цель «1 000 000» читается как на табло,
 * а не «1000000». Округляем: дробных фишек в игре нет. separator — чем разделять («.» — на записке цели).
 */
export function formatChips(value: number, separator = ' '): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}
