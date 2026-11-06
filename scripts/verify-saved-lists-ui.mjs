// Serve dist on 8083 and use a fresh isolated headless Edge profile on 9224.
// Never run against a personal browser profile: this test changes two storage keys.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const appUrl = 'http://127.0.0.1:8083';
const output = new URL('../nachweise/saved-lists/', import.meta.url);
const target = await (await fetch(`http://127.0.0.1:9224/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let sequence = 0;
const pending = new Map();
const runtimeErrors = [];
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails);
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  clearTimeout(request.timer);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
});
function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;
const buttons = (label, role = 'button') => `[...document.querySelectorAll('[role="${role}"]')].filter(e => e.textContent.trim() === ${JSON.stringify(label)})`;
async function until(expression) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await evaluate(expression)) return;
    await sleep(100);
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}
async function click(label, role = 'button') {
  const expression = `${buttons(label, role)}.find(e => e.getAttribute('aria-disabled') !== 'true')`;
  await until(`!!(${expression})`);
  await evaluate(`(${expression}).click()`);
}
async function openModule(config) {
  await until(`${buttons('Module', 'tab')}.length === 1`);
  await click('Module', 'tab');
  await click(config.module);
  await until(`(${hasText(config.title)}) || !!document.querySelector('input[aria-label="${config.title}"]')`);
}
async function capture(name, text) {
  await evaluate(`[...document.querySelectorAll('*')].reverse().find(e => e.textContent.includes(${JSON.stringify(text)}))?.scrollIntoView({ block: 'center' })`);
  await sleep(150);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, `${name}: overflow`);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(`${name}.png`, output), Buffer.from(shot.data, 'base64'));
}
const cases = [
  { name: 'favorites', key: 'ummah-os.mosque-favorites.v1', id: 'ch-be-europaplatz',
    module: 'Mosque & Jumuah öffnen', title: 'DEINE GEMEINSCHAFT VOR ORT',
    retry: 'Favoriten erneut laden', loadError: 'Favoriten konnten nicht geladen werden.',
    saveError: 'Die Änderung konnte nicht gespeichert werden.',
    add: 'Als Favorit speichern', remove: 'Favorit entfernen', filter: 'Nur Favoriten', loading: 'Favoriten werden geladen …' },
  { name: 'bookmarks', key: 'ummah-os.knowledge-bookmarks.v1', id: 'fatiha',
    module: 'Knowledge öffnen', title: 'Wissensquellen suchen',
    retry: 'Lesezeichen erneut laden', loadError: 'Lesezeichen konnten nicht geladen werden.',
    saveError: 'Das Lesezeichen konnte nicht lokal gespeichert werden.',
    add: 'Als Lesezeichen speichern', remove: 'Lesezeichen entfernen', filter: 'Nur Lesezeichen', loading: 'Lesezeichen werden geladen …' },
];
const report = { cases: [], runtimeErrors };
try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 760, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: appUrl });
  await until(`${buttons('Module', 'tab')}.length === 1`);
  for (const config of cases) {
    const key = JSON.stringify(config.key);
    const original = JSON.stringify({ version: 1, ids: [config.id] });
    await evaluate(`localStorage.setItem(${key}, ${JSON.stringify(original)})`);
    const injection = await send('Page.addScriptToEvaluateOnNewDocument', { source: `
      window.savedListGetItem = Storage.prototype.getItem;
      window.savedListReadBlocked = true;
      Storage.prototype.getItem = function(k) {
        if (k === ${key} && window.savedListReadBlocked) throw new Error('simulated read failure');
        return window.savedListGetItem.call(this, k);
      };` });
    await send('Page.reload');
    await openModule(config);
    await until(hasText(config.loadError));
    assert.equal(await evaluate(`window.savedListGetItem.call(localStorage, ${key})`), original);
    assert.equal(await evaluate(`${buttons(config.filter)}.length === 1 && ${buttons(config.filter)}[0].getAttribute('aria-disabled') === 'true'`), true);
    assert.equal(await evaluate(hasText(config.loading)), false, 'Error must not claim loading');
    await capture(`${config.name}-read-error`, config.retry);
    await evaluate('window.savedListReadBlocked = false');
    await click(config.retry);
    await until(`!!${buttons(config.remove)}.find(e => e.getAttribute('aria-disabled') !== 'true')`);
    assert.equal(await evaluate(hasText(config.loadError)), false);
    assert.equal(await evaluate(`localStorage.getItem(${key})`), original);
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });

    await evaluate(`window.savedListSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k,v) {
        if (k === ${key}) throw new Error('simulated write failure');
        return window.savedListSetItem.call(this,k,v);
      };`);
    await click(config.remove);
    await until(hasText(config.saveError));
    assert.equal(await evaluate(`${buttons(config.remove)}.length`), 1);
    assert.equal(await evaluate(`localStorage.getItem(${key})`), original);
    await capture(`${config.name}-write-error`, config.saveError);
    await evaluate('Storage.prototype.setItem = window.savedListSetItem');
    await click(config.remove);
    await until(`!(${hasText(config.saveError)}) && ${buttons(config.remove)}.length === 0`);
    assert.deepEqual(JSON.parse(await evaluate(`localStorage.getItem(${key})`)).ids, []);
    await click(config.add);
    await until(`${buttons(config.remove)}.length === 1`);
    const added = await evaluate(`localStorage.getItem(${key})`);
    assert.equal(JSON.parse(added).ids.length, 1);
    await send('Page.reload');
    await openModule(config);
    await until(`${buttons(config.remove)}.length === 1`);
    assert.equal(await evaluate(`localStorage.getItem(${key})`), added);
    await capture(`${config.name}-recovered`, config.remove);

    await evaluate(`localStorage.setItem(${key}, 'invalid-json')`);
    await send('Page.reload');
    await openModule(config);
    await until(hasText(config.loadError));
    await click(config.retry);
    await until(hasText(config.loadError));
    assert.equal(await evaluate(`localStorage.getItem(${key})`), 'invalid-json');
    assert.equal(await evaluate(`${buttons(config.add)}.length + ${buttons(config.remove)}.length`), 0);
    // Test-only external repair: the application must not erase corrupt data on retry.
    await evaluate(`localStorage.setItem(${key}, ${JSON.stringify(original)})`);
    await click(config.retry);
    await until(`${buttons(config.remove)}.length === 1`);
    report.cases.push({ name: config.name, readRetry: true, failedRemovalPreserved: true,
      writeRetry: true, reloadPersistence: true, corruptRetryPreserved: true, recovery: true });
    await evaluate(`localStorage.removeItem(${key})`);
  }
  assert.deepEqual(runtimeErrors, []);
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await send('Page.close').catch(() => {});
  socket.close();
}
