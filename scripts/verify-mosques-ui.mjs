// Run only against an isolated Edge profile: port 9224, exported dist on port 8083.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const appUrl = 'http://127.0.0.1:8083';
const key = 'ummah-os.mosque-favorites.v1';
const output = new URL('../nachweise/', import.meta.url);
const targets = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const target = targets.find((item) => item.type === 'page' && item.url.startsWith(appUrl))
  ?? await (await fetch(`http://127.0.0.1:9224/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json();
assert.ok(target.webSocketDebuggerUrl, 'Start isolated browser first');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let id = 0;
const pending = new Map();
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  clearTimeout(request.timer);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});
function send(method, params = {}) {
  const requestId = ++id;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(requestId); reject(new Error(`Timeout: ${method}`)); }, 15_000);
    pending.set(requestId, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}
async function until(expression) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}
const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;
async function click(text, role = 'button') {
  await until(`!![...document.querySelectorAll('[role="${role}"]')].find(e => e.textContent.trim() === ${JSON.stringify(text)} && e.getAttribute('aria-disabled') !== 'true')`);
  await evaluate(`[...document.querySelectorAll('[role="${role}"]')].find(e => e.textContent.trim() === ${JSON.stringify(text)}).click()`);
}
async function search(text) {
  await evaluate(`(() => {
    const input = document.querySelector('input[aria-label="Moscheen suchen"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(text)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}
async function openModule() {
  await until(hasText('Heute'));
  await click('Module', 'tab');
  await click('Mosque & Jumuah öffnen');
  await until(hasText('DEINE GEMEINSCHAFT VOR ORT'));
}
async function screenshot(name) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(name, output), Buffer.from(shot.data, 'base64'));
}
async function noOverflow() {
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth &&
    ![...document.querySelectorAll('input,[role="button"]')].some(e => e.getBoundingClientRect().right > innerWidth + 1)`), true);
}
try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: appUrl });
  await until(hasText('Heute'));
  // Only this task's own key is touched, never all app settings or learning data.
  await evaluate(`localStorage.removeItem(${JSON.stringify(key)})`);
  await send('Page.reload');
  await openModule();
  await until(hasText('6 EINTRÄGE'));
  await until(hasText('6 Einträgen in 6 Orten'));
  await noOverflow();
  await screenshot('mosques-mobile.png');
  await click('Nur Favoriten');
  await until(hasText('Noch keine Favoriten gespeichert.'));
  await click('Alle Einträge zeigen');
  await click('GE');
  await until(hasText('1 EINTRAG'));
  assert.equal(await evaluate(hasText('Moschee im Haus der Religionen')), false);
  await click('Alle Kantone');
  await search('Genf');
  await until(hasText('1 EINTRAG'));
  await until(hasText('Mosquée Genève-Nations (CCISG)'));
  await click('Als Favorit speichern');
  await until(hasText('Favorit entfernen'));
  await send('Page.reload');
  await openModule();
  await click('Nur Favoriten');
  await until(hasText('1 EINTRAG'));
  await until(hasText('Favorit entfernen'));
  await evaluate(`[...document.querySelectorAll('*')].find(e => e.textContent === 'Mosquée Genève-Nations (CCISG)')?.scrollIntoView({ block: 'start' })`);
  await screenshot('mosques-favorite-mobile.png');
  await noOverflow();
  await click('Favorit entfernen');
  await until(hasText('Noch keine Favoriten gespeichert.'));
  await click('Alle Einträge zeigen');
  await search('keine-solche-moschee');
  await until(hasText('Keine Moschee für diese Auswahl.'));
  await screenshot('mosques-empty-mobile.png');
  await click('Alle Einträge zeigen');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await evaluate(`document.querySelector('input[aria-label="Moscheen suchen"]').scrollIntoView({ block: 'start' })`);
  await screenshot('mosques-desktop.png');
  await noOverflow();
  // Simulate quota/storage failure: UI must not claim a favorite was saved.
  await evaluate(`window.originalSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function(k,v) { if(k === ${JSON.stringify(key)}) throw new Error('test quota'); return window.originalSetItem.call(this,k,v); }`);
  await click('Als Favorit speichern');
  await until(hasText('Die Änderung konnte nicht gespeichert werden.'));
  assert.equal(await evaluate(hasText('Favorit entfernen')), false);
  await evaluate('Storage.prototype.setItem = window.originalSetItem');
  // Corrupt stored data stays intact and favorite controls remain disabled.
  await evaluate(`localStorage.setItem(${JSON.stringify(key)}, 'invalid-json')`);
  await send('Page.reload');
  await openModule();
  await until(hasText('Favoriten konnten nicht geladen werden.'));
  assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(key)})`), 'invalid-json');
  assert.equal(await evaluate(`(() => {
    const controls = [...document.querySelectorAll('[role="button"]')].filter(e => e.textContent === 'Favoriten derzeit gesperrt');
    return controls.length === 6 && controls.every(e => e.getAttribute('aria-disabled') === 'true');
  })()`), true);
  await evaluate(`localStorage.removeItem(${JSON.stringify(key)})`);
  console.log(JSON.stringify({ search: true, canton: true, emptyStates: true, favoriteReload: true,
    favoriteRemoval: true, storageFailure: true, corruptStoragePreserved: true, mobileAndDesktop: true }, null, 2));
} finally {
  socket.close();
}
