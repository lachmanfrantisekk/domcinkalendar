'use strict';

const CONFIG = window.ADMIN_CONFIG || {};
const TOKEN_KEY = 'domii_admin_github_token';
const SESSION_KEY = 'domii_admin_logged_in';
const API_ROOT = 'https://api.github.com';
let githubToken = sessionStorage.getItem(TOKEN_KEY) || '';
let githubOwner = '';
let fileSha = '';
let contentData = { version: 3, days: {}, missMe: {}, reasons: null, goodnight: null };
let toastTimer = null;

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function showToast(message) {
  const toast = $('#adminToast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}
function setStatus(message, isError = false) {
  const el = $('#tokenStatus'); el.textContent = message; el.classList.toggle('error', isError);
}
function currentDayNumber() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = name => Number(parts.find(item => item.type === name)?.value || 0);
  const year = part('year'), month = part('month'), day = part('day');
  if (year < 2026 || (year === 2026 && month < 12)) return 0;
  if (year > 2026 || month > 12) return 24;
  if (month < 12) return 0;
  return Math.min(24, day);
}
function showPanel(panel) {
  $('#loginPanel').hidden = panel !== 'login';
  $('#tokenPanel').hidden = panel !== 'token';
  $('#dashboard').hidden = panel !== 'dashboard';
}
function githubHeaders() {
  return {
    'Accept': 'application/vnd.github+json',
    'Authorization': `Bearer ${githubToken}`
  };
}
async function githubRequest(path, options = {}) {
<<<<<<< HEAD
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      ...options,
      cache: 'no-store',
      headers: { ...githubHeaders(), ...(options.headers || {}) }
    });
  } catch (error) {
    // Keep request headers within GitHub's documented CORS allow-list. The
    // API-Version header is intentionally omitted from browser requests.
    const detail = error?.message ? ` (${error.message})` : '';
    throw new Error(`Prohlížeč nedokázal navázat spojení s GitHub API. Zkontroluj rozšíření, VPN nebo síťové filtrování${detail}.`);
  }
