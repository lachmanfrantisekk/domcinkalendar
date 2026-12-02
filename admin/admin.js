'use strict';

const CONFIG = window.ADMIN_CONFIG || {};
const TOKEN_KEY = 'domii_admin_github_token';
const SESSION_KEY = 'domii_admin_logged_in';
const PASSWORD_SESSION_KEY = 'domii_admin_password_ok';
const API_ROOT = 'https://api.github.com';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

let githubToken = sessionStorage.getItem(TOKEN_KEY) || '';
let githubOwner = '';
let fileSha = '';
let contentData = { version: 3, days: {}, missMe: {}, reasons: null, goodnight: null };
let dirty = false;
let saving = false;
let toastTimer = null;

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}
function showToast(message) {
  const toast = $('#adminToast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3400);
}
function setStatus(message, isError = false) {
  const el = $('#tokenStatus');
  el.textContent = message;
  el.classList.toggle('error', isError);
}
function showPanel(panel) {
  $('#passwordPanel').hidden = panel !== 'password';
  $('#tokenPanel').hidden = panel !== 'token';
  $('#dashboard').hidden = panel !== 'dashboard';
}
function unlockPassword() {
  const entered = $('#adminPassword').value;
  if (!CONFIG.adminPassword || entered !== CONFIG.adminPassword) {
    $('#passwordStatus').textContent = 'Heslo nesouhlasí. Zkus to prosím znovu.';
    $('#passwordStatus').classList.add('error');
    $('#adminPassword').focus();
    return;
  }
  sessionStorage.setItem(PASSWORD_SESSION_KEY, 'yes');
  $('#adminPassword').value = '';
  $('#passwordStatus').textContent = '';
  showPanel('token');
}
function setDirty(value = true) {
  dirty = value;
  $('#saveAll').disabled = !dirty || saving;
  $('#saveStatus').textContent = dirty
    ? 'Máš neuložené změny. Až budeš hotový, klikni na Uložit změny.'
    : 'Všechny změny jsou uložené.';
  $('#saveStatus').classList.toggle('unsaved', dirty);
}
function githubHeaders() {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${githubToken}`
  };
}
async function githubRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      ...options,
      cache: 'no-store',
      headers: { ...githubHeaders(), ...(options.headers || {}) }
    });
  } catch (error) {
    const detail = error?.message ? ` (${error.message})` : '';
    throw new Error(`Nepodařilo se spojit s GitHubem. Zkontroluj připojení nebo blokování požadavků v prohlížeči${detail}.`);
  }
  let body = null;
  try { body = await response.json(); } catch { /* GitHub někdy vrátí prázdné tělo */ }
  if (!response.ok) {
    if (response.status === 401) throw new Error('GitHub token není platný nebo vypršel. Vytvoř nový token a připoj ho znovu.');
    if (response.status === 403) throw new Error('GitHub odmítl přístup. Zkontroluj, že token má pro repozitář domcinkalendar oprávnění Contents: Read and write.');
    if (response.status === 404) throw new Error('Repozitář nebo content-data.json nebyl nalezen. Zkontroluj přístup tokenu a nastavení repozitáře.');
    if (response.status === 409 || response.status === 422) throw new Error('GitHub odmítl uložení, protože se soubor mezitím změnil. Obnov administraci a zkontroluj poslední změny.');
    throw new Error(body?.message || `GitHub vrátil chybu ${response.status}.`);
  }
  return body;
}
function decodeBase64Utf8(value) {
  const binary = atob(value.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}
function repoPath(suffix = '') {
  return `/repos/${encodeURIComponent(githubOwner)}/${encodeURIComponent(CONFIG.repository || 'domcinkalendar')}${suffix}`;
}
function contentPath() {
  return `${repoPath('/contents/content-data.json')}?ref=${encodeURIComponent(CONFIG.branch || 'main')}`;
}
async function connectGithub(token) {
  githubToken = token.trim();
  if (!githubToken) throw new Error('Vlož GitHub token.');
  const user = await githubRequest('/user');
  githubOwner = user.login;
  const repo = await githubRequest(repoPath());
  const file = await githubRequest(contentPath());
  if (!file.content) throw new Error('Soubor content-data.json je prázdný nebo má nečekaný formát.');
  try {
    contentData = JSON.parse(decodeBase64Utf8(file.content));
  } catch {
    throw new Error('Soubor content-data.json se nepodařilo přečíst. Jeho obsah zůstal beze změny.');
  }
  contentData = {
    version: 3, days: {}, missMe: {}, reasons: null, goodnight: null,
    ...contentData
  };
  if (!contentData.days || typeof contentData.days !== 'object') contentData.days = {};
  fileSha = file.sha;
  sessionStorage.setItem(TOKEN_KEY, githubToken);
  sessionStorage.setItem(SESSION_KEY, 'yes');
  $('#githubIdentity').textContent = `Připojeno jako @${githubOwner} · ${repo.full_name}`;
  renderEditors();
  setDirty(false);
  showPanel('dashboard');
  showToast('GitHub je připojený. Všechno je připravené. 💕');
}
function renderDayEditors() {
  const wrapper = $('#letterEditors');
  wrapper.innerHTML = '';
  const days = window.CALENDAR_DEFAULTS?.days || [];
  days.forEach(day => {
    const override = contentData.days?.[String(day.day)] || {};
    const title = override.title ?? day.title ?? '';
    const subtitle = override.subtitle ?? day.subtitle ?? '';
    const tileDetail = override.tileDetail ?? day.tileDetail ?? '';
    const letter = override.letter ?? day.letter ?? '';
    const choices = override.choices ?? day.choices ?? [];
    const hasLetter = typeof day.letter === 'string' || day.type === 'baking';
    const hasChoices = Array.isArray(day.choices) && day.choices.length > 0;
    const card = document.createElement('details');
    card.className = 'day-editor-card';
    if (day.day === 1) card.open = true;
    const typeLabel = day.type === 'letter' ? 'Dopis' : day.type === 'baking' ? 'Pečení' : day.type === 'kiss' ? 'Den pusy' : 'Výběr';
    const contentFields = `
      <div class="day-editor-fields">
        <label>Název okénka<input class="day-field" data-day="${day.day}" data-field="title" type="text" maxlength="90" value="${escapeHTML(title)}"></label>
        <label>Krátký podnadpis<input class="day-field" data-day="${day.day}" data-field="subtitle" type="text" maxlength="140" value="${escapeHTML(subtitle)}"></label>
        <label>Popisek v kalendáři<input class="day-field" data-day="${day.day}" data-field="tileDetail" type="text" maxlength="180" value="${escapeHTML(tileDetail)}"></label>
        ${hasLetter ? `<label class="wide-field">Text dopisu / úvodu<textarea class="day-field" data-day="${day.day}" data-field="letter" rows="6">${escapeHTML(letter)}</textarea></label>` : ''}
      </div>`;
    let choiceFields = '';
    if (hasChoices) {
      choiceFields = `<div class="choice-editor"><h4>Možnosti, ze kterých si Domii vybírá</h4>
        ${choices.map((choice, index) => `
          <div class="choice-editor-row">
            <label>Emoji<input class="choice-field emoji-field" data-day="${day.day}" data-index="${index}" data-field="emoji" maxlength="8" value="${escapeHTML(choice[0])}"></label>
            <label>Název<input class="choice-field" data-day="${day.day}" data-index="${index}" data-field="title" maxlength="55" value="${escapeHTML(choice[1])}"></label>
            <label class="choice-description">Popis<input class="choice-field" data-day="${day.day}" data-index="${index}" data-field="description" maxlength="150" value="${escapeHTML(choice[2])}"></label>
          </div>`).join('')}
      </div>`;
    }
    card.innerHTML = `
      <summary><span class="day-number">${String(day.day).padStart(2, '0')}</span>
        <span class="day-summary-copy"><strong>${escapeHTML(title || `Den ${day.day}`)}</strong><small>${typeLabel} · ${escapeHTML(subtitle)}</small></span>
        <span class="day-expand">Upravit <span aria-hidden="true">⌄</span></span>
      </summary>
      <div class="day-editor-content">${contentFields}${choiceFields}</div>`;
    wrapper.appendChild(card);
  });
}
function renderItemEditors(kind, values) {
  const target = kind === 'reasons' ? $('#reasonEditors') : $('#goodnightEditors');
  target.innerHTML = '';
  values.forEach((value, index) => {
    const row = document.createElement('article');
    row.className = 'item-row';
    row.innerHTML = `
      <div class="item-row-head"><strong>${kind === 'reasons' ? `Důvod ${index + 1}` : `Vzkaz ${index + 1}`}</strong>
      <button class="remove-item" type="button" data-remove="${kind}" data-index="${index}">Odebrat</button></div>
      <label>Text<textarea rows="3" data-list="${kind}" data-index="${index}">${escapeHTML(value)}</textarea></label>`;
    target.appendChild(row);
  });
}
function renderEditors() {
  renderDayEditors();
  const missMe = { ...window.CALENDAR_DEFAULTS.missMe, ...(contentData.missMe || {}) };
  $('#missTitle').value = missMe.title || '';
  $('#missSubtitle').value = missMe.subtitle || '';
  $('#missLetter').value = missMe.letter || '';
  updateMissPreview();
  renderItemEditors('reasons', Array.isArray(contentData.reasons) ? contentData.reasons : window.CALENDAR_DEFAULTS.reasons);
  renderItemEditors('goodnight', Array.isArray(contentData.goodnight) ? contentData.goodnight : window.CALENDAR_DEFAULTS.goodnight);
}
function collectEditorContent() {
  const days = { ...(contentData.days || {}) };
  const grouped = {};
  $$('.day-field').forEach(input => {
    const day = input.dataset.day;
    if (!grouped[day]) grouped[day] = { ...(days[day] || {}) };
    grouped[day][input.dataset.field] = input.value;
  });
  $$('.choice-field').forEach(input => {
    const day = input.dataset.day;
    const index = Number(input.dataset.index);
    if (!grouped[day]) grouped[day] = { ...(days[day] || {}) };
    if (!Array.isArray(grouped[day].choices)) {
      const original = window.CALENDAR_DEFAULTS.days.find(item => String(item.day) === day)?.choices || [];
      grouped[day].choices = original.map(choice => [...choice]);
    }
    const choice = grouped[day].choices[index] || ['', '', '', ''];
    const field = input.dataset.field;
    const choiceIndex = field === 'emoji' ? 0 : field === 'title' ? 1 : 2;
    choice[choiceIndex] = input.value;
    grouped[day].choices[index] = choice;
  });
  Object.entries(grouped).forEach(([day, value]) => { days[day] = value; });
  return {
    ...contentData,
    version: 3,
    days,
    missMe: {
      title: $('#missTitle').value.trim(),
      subtitle: $('#missSubtitle').value.trim(),
      letter: $('#missLetter').value.trim()
    },
    reasons: valuesForList('reasons'),
    goodnight: valuesForList('goodnight')
  };
}
function valuesForList(kind) {
  return $$(`[data-list="${kind}"]`).map(area => area.value.trim()).filter(Boolean);
}
function updateMissPreview() {
  $('#missPreviewTitle').textContent = $('#missTitle').value || 'Open when you miss me 💌';
  $('#missPreviewText').textContent = $('#missLetter').value || 'Tady se zobrazí náhled dopisu.';
}
function switchView(name) {
  $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === name));
  $$('.editor-view').forEach(view => view.classList.toggle('active', view.id === `view-${name}`));
}
function logout() {
  if (dirty && !window.confirm('Máš neuložené změny. Opravdu chceš administraci odpojit bez uložení?')) return;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  githubToken = '';
  githubOwner = '';
  fileSha = '';
  dirty = false;
  showPanel('token');
  setStatus('GitHub je odpojený.');
}
async function saveToGithub() {
  if (!githubToken || !githubOwner) throw new Error('Nejdřív připoj GitHub.');
  const next = collectEditorContent();
  const serialized = `${JSON.stringify(next, null, 2)}\n`;
  const latest = await githubRequest(contentPath());
  if (latest.sha !== fileSha) {
    throw new Error('Obsah na GitHubu mezitím změnil jiný commit. Nic jsem nepřepsal. Obnov stránku administrace, znovu načti aktuální obsah a své úpravy potom zopakuj.');
  }
  const payload = {
    message: "Update Domii's Christmas content via admin",
    content: encodeBase64Utf8(serialized),
    sha: latest.sha,
    branch: CONFIG.branch || 'main'
  };
  const result = await githubRequest(repoPath('/contents/content-data.json'), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  fileSha = result.content?.sha || fileSha;
  contentData = next;
  setDirty(false);
  showToast('Uloženo na GitHub. Změny se brzy objeví na webu. ❤️');
}
function bindEvents() {
  $('#loginAdmin').addEventListener('click', unlockPassword);
  $('#adminPassword').addEventListener('keydown', event => { if (event.key === 'Enter') unlockPassword(); });
  $('#connectGithub').addEventListener('click', async () => {
    const button = $('#connectGithub');
    button.disabled = true;
    setStatus('Ověřuji token a načítám obsah kalendáře…');
    try {
      await connectGithub($('#githubToken').value);
      $('#githubToken').value = '';
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      button.disabled = false;
    }
  });
  $('#logoutButton').addEventListener('click', logout);
  $('#saveAll').addEventListener('click', async () => {
    if (saving || !dirty) return;
    saving = true;
    $('#dashboard').inert = true;
    $('#saveStatus').textContent = 'Ukládám změny do GitHubu…';
    $('#saveAll').disabled = true;
    try {
      await saveToGithub();
    } catch (error) {
      $('#saveStatus').textContent = `Změny se neuložily: ${error.message}`;
      $('#saveStatus').classList.add('unsaved');
      showToast(`Uložení se nezdařilo: ${error.message}`);
    } finally {
      saving = false;
      $('#dashboard').inert = false;
      $('#saveAll').disabled = !dirty;
    }
  });
  $$('.nav-item').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
  document.addEventListener('input', event => {
    if (event.target.matches('.day-field, .choice-field, [data-list], #missTitle, #missSubtitle, #missLetter')) {
      setDirty(true);
      if (['missTitle', 'missLetter'].includes(event.target.id)) updateMissPreview();
    }
  });
  ['missTitle', 'missSubtitle', 'missLetter'].forEach(id => $(`#${id}`).addEventListener('input', updateMissPreview));
  $('#addReason').addEventListener('click', () => {
    const values = valuesForList('reasons'); values.push(''); renderItemEditors('reasons', values); setDirty(true);
  });
  $('#addGoodnight').addEventListener('click', () => {
    const values = valuesForList('goodnight'); values.push(''); renderItemEditors('goodnight', values); setDirty(true);
  });
  document.addEventListener('click', event => {
    const remove = event.target.closest('[data-remove]');
    if (!remove) return;
    const kind = remove.dataset.remove;
    const index = Number(remove.dataset.index);
    const values = valuesForList(kind);
    values.splice(index, 1);
    renderItemEditors(kind, values);
    setDirty(true);
  });
  window.addEventListener('beforeunload', event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });
}
async function init() {
  bindEvents();
  showPanel(sessionStorage.getItem(PASSWORD_SESSION_KEY) === 'yes' ? 'token' : 'password');
  if (sessionStorage.getItem(PASSWORD_SESSION_KEY) === 'yes' && sessionStorage.getItem(SESSION_KEY) === 'yes' && githubToken) {
    setStatus('Obnovuji připojení ke GitHubu…');
    try {
      await connectGithub(githubToken);
    } catch (error) {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      githubToken = '';
      setStatus(error.message, true);
      showPanel('token');
    }
  }
}
init();
