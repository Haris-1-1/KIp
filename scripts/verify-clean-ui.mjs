// Use a fresh, isolated headless Edge profile; never connect to a personal browser.
// Serve dist on 8087, start Edge with --remote-debugging-port=9228, then run this file.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { QUESTIONS } from '../src/features/learning/questions.ts';

const appUrl = 'http://127.0.0.1:8087';
const output = new URL('../nachweise/clean-redesign/', import.meta.url);
const target = await (await fetch(`http://127.0.0.1:9228/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let id = 0;
const pending = new Map();
const errors = [];
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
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
    const timer = setTimeout(() => { pending.delete(requestId); reject(new Error(method)); }, 15000);
    pending.set(requestId, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(expression) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (await evaluate(expression)) return;
    await sleep(150);
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}
const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;
async function click(label, role = 'button') {
  const expression = `[...document.querySelectorAll('[role="${role}"]')].find(e => (e.getAttribute('aria-label') === ${JSON.stringify(label)} || e.getAttribute('aria-label')?.startsWith(${JSON.stringify(label + '. ')}) || e.textContent.trim() === ${JSON.stringify(label)}) && e.getAttribute('aria-disabled') !== 'true')`;
  await until(`!!(${expression})`);
  await evaluate(`(${expression}).click()`);
  await sleep(220);
}
async function prefixClick(prefix) {
  const expression = `[...document.querySelectorAll('[role="button"]')].find(e => e.getAttribute('aria-label')?.startsWith(${JSON.stringify(prefix)}))`;
  await until(`!!(${expression})`);
  await evaluate(`(${expression}).click()`);
  await sleep(220);
}
async function viewport(width) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: width === 320 ? 760 : width === 390 ? 844 : 960, deviceScaleFactor: 1, mobile: width < 600 });
  await sleep(150);
}
async function reveal(text) {
  await until(hasText(text));
  await evaluate(`[...document.querySelectorAll('*')].reverse().find(e => e.textContent.includes(${JSON.stringify(text)}))?.scrollIntoView({block:'center'})`);
  await sleep(100);
}
async function metrics() {
  return evaluate(`(() => {
    const targets = [...document.querySelectorAll('[role="button"],[role="tab"],[role="switch"],input')];
    const inHorizontalRail = e => {
      let p = e.parentElement;
      while(p) { if(p.scrollWidth > p.clientWidth + 1 && ['auto','scroll'].includes(getComputedStyle(p).overflowX)) return true; p = p.parentElement; }
      return false;
    };
    return {
      viewport: innerWidth,
      width: document.documentElement.scrollWidth,
      overflow: targets.filter(e => !inHorizontalRail(e) && (e.getBoundingClientRect().left < -1 || e.getBoundingClientRect().right > innerWidth + 1)).map(e => e.getAttribute('aria-label') || e.textContent),
      smallTargets: targets.filter(e => {const r=e.getBoundingClientRect(); return r.width > 0 && (r.width < 43.5 || r.height < 43.5);}).map(e => ({label:e.getAttribute('aria-label') || e.textContent,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),
      background: getComputedStyle(document.body).backgroundColor,
    };
  })()`);
}
const report = { captures: [], keyboard: [], persistence: {}, resilience: {}, system: {}, runtimeErrors: errors };
async function capture(name, mode, widths = [320, 390, 1280], targetText) {
  for (const width of widths) {
    await viewport(width);
    if (targetText) await reveal(targetText);
    const result = await metrics();
    const file = `${mode}-${name}-${width}.png`;
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(new URL(file, output), Buffer.from(shot.data, 'base64'));
    report.captures.push({ file, ...result });
    assert.equal(result.width, width, `${file}: page overflow`);
    assert.deepEqual(result.overflow, [], `${file}: controls overflow`);
    assert.deepEqual(result.smallTargets, [], `${file}: touch targets < 44`);
  }
  await viewport(390);
}
async function largeText() {
  await evaluate(`(() => { for (const e of document.querySelectorAll('*')) {
    if (e.dataset.large || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(e); const font = parseFloat(s.fontSize); const line = parseFloat(s.lineHeight);
    e.style.fontSize = font * 1.5 + 'px'; if (Number.isFinite(line)) e.style.lineHeight = line * 1.5 + 'px';
    e.dataset.large = 'true';
  } })()`);
  await sleep(300);
}
try {
  await mkdir(output, { recursive: true });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
  await send('Page.navigate', { url: appUrl });
  await until(`${hasText('Was passt heute zu dir?')} || ${hasText('Fokus starten')}`);
  if (await evaluate(hasText('Was passt heute zu dir?'))) await click('Mit Lernen starten');
  for (const mode of ['light', 'dark']) {
    await evaluate(`document.querySelectorAll('[data-large]').forEach(e => { e.style.removeProperty('font-size'); e.style.removeProperty('line-height'); delete e.dataset.large; })`);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode },
      { name: 'prefers-reduced-motion', value: mode === 'light' ? 'reduce' : 'no-preference' }] });
    await click('Heute', 'tab'); await capture('dashboard', mode);
    await click('Einstellungen', 'tab'); await click(mode === 'light' ? 'Hell' : 'Dunkel');
    await capture('settings', mode);
    await prefixClick('Stadt öffnen'); await capture('city-open', mode, [320, 390], 'Schweizer Schnellauswahl');
    await click(mode === 'light' ? 'Bern' : 'Basel'); await prefixClick('Stadt schliessen');
    assert.equal(await evaluate(hasText('Stadt speichern')), false);
    await prefixClick('Gebetserinnerungen öffnen');
    await capture('reminders', mode, [320, 390], 'Fajr');
    await prefixClick('Gebetserinnerungen schliessen');
    await click('Fokus', 'tab'); await click('25 min');
    await capture('focus', mode);
    await click('Fokus starten'); await until(hasText('Timer pausieren'));
    await click('Timer pausieren'); await until(hasText('Timer fortsetzen'));
    await capture('focus-paused', mode, [390]);
    await click('Timer fortsetzen'); await click('Timer vorzeitig beenden');
    await until(hasText('Fokus starten'));
    await click('Entdecken', 'tab'); await capture('discover', mode);
    for (const tab of ['Einstellungen', 'Fokus', 'Entdecken']) {
      await click(tab, 'tab'); await largeText();
      await capture(`${tab}-large`, mode, [320, 390, 1280]);
    }
  }
  await click('Entdecken', 'tab');
  await click(await evaluate(hasText('Weiterlernen')) ? 'Weiterlernen' : 'Lernen starten');
  await until(hasText('Frage des Tages'));
  const visibleText = await evaluate('document.body.innerText');
  const question = QUESTIONS.find(q => visibleText.includes(q.prompt));
  assert.ok(question, 'Real daily question is present');
  await click(question.options[question.correctIndex]);
  await until(hasText('Richtig.'));
  await capture('learning-feedback', 'dark', [320, 390], 'Richtig.');
  await click('Entdecken', 'tab');
  await until(hasText('Weiterlernen'));
  await capture('learning-progress', 'dark', [390]);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ captures: report.captures.length, runtimeErrors: errors, interactions: 'city, disclosures, presets, start, pause, resume, end, navigation' }));
} finally {
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
  socket.close(); await fetch(`http://127.0.0.1:9228/json/close/${target.id}`).catch(() => undefined);
}