=======
  const response = await fetch(`${API_ROOT}${path}`, {
  ...options,
  cache: 'no-store',
  headers: {
    ...githubHeaders(),
    'Cache-Control': 'no-cache',
    ...(options.headers || {})
  }
});
>>>>>>> ce46a4c89f9adf2a4829fc8045ba3b1320314808
  let body = null;
  try { body = await response.json(); } catch { /* no JSON response */ }
  if (!response.ok) {
    const message = body?.message || `GitHub API error ${response.status}`;
    throw new Error(message);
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
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
async function connectGithub(token) {
  githubToken = token.trim();
  if (!githubToken) throw new Error('Vlož prosím GitHub token.');
  const user = await githubRequest('/user');
  githubOwner = user.login;
  const repo = await githubRequest(`/repos/${encodeURIComponent(githubOwner)}/${encodeURIComponent(CONFIG.repository || 'domcinkalendar')}`);
  // Contents permission is confirmed when the admin reads and writes content-data.json.
  // Avoid relying on the repository role metadata, which can differ for fine-grained tokens.
  const file = await githubRequest(`/repos/${encodeURIComponent(githubOwner)}/${encodeURIComponent(CONFIG.repository || 'domcinkalendar')}/contents/content-data.json?ref=${encodeURIComponent(CONFIG.branch || 'main')}`);
  fileSha = file.sha;
  contentData = JSON.parse(decodeBase64Utf8(file.content || ''));
  contentData = { version: 3, days: {}, missMe: {}, reasons: null, goodnight: null, ...contentData };
  sessionStorage.setItem(TOKEN_KEY, githubToken);
  sessionStorage.setItem(SESSION_KEY, 'yes');
  $('#githubIdentity').textContent = `Připojeno jako @${githubOwner} · ${repo.full_name}`;
  renderEditors();
  showPanel('dashboard');
  showToast('GitHub je připojený. Můžeš upravovat obsah. 💕');
}
async function refreshFileSha() {
  const file = await githubRequest(`/repos/${encodeURIComponent(githubOwner)}/${encodeURIComponent(CONFIG.repository || 'domcinkalendar')}/contents/content-data.json?ref=${encodeURIComponent(CONFIG.branch || 'main')}`);
  fileSha = file.sha;
}
async function saveToGithub() {
  if (!githubToken || !githubOwner) throw new Error('Nejdřív připoj GitHub.');
  const next = collectEditorContent();
  const serialized = `${JSON.stringify(next, null, 2)}\n`;
  await refreshFileSha();
  const payload = {
    message: "Update Domii's Christmas content via admin",
    content: encodeBase64Utf8(serialized),
    sha: fileSha,
    branch: CONFIG.branch || 'main'
  };
  const result = await githubRequest(`/repos/${encodeURIComponent(githubOwner)}/${encodeURIComponent(CONFIG.repository || 'domcinkalendar')}/contents/content-data.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  fileSha = result.content?.sha || fileSha;
  contentData = next;
  $('#saveStatus').textContent = 'Uloženo do GitHubu. Pages teď publikuje změny.';
  showToast('Uloženo na GitHub. Brzy se to objeví na webu. ❤️');
}
function renderLetterEditors() {
  const wrapper = $('#letterEditors'); wrapper.innerHTML = '';
  const today = currentDayNumber();
  const letters = window.CALENDAR_DEFAULTS.days.filter(day => day.type === 'letter');
  letters.forEach(day => {
    const override = contentData.days?.[String(day.day)] || {};
    const title = override.title ?? day.title;
    const subtitle = override.subtitle ?? day.subtitle;
    const letter = override.letter ?? day.letter;
    const isPast = day.day <= today;
    const card = document.createElement('article');
    card.className = `letter-editor ${isPast ? 'locked-editor' : ''}`;
    card.innerHTML = `
      <div class="letter-editor-head"><div><strong>${String(day.day).padStart(2, '0')}. 12. · ${escapeHTML(day.title)}</strong><small>${escapeHTML(day.tileDetail || '')}</small></div>${isPast ? '<span class="locked-badge">Již proběhlo</span>' : '<span class="locked-badge">Budoucí vzkaz</span>'}</div>
      <label>Název okénka<input class="short-input" data-day="${day.day}" data-field="title" type="text" value="${escapeHTML(title)}" ${isPast ? 'disabled' : ''}></label>
      <label>Podnadpis<input class="short-input" data-day="${day.day}" data-field="subtitle" type="text" value="${escapeHTML(subtitle)}" ${isPast ? 'disabled' : ''}></label>
      <label>Text vzkazu<textarea data-day="${day.day}" data-field="letter" rows="6" ${isPast ? 'disabled' : ''}>${escapeHTML(letter)}</textarea></label>`;
    wrapper.appendChild(card);
  });
}
function renderItemEditors(kind, values) {
  const target = kind === 'reasons' ? $('#reasonEditors') : $('#goodnightEditors');
  target.innerHTML = '';
  values.forEach((value, index) => {
    const row = document.createElement('article'); row.className = 'item-row';
    row.innerHTML = `<div class="item-row-head"><strong>${kind === 'reasons' ? `Lístek ${index + 1}` : `Večerní vzkaz ${index + 1}`}</strong><button class="remove-item" type="button" data-remove="${kind}" data-index="${index}">Odebrat</button></div><label>Text<textarea rows="3" data-list="${kind}" data-index="${index}">${escapeHTML(value)}</textarea></label>`;
    target.appendChild(row);
  });
}
function renderEditors() {
  renderLetterEditors();
  const missMe = { ...window.CALENDAR_DEFAULTS.missMe, ...(contentData.missMe || {}) };
  $('#missTitle').value = missMe.title || '';
  $('#missSubtitle').value = missMe.subtitle || '';
  $('#missLetter').value = missMe.letter || '';
  updateMissPreview();
  renderItemEditors('reasons', Array.isArray(contentData.reasons) ? contentData.reasons : window.CALENDAR_DEFAULTS.reasons);
  renderItemEditors('goodnight', Array.isArray(contentData.goodnight) ? contentData.goodnight : window.CALENDAR_DEFAULTS.goodnight);
}
function valuesForList(kind) {
  return $$(`[data-list="${kind}"]`).map(textarea => textarea.value.trim()).filter(Boolean);
}
function collectEditorContent() {
  const days = { ...(contentData.days || {}) };
  const grouped = {};
  $$('[data-day][data-field]').forEach(input => {
    const day = Number(input.dataset.day);
    if (!grouped[day]) grouped[day] = { ...(days[String(day)] || {}) };
    grouped[day][input.dataset.field] = input.value;
  });
  Object.entries(grouped).forEach(([day, value]) => { days[day] = value; });
  return {
    version: 3,
    days,
    missMe: { title: $('#missTitle').value.trim(), subtitle: $('#missSubtitle').value.trim(), letter: $('#missLetter').value.trim() },
    reasons: valuesForList('reasons'),
    goodnight: valuesForList('goodnight')
  };
}
function updateMissPreview() {
  $('#missPreviewTitle').textContent = $('#missTitle').value || 'Open when you miss me 💌';
  $('#missPreviewText').textContent = $('#missLetter').value || 'Zde se zobrazí náhled dopisu.';
}
function switchView(name) {
  $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === name));
  $$('.editor-view').forEach(view => view.classList.toggle('active', view.id === `view-${name}`));
}
function logout() {
  sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(SESSION_KEY); githubToken = ''; githubOwner = ''; fileSha = '';
  showPanel('login');
}
function bindAdminEvents() {
  $('#loginForm').addEventListener('submit', event => {
    event.preventDefault();
    const username = $('#username').value.trim(); const password = $('#password').value;
    const ok = username === CONFIG.username && password === CONFIG.password;
    $('#loginError').hidden = ok;
    if (!ok) return;
    sessionStorage.setItem(SESSION_KEY, 'yes'); showPanel('token');
    if (githubToken) { setStatus('Obnovuji připojení ke GitHubu…'); connectGithub(githubToken).catch(error => { sessionStorage.removeItem(TOKEN_KEY); githubToken = ''; setStatus(error.message, true); showPanel('token'); }); }
  });
  $('#connectGithub').addEventListener('click', async () => {
    const button = $('#connectGithub'); button.disabled = true; setStatus('Ověřuji účet a oprávnění…');
    try { await connectGithub($('#githubToken').value); $('#githubToken').value = ''; }
    catch (error) { setStatus(error.message, true); }
    finally { button.disabled = false; }
  });
  $('#logoutFromToken').addEventListener('click', logout);
  $('#logoutButton').addEventListener('click', logout);
  $('#saveAll').addEventListener('click', async () => {
    const button = $('#saveAll'); button.disabled = true; $('#saveStatus').textContent = 'Ukládám změny do GitHubu…';
    try { await saveToGithub(); }
    catch (error) { $('#saveStatus').textContent = `Nepodařilo se uložit: ${error.message}`; showToast(`Chyba při ukládání: ${error.message}`); }
    finally { button.disabled = false; }
  });
  $$('.nav-item').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
  ['missTitle', 'missSubtitle', 'missLetter'].forEach(id => $(`#${id}`).addEventListener('input', updateMissPreview));
  $('#addReason').addEventListener('click', () => { const values = valuesForList('reasons'); values.push(''); renderItemEditors('reasons', values); });
  $('#addGoodnight').addEventListener('click', () => { const values = valuesForList('goodnight'); values.push(''); renderItemEditors('goodnight', values); });
  document.addEventListener('click', event => {
    const remove = event.target.closest('[data-remove]');
    if (!remove) return;
    const kind = remove.dataset.remove; const index = Number(remove.dataset.index); const values = valuesForList(kind); values.splice(index, 1); renderItemEditors(kind, values);
  });
}
async function init() {
  bindAdminEvents();
  if (sessionStorage.getItem(SESSION_KEY) === 'yes') {
    showPanel('token');
    if (githubToken) {
      setStatus('Obnovuji připojení ke GitHubu…');
      try { await connectGithub(githubToken); }
      catch (error) { sessionStorage.removeItem(TOKEN_KEY); githubToken = ''; setStatus(error.message, true); }
    }
  } else showPanel('login');
}
init();
