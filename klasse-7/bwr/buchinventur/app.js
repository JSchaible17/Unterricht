'use strict';

const $ = id => document.getElementById(id);
const documents = window.PUTTWERK_BELEGE;
const desk = $('desk');
const dialog = $('document-dialog');
const form = $('check-form');
const intro = $('intro');
const skip = $('skip');
const checked = new Set();
const cards = new Map();
const completedLabel = '✓ Geprüft';
const preferredMotion = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
let activeDocument;
let activeCard;
let introTimer;
let zIndex = 3;

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function moneyCents(raw) {
  let value = raw.trim().replace(/[\s\u00a0\u202f€]/g, '');
  if (!value) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(value)) value = value.replace(/\./g, '');
  if (!/^\d+([,.]\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split(/[,.]/);
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

function snow() {
  const flakes = document.createDocumentFragment();
  for (let n = 0; n < 34; n++) {
    const flake = element('i', '', 'flake');
    flake.style.setProperty('--left', `${(n * 67 % 101)}%`);
    flake.style.setProperty('--size', `${2 + n % 5}px`);
    flake.style.setProperty('--duration', `${9 + n % 13}s`);
    flake.style.setProperty('--delay', `-${(n * 2.71) % 17}s`);
    flake.style.setProperty('--drift', `${n % 2 ? 48 + n : -36 - n}px`);
    flake.style.setProperty('--opacity', (0.32 + (n % 6) * 0.1).toFixed(2));
    flakes.append(flake);
  }
  $('snow').append(flakes);
}

function position(card, x, y) {
  const maxX = Math.max(0, desk.clientWidth - card.offsetWidth - 8);
  const maxY = Math.max(0, desk.clientHeight - card.offsetHeight - 8);
  card.left = Math.max(5, Math.min(x, maxX));
  card.top = Math.max(5, Math.min(y, maxY));
  card.style.left = `${card.left}px`;
  card.style.top = `${card.top}px`;
}

function arrange() {
  const small = matchMedia('(max-width: 520px)').matches;
  const spots = small ? [[.04,.08],[.52,.15],[.29,.55]] : [[.11,.16],[.39,.24],[.69,.13]];
  [...cards.values()].forEach((card, index) => {
    const [left, top] = spots[index];
    position(card, desk.clientWidth * left, desk.clientHeight * top);
  });
}

function installDrag(card, item) {
  let gesture;
  let suppressUntil = 0;
  card.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || gesture) return;
    suppressUntil = 0;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
      left: card.left, top: card.top, moved: false };
    card.style.zIndex = ++zIndex;
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) < 7) return;
    gesture.moved = true;
    card.classList.add('dragging');
    position(card, gesture.left + dx, gesture.top + dy);
  });
  function stop(event) {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.moved) suppressUntil = performance.now() + 500;
    gesture = null;
    card.classList.remove('dragging');
  }
  card.addEventListener('pointerup', stop);
  card.addEventListener('pointercancel', stop);
  card.addEventListener('lostpointercapture', stop);
  card.addEventListener('click', event => {
    if (event.detail !== 0 && performance.now() < suppressUntil) return;
    openDocument(item, card);
  });
}

function makeCard(item, i, animate) {
  const card = element('button', '', animate ? 'document-card arrive' : 'document-card');
  card.type = 'button';
  card.dataset.id = item.id;
  card.style.setProperty('--rotation', ['-8deg', '4deg', '8deg'][i]);
  card.style.setProperty('--landing-delay', `${i * 90}ms`);
  if (animate) card.addEventListener('animationend', () => card.classList.remove('arrive'), { once:true });
  const lines = element('span', '', 'mini-lines');
  lines.setAttribute('aria-hidden', 'true');
  lines.append(element('i'), element('i'), element('i'));
  card.append(
    element('span', item.brand === 'bbb' ? 'BBB' : 'Versandbedarf Allgäu', 'mini-brand'),
    element('strong', item.title, 'mini-title'),
    element('span', '21.12.2026', 'mini-date'),
    lines,
    element('span', 'Beleg öffnen', 'mini-status')
  );
  installDrag(card, item);
  cards.set(item.id, card);
  desk.append(card);
}

