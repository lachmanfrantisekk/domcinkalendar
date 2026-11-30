'use strict';

const STORAGE_KEY = 'domii-advent-2026-v2';
const PREVIEW_MODE = new URLSearchParams(location.search).get('preview') === '1';
const MAX_DAY = 24;

const DAYS = [
  { day: 1, title: 'A little Christmas surprise', subtitle: 'A warm welcome to December', type: 'welcome', icon: '🎄', letter: `Ahoj Domii 💕\n\nChtěl jsem ti letos připravit něco trochu jiného. Něco malého, co ti každý prosincový den udělá radost.\n\nČeká tě 24 překvapení, pár milých slov a snad i několik úsměvů. Některé dárky si můžeš nechat na později, protože na všechno máme dost času.\n\nTak si užij náš malý vánoční svět. ❤️` },
  { day: 2, title: 'Your little affection', subtitle: 'Choose a little something from me', type: 'choice', weekend: false, choices: [ ['🤗','Hug','Jedno pořádné, dlouhé objetí.'], ['💋','Kiss','Jeden extra sladký polibek.'], ['🧸','Cuddle','Mazlení bez časového limitu.'] ] },
  { day: 3, title: 'Just because', subtitle: 'A little note for you', type: 'letter', icon: '💌', letter: `Domii,\n\nJen jsem ti chtěl připomenout, že jsem opravdu rád, že tě mám. Líbí se mi, jak spolu dokážeme strávit čas, i když zrovna neděláme nic extra.\n\nNěkdy jsou totiž právě ty obyčejné chvíle ty nejhezčí. A těším se na všechny další, které nás čekají. 💕` },
  { day: 4, title: 'Pick your affection', subtitle: 'Three tiny ways to say I like you', type: 'choice', choices: [ ['😘','Forehead Kiss','Jemný polibek na čelo.'], ['🫂','Long Hug','Objetí, ze kterého se jen tak nepouští.'], ['💗','Cuddle','Chvilka jen pro nás dva.'] ] },
  { day: 5, title: 'A little weekend hug', subtitle: 'Your Saturday surprise', type: 'choice', weekend: true, choices: [ ['🤗','Big Hug','Jedno pořádně dlouhé objetí.'], ['💋','A Kiss','Polibek jen tak, protože můžu.'], ['🧸','Cuddle Time','Mazlení a žádný spěch.'] ] },
  { day: 6, title: 'A little hug from me', subtitle: 'A Sunday note', type: 'letter', weekend: true, icon: '🧸', letter: `Ahoj Domii 💕\n\nPosílám ti malé virtuální objetí. Až se zase uvidíme, vyměníme ho za opravdové.\n\nDoufám, že máš hezkou neděli, můžeš si trochu odpočinout a že tě dnes potká něco, co ti udělá radost. Myslím na tebe. ❤️` },
  { day: 7, title: 'A Monday pick-me-up', subtitle: 'A little start-of-week gift', type: 'choice', choices: [ ['💋','Three Kisses','Tři malé polibky, jeden za každou starost.'], ['🤗','Double Hug','Dvojité objetí pro lepší pondělí.'], ['🧸','Cuddle Break','Přestávka na mazlení.'] ] },
  { day: 8, title: 'A little reminder', subtitle: 'Something I wanted you to know', type: 'letter', icon: '🌷', letter: `Domii,\n\nMám rád tvoji společnost a to, jak se vedle tebe cítím. Je příjemné mít někoho, s kým se můžu smát, povídat si a těšit se na další společné chvíle.\n\nJsem rád, že se poznáváme, a těším se, co všechno nás ještě čeká. 💕` },
  { day: 9, title: 'A little dose of affection', subtitle: 'Choose your little surprise', type: 'choice', choices: [ ['🤗','Hug','Jedno dlouhé objetí jen pro tebe.'], ['💋','Kiss','Sladký polibek, kdykoliv budeš chtít.'], ['🧸','Cuddle','Mazlení bez spěchu a bez limitu.'] ] },
  { day: 10, title: 'Official announcement', subtitle: 'A very important Christmas statement', type: 'letter', icon: '📜', letter: `OFICIÁLNÍ OZNÁMENÍ 💌\n\nPo důkladném průzkumu bylo potvrzeno, že Domii je:\n\n• moc krásná,\n• občas trochu roztomilý blázínek,\n• skvělá společnost,\n• a někdo, komu chci dělat radost.\n\nZávěrem se potvrzuje, že bych si ji vybral znovu.\n\nPodepsán: její osobní fanoušek. ❤️` },
  { day: 11, title: 'Kiss delivery', subtitle: 'Select your delivery', type: 'choice', choices: [ ['💋','Classic Kiss','Jeden pořádný polibek.'], ['😘','Forehead Kiss','Polibek na čelo, jen tak.'], ['😉','Surprise Kiss','Překvapivý polibek podle mého výběru.'] ] },
  { day: 12, title: 'Weekend affection', subtitle: 'A little Saturday treat', type: 'choice', weekend: true, choices: [ ['🫂','Long Hug','Dlouhé objetí na přivítanou.'], ['💗','Cuddle','Chvilka, kdy nemusíme nic řešit.'], ['💋','Extra Kiss','Jeden navíc. Protože proč ne.'] ] },
  { day: 13, title: 'Thinking of you', subtitle: 'A little Sunday love letter', type: 'letter', weekend: true, icon: '💌', letter: `Ahoj Domii,\n\nI když se zrovna nevidíme, neznamená to, že na tebe nemyslím. Někdy mi stačí vzpomenout si na něco, co jsme spolu zažili, a hned se usměju.\n\nDoufám, že máš krásný den. Posílám pusu a těším se, až se zase uvidíme. 💕` },
  { day: 14, title: 'A Monday cuddle break', subtitle: 'A little something for today', type: 'choice', choices: [ ['🧸','Unlimited Cuddles','Mazlení, které nikam nespěchá.'], ['😘','Sweet Kisses','Pár sladkých polibků.'], ['🤗','Bear Hug','Medvědí objetí pro lepší den.'] ] },
  { day: 15, title: 'My favorite smile', subtitle: 'A little thing I love', type: 'letter', icon: '🌟', letter: `Domii,\n\nMám rád tvůj úsměv. A ještě radši mám, když vím, že jsem k němu mohl aspoň trochu přispět.\n\nDoufám, že budeš mít dnes spoustu důvodů se usmívat. A kdyby náhodou ne, schovávám si pro tebe jedno objetí. 💕` },
  { day: 16, title: 'Choose your reward', subtitle: 'You deserve a little extra', type: 'choice', choices: [ ['🤗','Double Hug','Dvě objetí místo jednoho.'], ['💋','Three Kisses','Tři polibky, žádné reklamace.'], ['🧸','Cuddle Plus','Mazlení v prémiové verzi.'] ] },
  { day: 17, title: 'Just a little note', subtitle: 'A few words before the weekend', type: 'letter', icon: '✉️', letter: `Moje milá Domii,\n\nChtěl jsem ti jen říct, že je mi s tebou hezky. Líbí se mi, že se pořád poznáváme a že spolu můžeme zažívat nové věci.\n\nDoufám, že si dnešek užiješ. A až se zase uvidíme, mám pro tebe jedno objetí připravené. ❤️` },
  { day: 18, title: 'Christmas Baking', subtitle: 'Let’s make something sweet', type: 'baking', icon: '🍪', choices: [ ['🍪','Gingerbread Cookies','Voňavé perníčky a vánoční nálada.'], ['🍫','Chocolate Cookies','Čokoládové sušenky, které zmizí rychlostí světla.'], ['🎄','Christmas Surprise','Vybereme něco dobrého společně.'] ], letter: `Domii, dneska nás čeká něco sladkého! 🍪\n\nRád bych si s tebou užil trochu vánočního pečení. Trocha mouky, něco dobrého v troubě a hlavně příjemný čas spolu.\n\nVyber, na co máš chuť. Přesný čas si domluvíme tak, aby se nám to oběma hodilo. ❤️` },
  { day: 19, title: 'Weekend cuddles', subtitle: 'A Saturday-size dose of affection', type: 'choice', weekend: true, choices: [ ['🧸','Cuddle Time','Mazlení, dokud se nám bude chtít.'], ['💋','A Little Kiss','Polibek jen tak.'], ['🤗','Warm Hug','Objetí, které zahřeje.'] ] },
  { day: 20, title: 'A little Christmas love', subtitle: 'A Sunday note for you', type: 'letter', weekend: true, icon: '🕯️', letter: `Domii 💕\n\nVánoce se pomalu blíží a já doufám, že si tenhle čas užíváš. Přeju ti pohodovou neděli, něco dobrého na zub a chvilku klidu.\n\nA posílám ti pusu na dálku. Tu opravdovou si necháme na příště. ❤️` },
  { day: 21, title: 'A little Monday love', subtitle: 'Choose what you need today', type: 'choice', choices: [ ['🤗','Big Hug','Pořádné objetí na lepší pondělí.'], ['💋','Sweet Kiss','Pusa, která ti zlepší den.'], ['🧸','Cuddle Time','Chvilka mazlení bez spěchu.'] ] },
  { day: 22, title: 'Something I appreciate', subtitle: 'A little love letter', type: 'letter', icon: '💐', letter: `Domii,\n\nVážím si toho, jaká jsi, i všech těch malých věcí, které možná bereš jako samozřejmost. Mám radost, že spolu trávíme čas a že se můžeme postupně poznávat víc a víc.\n\nDěkuju za všechny hezké chvíle. A těším se na další. 💕` },
  { day: 23, title: 'One more sleep', subtitle: 'A note before Christmas Eve', type: 'letter', icon: '⭐', letter: `Ahoj Domii 💕\n\nZítra už je Štědrý den! Chtěl jsem ti před Vánoci ještě jednou říct, že jsem rád, že tě mám ve svém životě.\n\nPřeju ti krásný, klidný večer plný pohody. Užij si zítřek, dobré jídlo, světýlka a všechny malé vánoční radosti.\n\nPosílám velkou pusu. ❤️` },
  { day: 24, title: 'Merry Christmas, Domii', subtitle: 'The sweetest little Christmas ending', type: 'final', icon: '🎁', letter: `Moje milá Domii 💕\n\nA jsme na konci našeho malého adventního dobrodružství. Doufám, že ti těchto 24 dní alespoň občas vykouzlilo úsměv na tváři. Přesně to jsem chtěl.\n\nChtěl jsem ti vytvořit něco malého, co ti každý den připomene, že na tebe myslím a že mi na tobě záleží.\n\nJsem rád, že se naše cesty potkaly. Těším se na všechny další chvíle, které nás čekají – na společný smích, obyčejné dny i nové vzpomínky.\n\nVeselé Vánoce, Domii. Mám tě moc rád. ❤️` }

];

