'use strict';

const PREVIEW_MODE = new URLSearchParams(location.search).get('preview') === '1';
// Testovací náhled má oddělený postup, aby testování neoznačilo skutečné dny jako otevřené.
const STORAGE_KEY = PREVIEW_MODE ? 'domii-advent-2026-preview-v1' : 'domii-advent-2026-v3';
const CONTENT_URL = './content-data.json';
const WEEKDAY_NAMES = ['neděli', 'pondělí', 'úterý', 'středu', 'čtvrtek', 'pátek', 'sobotu'];
const WEEKDAY_SHORT = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
const DEFAULT_STATE = {
  openedDays: [],
  selections: {},
  deferred: [],
  reasonDrawn: [],
  reasonLastIndex: null,
  goodnightDate: null,
  goodnightIndex: null
};

let state = loadState();
let contentOverrides = { days: {}, missMe: {}, reasons: null, goodnight: null };
let DAYS = window.CALENDAR_DEFAULTS.days.map(day => ({ ...day }));
let activeDay = null;
let activeDeferredId = null;
let pendingPostpone = null;
let deferredInstallPrompt = null;
let toastTimer = null;
let snowEnabled = true;

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object') return structuredCloneSafe(DEFAULT_STATE);
    return { ...structuredCloneSafe(DEFAULT_STATE), ...parsed };
  } catch {
    return structuredCloneSafe(DEFAULT_STATE);
  }
}
function structuredCloneSafe(value) { return JSON.parse(JSON.stringify(value)); }
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { showToast('Prohlížeč nemohl uložit změny. Zkontroluj prosím úložiště.'); }
}
function pragueParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date);
  const get = type => parts.find(part => part.type === type)?.value || '00';
  return { year: Number(get('year')), month: Number(get('month')), day: Number(get('day')) };
}
function todayKey() {
  const p = pragueParts();
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}
function todayDayNumber() {
  const p = pragueParts();
  if (p.year < 2026 || (p.year === 2026 && p.month < 12)) return 0;
  if (p.year > 2026 || p.month > 12) return 24;
  if (p.month < 12) return 0;
  return Math.min(24, p.day);
}
function isUnlocked(day) { return PREVIEW_MODE || day <= todayDayNumber(); }
function formatDate(iso) {
  const date = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat('cs-CZ', { timeZone: 'Europe/Prague', weekday: 'long', day: 'numeric', month: 'numeric' }).format(date);
}
function weekdayISO(targetWeekday) {
  const base = new Date(`${todayKey()}T12:00:00Z`);
  const current = base.getUTCDay();
  let offset = (targetWeekday - current + 7) % 7;
  if (offset === 0) offset = 7;
  base.setUTCDate(base.getUTCDate() + offset);
  return base.toISOString().slice(0, 10);
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function nl2br(value) { return escapeHTML(value).replace(/\n/g, '<br>'); }

async function loadContent() {
  try {
    const response = await fetch(`${CONTENT_URL}?v=${Date.now()}`, { cache: 'no-store' });
    if (response.ok) contentOverrides = { ...contentOverrides, ...(await response.json()) };
  } catch (error) {
    console.info('Používá se výchozí obsah kalendáře.', error);
  }
  DAYS = window.CALENDAR_DEFAULTS.days.map(day => {
    const override = contentOverrides.days?.[String(day.day)] || contentOverrides.days?.[day.day] || {};
    return { ...day, ...override };
  });
}

function addSnow() {
  const layer = document.getElementById('snow');
  if (!layer || !snowEnabled || layer.childElementCount) return;
  const count = window.matchMedia('(max-width: 700px)').matches ? 20 : 34;
  for (let i = 0; i < count; i += 1) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = i % 4 === 0 ? '✧' : '·';
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${9 + Math.random() * 13}s`;
    flake.style.animationDelay = `${Math.random() * -18}s`;
    flake.style.opacity = `${0.3 + Math.random() * 0.55}`;
    flake.style.fontSize = `${8 + Math.random() * 10}px`;
    layer.appendChild(flake);
  }
}
function renderDateLabel() {
  const p = pragueParts();
  const label = document.getElementById('todayLabel');
  if (p.year === 2026 && p.month === 12 && p.day <= 24) label.textContent = `Dnes je ${p.day}. prosince · malé překvapení už čeká`;
  else if (p.year === 2026 && p.month < 12) label.textContent = 'Všechna překvapení se začnou odemykat 1. prosince';
  else if (p.year === 2026 && p.month === 12 && p.day > 24) label.textContent = 'Vánoční pošta zůstává otevřená';
  else label.textContent = 'Náš malý vánoční svět';
}
function typeLabel(entry) {
  if (entry.type === 'letter') return 'LOVE LETTER';
  if (entry.type === 'kiss') return 'KISS DAY';
  if (entry.type === 'baking') return 'CHRISTMAS BAKING';
  return 'YOUR CHOICE';
}
function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';
  document.getElementById('progressCount').textContent = `${state.openedDays.length} / 24`;

  DAYS.forEach(entry => {
    const unlocked = isUnlocked(entry.day);
    const opened = state.openedDays.includes(entry.day);
    const deferred = state.deferred.some(item => item.day === entry.day && !item.completed);
    const isSpecialDay = [1, 11, 18, 24].includes(entry.day);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `day-tile ${unlocked ? (opened ? 'opened' : 'available') : 'locked'} ${unlocked && isSpecialDay ? 'special' : ''} ${unlocked && deferred ? 'deferred' : ''}`;
    tile.disabled = !unlocked;
    tile.dataset.day = String(entry.day);

    // Zamčená okénka záměrně nevykreslují typ, název, ikonu ani popis obsahu.
    // V DOM se zobrazí pouze číslo dne a neutrální informace o zamčení.
    tile.setAttribute(
      'aria-label',
      unlocked
        ? `Otevřít ${entry.day}. prosince: ${entry.title}. ${entry.tileDetail || ''}`
        : `${entry.day}. prosince – zamčeno. Obsah se ukáže až po odemčení.`
    );

    const houseMarkup = `
      <span class="house" aria-hidden="true">
        <span class="house-roof"></span>
        <span class="house-body"><span class="house-window left"></span><span class="house-window right"></span><span class="house-door"></span></span>
        <span class="house-number">${String(entry.day).padStart(2, '0')}</span>
        ${!unlocked ? '<span class="tile-lock" aria-hidden="true">🔒</span>' : ''}
      </span>`;

    if (unlocked) {
      const miniState = deferred ? 'Ve vánoční poště' : opened ? 'Otevřeno' : 'Otevřít';
      tile.innerHTML = `${houseMarkup}
        <span class="day-label">${miniState}</span>
        <span class="tile-copy"><span class="tile-kind">${typeLabel(entry)}</span><strong class="tile-title">${escapeHTML(entry.title)}</strong><span class="tile-description">${escapeHTML(entry.tileDetail || entry.subtitle || '')}</span></span>`;
      tile.addEventListener('click', () => openDay(entry.day));
    } else {
      // Zamčené okénko zobrazuje výhradně domeček, číslo dne a zámek.
      // Nevykreslujeme žádný další text, kategorii, název ani popis.
      tile.innerHTML = houseMarkup;
    }

    grid.appendChild(tile);
  });
}
function renderMailbox() {
  const items = state.deferred.filter(item => !item.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const section = document.getElementById('mailboxSection');
  section.hidden = items.length === 0;
  document.getElementById('mailCount').textContent = String(items.length);
  const list = document.getElementById('mailboxList');
  list.innerHTML = '';
  items.forEach(item => {
    const due = item.dueDate <= todayKey() || PREVIEW_MODE;
    const card = document.createElement('article');
    card.className = `mail-card ${due ? 'mail-ready' : 'mail-waiting'}`;
    const copy = document.createElement('div'); copy.className = 'mail-card-copy';
    const title = document.createElement('strong'); title.textContent = item.title || `Překvapení z ${item.day}. prosince`;
    const detail = document.createElement('span'); detail.textContent = due ? 'Už na tebe čeká ve schránce.' : `Otevře se ${formatDate(item.dueDate)}.`;
    copy.append(title, detail);
    const open = document.createElement('button'); open.type = 'button'; open.className = 'mail-open'; open.textContent = due ? '→' : '· · ·'; open.disabled = !due; open.setAttribute('aria-label', due ? 'Otevřít překvapení' : 'Překvapení zatím čeká');
    if (due) open.addEventListener('click', () => openDeferred(item.id));
    card.append(copy, open); list.append(card);
  });
}
function render() { renderDateLabel(); renderCalendar(); renderMailbox(); }
function getDay(day) { return DAYS.find(item => item.day === day); }
function showModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
  modal.querySelector('.modal-close')?.focus();
}
function hideModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
}
function pendingItemForDay(day) { return state.deferred.find(item => item.day === day && !item.completed); }
function openDay(day) {
  if (!isUnlocked(day)) { showToast('Tohle okénko si na tebe ještě chvilku počká. 💕'); return; }
  activeDay = day; activeDeferredId = null;
  if (!state.openedDays.includes(day)) state.openedDays.push(day);
  saveState(); renderCalendar(); renderDayModal(getDay(day)); showModal('dayModal');
}
function letterMarkup(entry) {
  return `<div class="letter-paper">${nl2br(entry.letter || '')}</div>`;
}
function choiceCardMarkup(choice, index) {
  return `<button class="choice-card" type="button" data-choice-index="${index}"><span class="choice-emoji">${escapeHTML(choice[0])}</span><strong>${escapeHTML(choice[1])}</strong><small>${escapeHTML(choice[2])}</small></button>`;
}
function choiceResultMarkup(selected, entry) {
  let extra = '';
  if (entry.firstKiss && entry.afterChoiceMessage) extra = `<div class="after-choice-message">${nl2br(entry.afterChoiceMessage)}</div>`;
  return `<div class="choice-result"><div class="result-emoji">${escapeHTML(selected.emoji)}</div><h3>${escapeHTML(selected.title)} 💕</h3><p>${escapeHTML(selected.description)}</p><p class="result-reassurance">Tohle malé přání je uložené na chvíli, kdy se zase uvidíme.</p>${extra}</div>`;
}
function actionButtons(entry, deferred = false) {
  const allowPostpone = entry.type !== 'letter';
  return `<div class="button-row">${allowPostpone ? '<button class="button button-soft" id="saveForLaterButton" type="button">♡ Odložit na následující…</button>' : ''}<button class="button button-primary ${allowPostpone ? '' : 'button-full'}" id="closeDayButton" type="button">${deferred ? 'Zavřít' : 'Zavřít'}</button></div>`;
}
function bindDayModal(entry, deferredId = null) {
  const content = document.getElementById('modalContent');
  content.querySelectorAll('[data-choice-index]').forEach(button => button.addEventListener('click', () => {
    const choice = entry.choices[Number(button.dataset.choiceIndex)];
    if (!choice) return;
    const selected = { emoji: choice[0], title: choice[1], description: choice[2], category: choice[3] || entry.type };
    if (deferredId) {
      const item = state.deferred.find(saved => saved.id === deferredId);
      if (item) { item.selected = selected; item.title = `${selected.title} · překvapení z ${item.day}. 12.`; }
    } else state.selections[entry.day] = selected;
    saveState();
    if (deferredId) openDeferred(deferredId); else renderDayModal(entry);
    render();
    showToast(entry.firstKiss ? 'Tohle malé přání už má své místo. 💋' : 'Jedno malé přání je tvoje. 💕');
  }));
  content.querySelectorAll('[data-bake-index]').forEach(button => button.addEventListener('click', () => {
    const choice = entry.choices[Number(button.dataset.bakeIndex)];
    if (!choice) return;
    const selected = { emoji: choice[0], title: choice[1], description: choice[2], category: 'baking' };
    if (deferredId) {
      const item = state.deferred.find(saved => saved.id === deferredId);
      if (item) { item.selected = selected; item.title = `${selected.title} · překvapení z ${item.day}. 12.`; }
    } else state.selections[entry.day] = selected;
    saveState();
    if (deferredId) openDeferred(deferredId); else renderDayModal(entry);
    render(); showToast('Uloženo! Těším se na naše pečení. 🍪');
  }));
  const saveButton = document.getElementById('saveForLaterButton');
  if (saveButton) saveButton.addEventListener('click', () => openPostpone(entry.day, deferredId));
  document.getElementById('closeDayButton')?.addEventListener('click', () => hideModal('dayModal'));
}
function renderDayModal(entry) {
  const pending = pendingItemForDay(entry.day);
  if (pending) {
    const content = document.getElementById('modalContent');
    const selected = pending.selected;
    let body = `<div class="modal-illustration">✉</div><div class="modal-day-label">${entry.day}. DECEMBER · SAVED FOR LATER</div><h2 class="modal-title" id="modalTitle">Tohle překvapení už na tebe čeká.</h2><p class="modal-subtitle">Schovala sis ho na ${escapeHTML(formatDate(pending.dueDate))}.</p>`;
    if (selected) body += choiceResultMarkup(selected, entry);
    body += `<div class="button-row"><button class="button button-primary button-full" id="closeDayButton" type="button">To je v pořádku ♡</button></div>`;
    content.innerHTML = body;
    document.getElementById('closeDayButton').addEventListener('click', () => hideModal('dayModal'));
    return;
  }
  const selected = state.selections[entry.day];
  const dayLabel = `${entry.day}. DECEMBER · ${typeLabel(entry)}`;
  let body = `<div class="modal-illustration">${escapeHTML(entry.icon || '💕')}</div><div class="modal-day-label">${dayLabel}</div><h2 class="modal-title" id="modalTitle">${escapeHTML(entry.title)}</h2><p class="modal-subtitle">${escapeHTML(entry.subtitle || '')}</p>`;
  if (entry.type === 'letter') body += letterMarkup(entry);
  else if (entry.type === 'choice' || entry.type === 'kiss') {
    if (selected) body += choiceResultMarkup(selected, entry);
    else body += `<div class="choice-grid">${entry.choices.map(choiceCardMarkup).join('')}</div><p class="micro-copy">Vyber si jednu možnost. Až se zase uvidíme, tenhle malý dárek bude na tebe čekat. 💕</p>`;
  } else if (entry.type === 'baking') {
    body += letterMarkup(entry);
    if (selected) body += `<div class="choice-result"><div class="result-emoji">${escapeHTML(selected.emoji)}</div><h3>${escapeHTML(selected.title)}</h3><p>${escapeHTML(selected.description)}</p><p class="result-reassurance">Přesný čas si domluvíme podle toho, jak se nám to bude hodit. ❤️</p></div>`;
    else body += `<div class="choice-grid baking-grid">${entry.choices.map(choiceCardMarkup).join('')}</div>`;
  }
  body += actionButtons(entry);
  document.getElementById('modalContent').innerHTML = body;
  bindDayModal(entry);
}
function openPostpone(day, deferredId = null) {
  pendingPostpone = { day, deferredId };
  document.querySelectorAll('#weekdayChoices button').forEach(button => button.classList.remove('selected'));
  document.getElementById('weekdayPreview').textContent = 'Vyber den v týdnu.';
  document.getElementById('confirmWeekday').disabled = true;
  showModal('postponeModal');
}
function savePostponed(weekday) {
  if (!pendingPostpone) return;
  const dueDate = weekdayISO(weekday);
  const { day, deferredId } = pendingPostpone;
  const entry = getDay(day);
  if (deferredId) {
    const existing = state.deferred.find(item => item.id === deferredId);
    if (existing) { existing.dueDate = dueDate; existing.completed = false; }
  } else {
    const selected = state.selections[day] || null;
    state.deferred.push({
      id: `saved-${day}-${Date.now()}`,
      day,
      title: selected ? `${selected.title} · překvapení z ${day}. 12.` : entry.title,
      dueDate,
      kind: entry.type,
      selected,
      completed: false
    });
  }
  saveState(); hideModal('postponeModal'); hideModal('dayModal'); pendingPostpone = null; render();
  showToast(`Schováno na ${WEEKDAY_NAMES[weekday]}. 💕`);
}
function openDeferred(id) {
  const item = state.deferred.find(saved => saved.id === id && !saved.completed);
  if (!item || (item.dueDate > todayKey() && !PREVIEW_MODE)) return;
  activeDeferredId = id;
  const entry = getDay(item.day);
  const content = document.getElementById('modalContent');
  let body = `<div class="modal-illustration">${escapeHTML(entry.icon || '💕')}</div><div class="modal-day-label">A LITTLE SURPRISE · FROM ${item.day}. DECEMBER</div><h2 class="modal-title" id="modalTitle">${escapeHTML(item.title || entry.title)}</h2><p class="modal-subtitle">Teď je ten správný čas. 💕</p>`;
  if (item.selected) body += choiceResultMarkup(item.selected, entry);
  else if (entry.type === 'choice' || entry.type === 'kiss') body += `<div class="choice-grid">${entry.choices.map(choiceCardMarkup).join('')}</div>`;
  else if (entry.type === 'baking') body += `${letterMarkup(entry)}<div class="choice-grid baking-grid">${entry.choices.map(choiceCardMarkup).join('')}</div>`;
  body += `<div class="button-row"><button class="button button-soft" id="rescheduleSavedButton" type="button">Odložit na následující…</button><button class="button button-primary" id="finishSavedButton" type="button">${item.selected ? 'Tohle si schovám ❤️' : 'Zavřít'}</button></div>`;
  content.innerHTML = body;
  bindDeferredModal(entry, item);
  showModal('dayModal');
}
function bindDeferredModal(entry, item) {
  document.getElementById('rescheduleSavedButton')?.addEventListener('click', () => openPostpone(item.day, item.id));
  document.getElementById('finishSavedButton')?.addEventListener('click', () => {
    if (item.selected) item.completed = true;
    saveState(); hideModal('dayModal'); render();
    showToast(item.selected ? 'Schované do tvých vánočních vzpomínek. 💕' : 'Překvapení na tebe bude dál čekat. 💕');
  });
  document.querySelectorAll('#modalContent [data-choice-index]').forEach(button => button.addEventListener('click', () => {
    const choice = entry.choices[Number(button.dataset.choiceIndex)]; if (!choice) return;
    item.selected = { emoji: choice[0], title: choice[1], description: choice[2], category: choice[3] || entry.type };
    item.title = `${choice[1]} · překvapení z ${item.day}. 12.`;
    saveState(); openDeferred(item.id); render();
  }));
}
function openLetterModal({ title, subtitle, text, icon = '💌', label = 'A LITTLE NOTE' }) {
  const content = document.getElementById('modalContent');
  content.innerHTML = `<div class="modal-illustration">${icon}</div><div class="modal-day-label">${label}</div><h2 class="modal-title" id="modalTitle">${escapeHTML(title)}</h2><p class="modal-subtitle">${escapeHTML(subtitle || '')}</p><div class="letter-paper">${nl2br(text)}</div><div class="button-row"><button class="button button-primary button-full" id="closeDayButton" type="button">Zavřít s úsměvem ♡</button></div>`;
  document.getElementById('closeDayButton').addEventListener('click', () => hideModal('dayModal'));
  showModal('dayModal');
}
function drawReason() {
  const reasons = Array.isArray(contentOverrides.reasons) && contentOverrides.reasons.length ? contentOverrides.reasons : window.CALENDAR_DEFAULTS.reasons;
  let available = reasons.map((_, index) => index).filter(index => !state.reasonDrawn.includes(index));
  if (!available.length) { state.reasonDrawn = []; available = reasons.map((_, index) => index); }
  if (available.length > 1 && state.reasonLastIndex !== null) available = available.filter(index => index !== state.reasonLastIndex);
  const index = available[Math.floor(Math.random() * available.length)];
  state.reasonDrawn.push(index); state.reasonLastIndex = index; saveState();
  const paper = document.getElementById('reasonPaper');
  paper.textContent = reasons[index]; paper.hidden = false; paper.classList.remove('paper-pop'); void paper.offsetWidth; paper.classList.add('paper-pop');
}
function openGoodnight() {
  const messages = Array.isArray(contentOverrides.goodnight) && contentOverrides.goodnight.length ? contentOverrides.goodnight : window.CALENDAR_DEFAULTS.goodnight;
  const today = todayKey();
  if (state.goodnightDate !== today || state.goodnightIndex === null || state.goodnightIndex >= messages.length) {
    const previous = Number.isInteger(state.goodnightIndex) ? state.goodnightIndex : -1;
    state.goodnightIndex = messages.length ? (previous + 1) % messages.length : 0;
    state.goodnightDate = today; saveState();
  }
  openLetterModal({ title: 'Goodnight, Domii 🌙', subtitle: 'A little note before you fall asleep', text: messages[state.goodnightIndex] || 'Dobrou noc, Domii. Posílám ti veliké objetí. 💕', icon: '🌙', label: 'SWEET DREAMS' });
}
function showToast(message) {
  const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
function bindEvents() {
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', () => hideModal(backdrop.closest('.modal').id)));
  document.querySelectorAll('.modal-close').forEach(button => button.addEventListener('click', () => hideModal(button.closest('.modal').id)));
  document.querySelectorAll('#weekdayChoices button').forEach(button => button.addEventListener('click', () => {
    const weekday = Number(button.dataset.weekday);
    document.querySelectorAll('#weekdayChoices button').forEach(item => item.classList.toggle('selected', item === button));
    const date = weekdayISO(weekday);
    document.getElementById('weekdayPreview').textContent = `Překvapení se objeví: ${formatDate(date)}.`;
    document.getElementById('confirmWeekday').disabled = false;
  }));
  document.getElementById('confirmWeekday').addEventListener('click', () => {
    const selected = document.querySelector('#weekdayChoices button.selected');
    if (selected) savePostponed(Number(selected.dataset.weekday));
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { hideModal('dayModal'); hideModal('postponeModal'); } });
  document.getElementById('snowToggle').addEventListener('click', () => {
    snowEnabled = !snowEnabled; document.body.classList.toggle('snow-hidden', !snowEnabled);
    const layer = document.getElementById('snow'); layer.innerHTML = ''; if (snowEnabled) addSnow();
    document.getElementById('snowIcon').textContent = snowEnabled ? '❄' : '✧';
    showToast(snowEnabled ? 'Znovu jemně sněží. ❄' : 'Sněžení je vypnuté. ♡');
  });
  document.getElementById('openMissMe').addEventListener('click', () => {
    const missMe = { ...window.CALENDAR_DEFAULTS.missMe, ...(contentOverrides.missMe || {}) };
    openLetterModal({ title: missMe.title, subtitle: missMe.subtitle, text: missMe.letter, icon: '💌', label: 'OPEN WHEN YOU MISS ME' });
  });
  document.getElementById('drawReason').addEventListener('click', drawReason);
  document.getElementById('openGoodnight').addEventListener('click', openGoodnight);
  document.getElementById('installButton').addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
      showToast(isAppleMobile ? 'V Safari klepni na Sdílet a vyber „Přidat na plochu“. 💕' : 'V nabídce prohlížeče vyber „Nainstalovat aplikaci“ nebo „Přidat na plochu“.');
      return;
    }
    deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice; deferredInstallPrompt = null;
    document.getElementById('installButton').hidden = true;
  });
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstallPrompt = event; document.getElementById('installButton').hidden = false; });
  window.addEventListener('appinstalled', () => { document.getElementById('installButton').hidden = true; showToast('Kalendář už máš na ploše. 💕'); });
}
function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }).then(reg => reg.update()).catch(error => console.warn('Service worker registration failed:', error)));
  }
}
async function init() {
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) document.getElementById('installButton').hidden = false;
  if (PREVIEW_MODE) {
    const banner = document.createElement('div'); banner.className = 'preview-banner'; banner.textContent = 'NÁHLEDOVÝ REŽIM · všechna okénka jsou odemčená jen pro testování'; document.body.prepend(banner);
  }
  await loadContent(); addSnow(); bindEvents(); render(); registerServiceWorker();
}
init();