function finishIntro(animate) {
  clearTimeout(introTimer);
  intro.hidden = true;
  skip.hidden = true;
  document.querySelector('.workshop').inert = false;
  if (cards.size) return;
  documents.forEach((item, index) => makeCard(item, index, animate));
  arrange();
}

function showIntro() {
  if (preferredMotion.matches) {
    finishIntro(false);
    return;
  }
  const main = document.querySelector('.workshop');
  main.inert = true;
  intro.hidden = false;
  skip.hidden = false;
  skip.onclick = () => {
    finishIntro(false);
    cards.values().next().value.focus();
  };
  introTimer = setTimeout(() => finishIntro(true), 2350);
}

function documentFields(item) {
  const paper = $('document-paper');
  paper.classList.toggle('vendor', item.brand === 'lieferant');
  const brand = element('div', '', 'paper-brand');
  brand.append(
    element('strong', item.brand === 'bbb' ? 'BBB' : 'Versandbedarf Allgäu'),
    element('span', item.brand === 'bbb' ? 'Bobingens beste Bank' : 'Verpackungsmaterial')
  );
  const data = element('dl', '', 'meta');
  item.meta.forEach(([term, value]) => {
    const row = element('div');
    row.append(element('dt', term), element('dd', value));
    data.append(row);
  });
  const table = element('table');
  const head = table.createTHead().insertRow();
  item.columns.forEach(column => head.append(element('th', column)));
  const tbody = table.createTBody();
  item.rows.forEach(row => row.forEach((value, i) => {
    const target = i === 0 ? tbody.insertRow() : tbody.rows[tbody.rows.length - 1];
    target.append(element('td', value));
  }));
  const tableWrap = element('div', '', 'table-wrap');
  tableWrap.append(table);
  const balance = element('div', '', 'balance');
  balance.append(element('b', item.balanceLabel), element('b', item.balance));
  paper.replaceChildren(brand, element('h3', item.title), data, tableWrap, balance,
    element('p', item.small, 'paper-meta'), element('p', 'Unterrichtsbeleg · Fiktive Angaben', 'paper-mark'));
}

function feedback(id, message, kind = '') {
  const node = $(id);
  node.textContent = message;
  node.dataset.kind = kind;
}

function openDocument(item, card) {
  activeDocument = item;
  activeCard = card;
  $('document-title').textContent = item.title;
  $('loan-definition').hidden = item.id !== 'darlehen';
  $('case-hint').textContent = item.hint;
  form.reset();
  form.querySelector('details').open = false;
  documentFields(item);
  feedback('case-feedback', '');
  const isDone = checked.has(item.id);
  $('amount').disabled = isDone;
  form.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.disabled = isDone;
    radio.checked = isDone && radio.value === item.category;
  });
  if (isDone) $('amount').value = fmt.format(item.amountCents / 100).replace(/[\s\u00a0€]/g, '');
  $('check').hidden = isDone;
  $('back').hidden = !isDone;
  dialog.showModal();
  dialog.scrollTop = 0;
  $('close').focus({ preventScroll:true });
}

