// Isolated visual smoke test for the first-run and learning flow.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { QUESTIONS } from '../src/features/learning/questions.ts';

const cdpUrl = 'http://127.0.0.1:9226';
const appUrl = 'http://127.0.0.1:8085';
const output = new URL('../KIP relevant/03-verstaendnis-und-pruefung/nachweise/', import.meta.url);

async function retry(task, attempts = 80) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try { return await task(); } catch (error) { lastError = error; }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw lastError;
}

const target = await retry(async () => {
  const targets = await (await fetch(`${cdpUrl}/json/list`)).json();
  return targets.find((item) => item.type === 'page' && item.url.startsWith(appUrl))
    ?? (await (await fetch(`${cdpUrl}/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json());
});
assert.ok(target.webSocketDebuggerUrl, 'Isolierter Edge-Browser fehlt.');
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
    const timer = setTimeout(() => reject(new Error(`Timeout: ${method}`)), 20_000);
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
  return retry(async () => {
    const value = await evaluate(expression);
    if (!value) throw new Error(`Condition failed: ${expression}`);
    return value;
  });
}
const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;
async function clickText(text) {
  const expression = `[...document.querySelectorAll('[role="button"],[role="tab"]')].find((element) =>
    element.textContent.trim() === ${JSON.stringify(text)} && element.getAttribute('aria-disabled') !== 'true')`;
  await until(`!!${expression}`);
  await evaluate(`${expression}.click()`);
}
async function clickStartsWith(text) {
  const expression = `[...document.querySelectorAll('[role="button"]')].find((element) =>
    (element.textContent.trim().startsWith(${JSON.stringify(text)})
      || element.getAttribute('aria-label')?.startsWith(${JSON.stringify(text)}))
    && element.getAttribute('aria-disabled') !== 'true')`;
  await until(`!!${expression}`);
  await evaluate(`${expression}.click()`);
}
async function screenshot(name) {
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(name, output), Buffer.from(shot.data, 'base64'));
}
async function noOverflow() {
  assert.equal(await evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1'), true);
}

try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: appUrl });
  await until(hasText('KURZER EINSTIEG'));
  await until(hasText('Keine Standortfreigabe nötig.'));
  await noOverflow();
  await clickText('Bern');
  await screenshot('onboarding-mobile.png');
  await clickText('Mit Lernen starten');
  await until(hasText('Lernpfade'));
  await clickStartsWith('Grundlagen ·');
  await until(hasText('FRAGE 1 VON 4'));
  await evaluate(`[...document.querySelectorAll('*')].find((element) =>
    element.textContent.trim() === 'FRAGE 1 VON 4')?.scrollIntoView({ block: 'start' })`);
  await noOverflow();
  await screenshot('learning-round-mobile.png');

  const questions = QUESTIONS.filter((question) => question.category === 'Grundlagen');
  for (let index = 0; index < questions.length; index += 1) {
    await clickText(questions[index].options[0]);
    await until(hasText('Quelle:'));
    await clickText(index === questions.length - 1 ? 'Ergebnis ansehen' : 'Nächste Frage');
  }
  await until(hasText('zum Wiederholen'));
  await until(hasText('LUMI'));
  await evaluate(`(() => {
    const result = [...document.querySelectorAll('*')].find((element) =>
      /^\d+ richtig, \d+ zum Wiederholen$/u.test(element.textContent.trim()));
    result?.scrollIntoView({ block: 'start' });
  })()`);
  await noOverflow();
  await screenshot('learning-result-mobile.png');

  await clickText('Heute');
  await until(hasText('Deine Schnellzugriffe'));
  await clickStartsWith('Nächstes Gebet');
  await until(hasText('Astronomische Näherung'));
  await clickText('Fokus');
  await until(hasText('Tippe auf die Dauer im Kreis'));
  await clickStartsWith('Fokusdauer');
  await until(hasText('15 min'));
  await noOverflow();
  await screenshot('focus-duration-mobile.png');

  process.stdout.write(JSON.stringify({
    onboarding: true, learningRound: true, resultAndLumi: true,
    prayerDetails: true, directFocusDuration: true, mobileOverflow: false,
  }));
} finally {
  socket.close();
}