// Krátký a srozumitelný popis přímo pod každým domečkem.
// Díky tomu Domii před otevřením pozná, jaký typ překvapení ji čeká.
const TILE_INFO = {
  1:  { kind: 'DOPIS', title: 'Úvodní přivítání', detail: 'První vánoční vzkaz od tebe.' },
  2:  { kind: 'VÝBĚR', title: 'Hug · Kiss · Cuddle', detail: 'Vybereš si jednu ze tří něžností.' },
  3:  { kind: 'DOPIS', title: 'Malý vzkaz', detail: 'Proč jsou obyčejné chvíle krásné.' },
  4:  { kind: 'VÝBĚR', title: 'Pusa · objetí · mazlení', detail: 'Tři malé způsoby, jak tě potěšit.' },
  5:  { kind: 'VÍKEND', title: 'Víkendové objetí', detail: 'Hug, Kiss nebo Cuddle. Lze odložit.' },
  6:  { kind: 'DOPIS', title: 'Pusa na dálku', detail: 'Nedělní vzkaz, i když se nevidíte.' },
  7:  { kind: 'VÝBĚR', title: 'Pondělní dávka lásky', detail: 'Tři polibky, dvojité objetí nebo mazlení.' },
  8:  { kind: 'DOPIS', title: 'Co na tobě mám rád', detail: 'Pár osobních slov jen pro tebe.' },
  9:  { kind: 'VÝBĚR', title: 'Hug · Kiss · Cuddle', detail: 'Malá dávka něhy podle tvé chuti.' },
  10: { kind: 'VTIPNÝ DOPIS', title: 'Oficiální oznámení', detail: 'Vážné potvrzení jedné důležité věci.' },
  11: { kind: 'VÝBĚR', title: 'Polibková zásilka', detail: 'Classic Kiss, Forehead Kiss nebo Surprise Kiss.' },
  12: { kind: 'VÍKEND', title: 'Víkendové mazlení', detail: 'Long Hug, Cuddle nebo Extra Kiss.' },
  13: { kind: 'DOPIS', title: 'Myslím na tebe', detail: 'Malé připomenutí, i když jste každý jinde.' },
  14: { kind: 'VÝBĚR', title: 'Pondělní objetí', detail: 'Unlimited Cuddles, Sweet Kisses nebo Bear Hug.' },
  15: { kind: 'DOPIS', title: 'Tvůj úsměv', detail: 'Vzkaz o jedné z tvých krásných maličkostí.' },
  16: { kind: 'VÝBĚR', title: 'Dvojité objetí', detail: 'Double Hug, Three Kisses nebo Cuddle Plus.' },
  17: { kind: 'DOPIS', title: 'Pár slov před víkendem', detail: 'Krátký dopis jen tak pro radost.' },
  18: { kind: 'PEČENÍ', title: 'Christmas Baking', detail: 'Vybereš, co spolu upečete.' },
  19: { kind: 'VÍKEND', title: 'Víkendová pusa', detail: 'Cuddle, Kiss nebo Warm Hug.' },
  20: { kind: 'DOPIS', title: 'Vánoční vzkaz', detail: 'Trocha vánoční pohody a pusa na dálku.' },
  21: { kind: 'VÝBĚR', title: 'Hug · Kiss · Cuddle', detail: 'Tři možnosti pro hezčí pondělí.' },
  22: { kind: 'DOPIS', title: 'Maličkosti, kterých si vážím', detail: 'Vzkaz o tom, čeho si na tobě vážím.' },
  23: { kind: 'DOPIS', title: 'One more sleep', detail: 'Poslední dopis před Štědrým dnem.' },
  24: { kind: 'FINÁLE', title: 'Merry Christmas, Domii', detail: 'Závěrečný vánoční dopis jen pro tebe.' }
};