function updateProgress() {
  const count = checked.size;
  $('progress').value = count;
  $('counter').textContent = `${count} von 3 Belegen`;
  $('review').disabled = count !== documents.length;
  $('desk-status').textContent = count === documents.length
    ? 'Alle Belege geprüft. Jetzt kannst du eine Zuordnung begründen.'
    : `${count} geprüft · Öffne den nächsten Beleg.`;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (checked.has(activeDocument.id)) return;
  const amount = moneyCents($('amount').value);
  const category = form.querySelector('input:checked')?.value;
  if (amount === null) {
    feedback('case-feedback', 'Gib den Betrag als Zahl ein, zum Beispiel 25,50.', 'error');
    return;
  }
  if (amount !== activeDocument.amountCents) {
    feedback('case-feedback', 'Dieser Betrag passt noch nicht. Suche den Betrag für den Stichtag.', 'error');
    return;
  }
  if (category !== activeDocument.category) {
    feedback('case-feedback', 'Der Betrag stimmt. Prüfe, ob er Puttwerk gehört oder ob Puttwerk ihn noch zahlen muss.', 'error');
    return;
  }
  checked.add(activeDocument.id);
  activeCard.dataset.complete = 'true';
  activeCard.querySelector('.mini-status').textContent = completedLabel;
  feedback('case-feedback', 'Betrag und Zuordnung stimmen.', 'ok');
  $('amount').disabled = true;
  form.querySelectorAll('input[type="radio"]').forEach(radio => { radio.disabled = true; });
  $('check').hidden = true;
  $('back').hidden = false;
  $('back').focus();
  updateProgress();
});
$('close').onclick = () => dialog.close();
$('back').onclick = () => dialog.close();
dialog.addEventListener('close', () => activeCard?.focus({ preventScroll:true }));
$('reset-position').onclick = arrange;
window.addEventListener('resize', () => {
  for (const card of cards.values()) position(card, card.left, card.top);
});
$('review').onclick = () => {
  if (checked.size !== documents.length) return;
  const rows = documents.map(entry => {
    const row = element('tr');
    const amount = fmt.format(entry.amountCents / 100);
    const name = element('th', entry.title);
    name.scope = 'row';
    row.append(name, element('td', entry.category === 'Vermögen' ? amount : '—'),
      element('td', entry.category === 'Schulden' ? amount : '—'));
    return row;
  });
  $('result-rows').replaceChildren(...rows);
  $('results').hidden = false;
  $('result-heading').focus({ preventScroll:true });
  $('results').scrollIntoView({ block:'start' });
};
documents.forEach(item => {
  const option = element('label', '', 'reason-option');
  const input = element('input');
  input.type = 'radio';
  input.name = 'reason-case';
  input.value = item.id;
  input.required = true;
  option.append(input, element('span', item.title));
  $('reason-options').append(option);
  input.addEventListener('change', () => {
    $('reason-writing').hidden = false;
    $('compare-reason').disabled = false;
    const article = item.category === 'Vermögen' ? 'zum Vermögen' : 'zu den Schulden';
    $('reason-starter').textContent = `Satzanfang: Der Betrag von ${fmt.format(item.amountCents / 100)} gehört ${article}, weil …`;
    feedback('reason-note', '');
  });
});
$('reason-form').addEventListener('submit', event => {
  event.preventDefault();
  if (checked.size !== documents.length) return;
  const choice = $('reason-options').querySelector('input:checked')?.value;
  const item = documents.find(entry => entry.id === choice);
  const reason = $('reason-text').value.trim();
  if (!item || reason.split(/\s+/).length < 5) {
    feedback('reason-note', 'Wähle einen Beleg und begründe deine Entscheidung in einem ganzen Satz.', 'error');
    return;
  }
  $('given-reason').textContent = reason;
  $('example-reason').textContent = item.evidence;
  $('reason-form').hidden = true;
  $('reason-comparison').hidden = false;
  feedback('reason-note', '');
  $('comparison-heading').focus();
});
$('revise').onclick = () => {
  $('reason-comparison').hidden = true;
  $('reason-form').hidden = false;
  $('reason-text').focus();
};

function installBonus(id, answer, retry, success) {
  const exercise = $(id);
  const explanation = exercise.querySelector('.feedback');
  exercise.addEventListener('submit', event => {
    event.preventDefault();
    const correct = exercise.querySelector('input:checked')?.value === answer;
    explanation.textContent = correct ? success : retry;
    explanation.dataset.kind = correct ? 'ok' : 'error';
    if (correct) {
      exercise.querySelectorAll('input, button').forEach(control => { control.disabled = true; });
    }
  });
}
installBonus('bonus-outgoing', 'Vermögen', 'Schau auf den Absender. Wer muss wem die 72,00 € zahlen?',
  'Richtig. Der Golfclub muss Puttwerk noch 72,00 € zahlen. Dieser Anspruch heißt Forderung und gehört zum Vermögen.');
installBonus('bonus-incoming', 'Schulden', 'Schau auf den Empfänger. Wer muss wem die 48,00 € zahlen?',
  'Richtig. Puttwerk muss dem Lieferanten noch 48,00 € zahlen. Der offene Betrag gehört zu den Schulden.');
snow();
showIntro();