let state = loadState();
let activeDay = null;
let activeDeferredId = null;
let pendingPostpone = null;
let toastTimer = null;
let deferredInstallPrompt = null;

function loadState() {
  const fallback = { openedDays: [], selections: {}, deferred: [], bakingChoice: {} };
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      openedDays: Array.isArray(parsed.openedDays) ? parsed.openedDays : [],
      selections: parsed.selections && typeof parsed.selections === 'object' ? parsed.selections : {},
      deferred: Array.isArray(parsed.deferred) ? parsed.deferred : [],
      bakingChoice: parsed.bakingChoice && typeof parsed.bakingChoice === 'object' ? parsed.bakingChoice : {}
    };
  } catch (error) {
    console.warn('Local storage could not be read. Starting with an empty calendar.', error);
    return fallback;
  }
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { showToast('Ukládání v tomto prohlížeči není dostupné.'); console.error(error); }
}
function pragueDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const get = type => parts.find(part => part.type === type)?.value || '00';
  return { year: Number(get('year')), month: Number(get('month')), day: Number(get('day')) };
}
function dateKey(parts) { return `${parts.year}-${String(parts.month).padStart(2,'0')}-${String(parts.day).padStart(2,'0')}`; }
function todayKey() { return dateKey(pragueDateParts()); }
function todayDayNumber() {
  const p = pragueDateParts();
  return p.year === 2026 && p.month === 12 ? p.day : (p.year > 2026 || (p.year === 2026 && p.month > 12) ? 25 : 0);
}
function dateForDay(day) { return `2026-12-${String(day).padStart(2,'0')}`; }
function isUnlocked(day) { return PREVIEW_MODE || day <= todayDayNumber(); }
function isBeforeOrSameToday(key) { return PREVIEW_MODE || key <= todayKey(); }
function niceDate(key) {
  const [y,m,d] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'long', timeZone: 'Europe/Prague' }).format(new Date(y,m-1,d,12));
}
function nextMondayKey(dayHint = null) {
  let base = todayKey();
  if (dayHint) {
    const sourceDay = dateForDay(dayHint);
    if (sourceDay > base) base = sourceDay;
  }
  const [year, month, day] = base.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  const daysUntil = ((8 - date.getUTCDay()) % 7) || 7;
  date.setUTCDate(date.getUTCDate() + daysUntil);
  return dateKey({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });
}
function addDaysToKey(key, amount) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + amount, 12));
  return dateKey({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });
}
function addSnow() {
  const layer = document.getElementById('snow');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 35; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = Math.random() > .45 ? '•' : '✧';
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${10 + Math.random() * 17}s`;
    flake.style.animationDelay = `${Math.random() * -25}s`;
    flake.style.fontSize = `${5 + Math.random() * 8}px`;
    flake.style.opacity = `${.25 + Math.random() * .55}`;
    layer.appendChild(flake);
  }
}
function render() {
  renderCalendar();
  renderMailbox();
  renderDateLabel();
}
function renderDateLabel() {
  const p = pragueDateParts();
  const label = document.getElementById('todayLabel');
  if (p.year === 2026 && p.month === 12) {
    label.textContent = `Dnes je ${niceDate(todayKey())} · ${Math.min(p.day,24)}. den adventního kouzla`;
  } else if (p.year < 2026 || (p.year === 2026 && p.month < 12)) {
    label.textContent = 'Připraveno na kouzelný prosinec';
  } else {
    label.textContent = 'Všech 24 překvapení už na tebe čeká';
  }
  if (PREVIEW_MODE) label.textContent = 'Náhledový režim · všechna okénka jsou odemčená';
}
function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';
  const openedCount = state.openedDays.length;
  document.getElementById('progressCount').textContent = `${openedCount} / 24`;
  DAYS.forEach(entry => {
    const unlocked = isUnlocked(entry.day);
    const deferred = state.deferred.some(item => item.day === entry.day && !item.completed);
    const opened = state.openedDays.includes(entry.day);
    const today = todayDayNumber() === entry.day && !PREVIEW_MODE;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `day-tile ${unlocked ? (opened ? 'opened' : 'available') : 'locked'} ${today ? 'current' : ''} ${entry.day === 1 || entry.day === 18 || entry.day === 24 ? 'special' : ''} ${deferred ? 'deferred' : ''}`;
    button.disabled = !unlocked;
    const tileInfo = TILE_INFO[entry.day];
    button.setAttribute('aria-label', unlocked
      ? `Otevřít ${entry.day}. prosince: ${tileInfo.title}. ${tileInfo.detail}`
      : `${entry.day}. prosince – ${tileInfo.title}. Zatím zamčeno.`);
    button.innerHTML = `
      <span class="house">
        <span class="house-roof"></span>
        <span class="house-body"><span class="house-window left"></span><span class="house-window right"></span><span class="house-door"></span></span>
        <span class="house-number">${String(entry.day).padStart(2,'0')}</span>
        ${!unlocked ? '<span class="tile-lock">✦</span>' : ''}
      </span>
      <span class="day-label">${unlocked ? (opened ? 'Otevřeno' : 'Otevřít') : 'Brzy'}</span>
      <span class="tile-copy">
        <span class="tile-kind">${escapeHTML(tileInfo.kind)}</span>
        <strong class="tile-title">${escapeHTML(tileInfo.title)}</strong>
        <span class="tile-description">${escapeHTML(tileInfo.detail)}</span>
      </span>`;
    if (unlocked) button.addEventListener('click', () => openDay(entry.day));
    grid.appendChild(button);
  });
}
function getReadyDeferred() {
  return state.deferred.filter(item => !item.completed && (PREVIEW_MODE || item.dueDate <= todayKey()));
}
function renderMailbox() {
  const items = getReadyDeferred();
  const section = document.getElementById('mailboxSection');
  section.hidden = items.length === 0;
  document.getElementById('mailCount').textContent = String(items.length);
  const list = document.getElementById('mailboxList');
  list.innerHTML = '';
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'mail-card';
    const copy = document.createElement('div');
    copy.className = 'mail-card-copy';
    const title = document.createElement('strong');
    title.textContent = item.title || `Překvapení z ${item.day}. prosince`;
    const detail = document.createElement('span');
    detail.textContent = `Přesunuto na ${niceDate(item.dueDate)}`;
    copy.append(title, detail);
    const open = document.createElement('button');
    open.type = 'button'; open.className = 'mail-open'; open.textContent = '→'; open.setAttribute('aria-label', 'Otevřít překvapení');
    open.addEventListener('click', () => openDeferred(item.id));
    card.append(copy, open); list.appendChild(card);
  });
}
function getDay(day) { return DAYS.find(item => item.day === day); }
function showModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.classList.add('modal-open');
  const close = modal.querySelector('.modal-close'); if (close) close.focus();
}
function hideModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove('open'); modal.setAttribute('aria-hidden','true');
  if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
}
function openDay(day) {
  if (!isUnlocked(day)) { showToast('Tohle okénko si na tebe ještě chvilku počká. 💕'); return; }
  activeDay = day; activeDeferredId = null;
  if (!state.openedDays.includes(day)) state.openedDays.push(day);
  saveState(); renderCalendar();
  renderDayModal(getDay(day));
  showModal('dayModal');
}
function renderDayModal(entry) {
  const content = document.getElementById('modalContent');
  const alreadyDeferred = state.deferred.find(item => item.day === entry.day && !item.completed);
  if (alreadyDeferred) {
    content.innerHTML = `<div class="modal-illustration">✉</div><div class="modal-day-label">${entry.day}. DECEMBER · SAVED FOR LATER</div><h2 class="modal-title" id="modalTitle">Tohle překvapení už na tebe čeká v poště.</h2><p class="modal-subtitle">Schovala sis ho na ${escapeHTML(niceDate(alreadyDeferred.dueDate))}.</p><div class="choice-result"><div class="result-emoji">💕</div><h3>Nic se neztratilo</h3><p>Až přijde správný den, najdeš ho ve své vánoční poště.</p></div><div class="button-row"><button class="button button-primary button-full" id="closeDayButton" type="button">To je v pořádku ♡</button></div>`;
    document.getElementById('closeDayButton').addEventListener('click', () => hideModal('dayModal'));
    return;
  }
  const dayLabel = `${entry.day}. DECEMBER · ${entry.type === 'choice' ? 'A LITTLE CHOICE' : entry.type === 'baking' ? 'CHRISTMAS BAKING' : entry.type === 'final' ? 'MERRY CHRISTMAS' : 'A LITTLE LOVE NOTE'}`;
  const icon = entry.icon || '💕';
  let body = `<div class="modal-illustration">${icon}</div><div class="modal-day-label">${dayLabel}</div><h2 class="modal-title" id="modalTitle">${escapeHTML(entry.title)}</h2><p class="modal-subtitle">${escapeHTML(entry.subtitle || '')}</p>`;
  if (entry.type === 'choice') {
    const selected = state.selections[entry.day];
    if (selected) body += choiceResultMarkup(selected, entry);
    else body += `<div class="choice-grid">${entry.choices.map((choice,index) => choiceCardMarkup(choice,index)).join('')}</div><p class="micro-copy">Vyber si jednu možnost. Tenhle malý dárek ti nikam neuteče. 💕</p>`;
  } else if (entry.type === 'baking') {
    const selected = state.bakingChoice[entry.day];
    body += `<div class="letter-paper">${escapeHTML(entry.letter)}</div>`;
    if (selected) body += `<div class="choice-result"><div class="result-emoji">${selected.emoji}</div><h3>${escapeHTML(selected.title)}</h3><p>${escapeHTML(selected.description)}</p><p style="margin-top:8px">Přesný čas si domluvíme podle toho, jak se nám to bude hodit. ❤️</p></div>`;
    else body += `<div class="baking-options">${entry.choices.map((choice,index) => `<button class="baking-option" type="button" data-bake-index="${index}"><span>${choice[0]}</span><span><strong>${escapeHTML(choice[1])}</strong><small>${escapeHTML(choice[2])}</small></span></button>`).join('')}</div>`;
  } else {
    body += `<div class="letter-paper">${escapeHTML(entry.letter || '')}</div>`;
    if (entry.type === 'final') body += `<div class="letter-signoff">with love, F. ♡</div>`;
  }
  body += `<div class="button-row">${entry.type !== 'final' ? '<button class="button button-soft" id="saveForLaterButton" type="button">♡ Nechat na jindy</button>' : ''}<button class="button button-primary ${entry.type === 'final' ? 'button-full' : ''}" id="closeDayButton" type="button">${entry.type === 'final' ? 'Moc děkuju 💕' : 'Zavřít'}</button></div>`;
  content.innerHTML = body;
  content.querySelectorAll('[data-choice-index]').forEach(button => button.addEventListener('click', () => chooseOption(entry, Number(button.dataset.choiceIndex))));
  content.querySelectorAll('[data-bake-index]').forEach(button => button.addEventListener('click', () => chooseBaking(entry, Number(button.dataset.bakeIndex))));
  const saveButton = document.getElementById('saveForLaterButton');
  if (saveButton) saveButton.addEventListener('click', () => openPostpone(entry.day, null));
  const closeButton = document.getElementById('closeDayButton');
  if (closeButton) closeButton.addEventListener('click', () => hideModal('dayModal'));
}
function choiceCardMarkup(choice,index) {
  return `<button class="choice-card" type="button" data-choice-index="${index}"><span class="choice-emoji">${choice[0]}</span><strong>${escapeHTML(choice[1])}</strong><small>${escapeHTML(choice[2])}</small></button>`;
}
function choiceResultMarkup(selected, entry) {
  return `<div class="choice-result"><div class="result-emoji">${selected.emoji}</div><h3>${escapeHTML(selected.title)}!</h3><p>${escapeHTML(selected.description)}</p><p style="margin-top:8px">Tvoje přání je uložené. Až se uvidíme, tenhle malý dárek je tvůj. 💕</p></div>`;
}
function chooseOption(entry,index) {
  const choice = entry.choices[index]; if (!choice) return;
  state.selections[entry.day] = { emoji: choice[0], title: choice[1], description: choice[2] };
  saveState(); renderDayModal(entry); renderCalendar(); showToast('Jedno malé přání je tvoje. 💕');
}
function chooseBaking(entry,index) {
  const choice = entry.choices[index]; if (!choice) return;
  state.bakingChoice[entry.day] = { emoji: choice[0], title: choice[1], description: choice[2] };
  saveState(); renderDayModal(entry); showToast('Uloženo! Těším se na naše pečení. 🍪');
}
function openPostpone(day, deferredId) {
  pendingPostpone = { day, deferredId };
  const dateInput = document.getElementById('postponeDate');
  const localMin = addDaysToKey(todayKey(), 1);
  dateInput.min = localMin > '2026-12-01' ? localMin : '2026-12-01';
  dateInput.max = '2026-12-24'; dateInput.value = '';
  document.getElementById('confirmCustomDate').disabled = true;
  document.getElementById('postponeMonday').disabled = nextMondayKey(day) > '2026-12-24';
  showModal('postponeModal');
}
function savePostponed(dueDate) {
  if (!pendingPostpone || !dueDate) return;
  if (dueDate <= todayKey() && !PREVIEW_MODE) { showToast('Vyber prosím některý z následujících dnů.'); return; }
  if (dueDate < '2026-12-01' || dueDate > '2026-12-24') { showToast('Vyber den mezi 1. a 24. prosincem.'); return; }
  const day = pendingPostpone.day;
  const entry = getDay(day);
  const selected = state.selections[day] || state.bakingChoice[day] || null;
  const item = {
    id: `saved-${day}-${Date.now()}`,
    day,
    title: selected ? `${selected.title} · překvapení z ${day}. 12.` : entry.title,
    dueDate,
    kind: entry.type,
    selected,
    completed: false
  };
  if (pendingPostpone.deferredId) {
    const old = state.deferred.find(saved => saved.id === pendingPostpone.deferredId);
    if (old) { old.dueDate = dueDate; old.completed = false; }
  } else {
    state.deferred.push(item);
  }
  saveState(); hideModal('postponeModal'); hideModal('dayModal'); render();
  showToast(`Uloženo do vánoční pošty na ${niceDate(dueDate)}. 💕`);
  pendingPostpone = null;
}
function openDeferred(id) {
  const item = state.deferred.find(saved => saved.id === id && !saved.completed);
  if (!item) return;
  activeDeferredId = id; activeDay = item.day;
  const entry = getDay(item.day);
  const content = document.getElementById('modalContent');
  const icon = entry.icon || '💕';
  let body = `<div class="modal-illustration">${icon}</div><div class="modal-day-label">A LITTLE SURPRISE · FROM ${item.day}. DECEMBER</div><h2 class="modal-title" id="modalTitle">${escapeHTML(item.title || entry.title)}</h2><p class="modal-subtitle">Teď je ten správný čas. 💕</p>`;
  if (item.selected) {
    body += `<div class="choice-result"><div class="result-emoji">${item.selected.emoji}</div><h3>${escapeHTML(item.selected.title)}</h3><p>${escapeHTML(item.selected.description)}</p><p style="margin-top:8px">Tvoje překvapení je tady. Až se uvidíme, dárek je tvůj. 💕</p></div>`;
  } else if (entry.type === 'choice' || entry.type === 'baking') {
    body += `<p class="modal-subtitle">Vyber si, co ti dnes udělá radost.</p><div class="choice-grid">${entry.choices.map((choice,index) => choiceCardMarkup(choice,index)).join('')}</div>`;
  } else {
    body += `<div class="letter-paper">${escapeHTML(entry.letter || '')}</div>`;
  }
  body += `<div class="button-row"><button class="button button-soft" id="rescheduleSavedButton" type="button">♡ Nechat na jiný den</button><button class="button button-primary" id="finishSavedButton" type="button">${item.selected ? 'Už mám svůj dárek 💕' : 'Schovat do vzpomínek ♡'}</button></div>`;
  content.innerHTML = body;
  content.querySelectorAll('[data-choice-index]').forEach(button => button.addEventListener('click', () => {
    const choice = entry.choices[Number(button.dataset.choiceIndex)];
    if (!choice) return;
    item.selected = { emoji: choice[0], title: choice[1], description: choice[2] };
    item.title = `${choice[1]} · překvapení z ${item.day}. 12.`;
    if (entry.type === 'baking') state.bakingChoice[item.day] = item.selected;
    else state.selections[item.day] = item.selected;
    saveState(); openDeferred(id); showToast('Tvoje překvapení je uložené. ❤️');
  }));
  document.getElementById('rescheduleSavedButton').addEventListener('click', () => openPostpone(item.day, id));
  document.getElementById('finishSavedButton').addEventListener('click', () => {
    item.completed = true; saveState(); hideModal('dayModal'); render(); showToast('Schované do tvých vánočních vzpomínek. 💕');
  });
  showModal('dayModal');
}
function escapeHTML(value) {
  return String(value).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
}
function showToast(message) {
  const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
function bindEvents() {
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', () => {
    const modal = backdrop.closest('.modal'); if (modal) hideModal(modal.id);
  }));
  document.querySelectorAll('.modal-close').forEach(button => button.addEventListener('click', () => hideModal(button.closest('.modal').id)));
  document.getElementById('postponeMonday').addEventListener('click', () => savePostponed(nextMondayKey(pendingPostpone?.day)));
  document.getElementById('postponeDate').addEventListener('change', event => {
    const date = event.target.value;
    document.getElementById('confirmCustomDate').disabled = !date || date < event.target.min || date > event.target.max;
  });
  document.getElementById('confirmCustomDate').addEventListener('click', () => savePostponed(document.getElementById('postponeDate').value));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { hideModal('dayModal'); hideModal('postponeModal'); } });
  document.getElementById('snowToggle').addEventListener('click', () => {
    const hidden = document.body.classList.toggle('snow-hidden');
    const layer = document.getElementById('snow');
    if (hidden) layer.innerHTML = ''; else addSnow();
    document.getElementById('snowIcon').textContent = hidden ? '✧' : '❄';
    showToast(hidden ? 'Sněžení je vypnuté. ♡' : 'Znovu jemně sněží. ❄');
  });
  document.getElementById('installButton').addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
      showToast(isAppleMobile ? 'V Safari klepni na Sdílet a vyber „Přidat na plochu“. 💕' : 'V nabídce prohlížeče vyber „Nainstalovat aplikaci“ nebo „Přidat na plochu“.');
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('installButton').hidden = true;
  });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); deferredInstallPrompt = event;
    document.getElementById('installButton').hidden = false;
  });
  window.addEventListener('appinstalled', () => { document.getElementById('installButton').hidden = true; showToast('Kalendář už máš na ploše. 💕'); });
}
function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./service-worker.js', { updateViaCache: 'none' })
        .then(registration => registration.update())
        .catch(error => console.warn('Service worker registration failed:', error));
    });
  }
}
function init() {
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) document.getElementById('installButton').hidden = false;
  if (PREVIEW_MODE) {
    const banner = document.createElement('div'); banner.className = 'preview-banner'; banner.textContent = 'NÁHLEDOVÝ REŽIM · všechna okénka jsou odemčená jen pro testování';
    document.body.prepend(banner);
  }
  addSnow(); bindEvents(); render(); registerServiceWorker();
}

init();
