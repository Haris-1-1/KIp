// Use a fresh, isolated headless Edge profile; never connect to a personal browser.
// Serve dist on 8087, start Edge with --remote-debugging-port=9228, then run this file.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { QUESTIONS } from '../src/features/learning/questions.ts';

const appUrl = 'http://127.0.0.1:8087';
const output = new URL('../nachweise/theme-redesign/', import.meta.url);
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
    const targets = [...document.querySelectorAll('[role="button"],[role="tab"],input')];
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
async function settings() { await click('Mehr, Einstellungen', 'tab'); }
async function module(label) { await click('Module entdecken', 'tab'); await click(`${label} öffnen`); }
async function mode(value) { await settings(); await click(value); }
const bodyBackground = `getComputedStyle(document.body).backgroundColor`;
const themeKey = '@ummah-os/theme-preference:v1';
const selected = (label) => `document.querySelector('[aria-label="${label}"]')?.getAttribute('aria-pressed') === 'true'`;

async function keyPress(key, code, virtualKey) {
  const params = { key, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...params });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...params });
}

async function tabTo(selector) {
  for (let step = 0; step < 150; step++) {
    await keyPress('Tab', 'Tab', 9);
    if (await evaluate(`document.activeElement?.matches(${JSON.stringify(selector)})`)) return;
  }
  throw new Error(`Not reachable with Tab: ${selector}`);
}

async function focusCapture(name, appearance) {
  await until(`getComputedStyle(document.activeElement).outlineWidth === '2px'
    && getComputedStyle(document.activeElement).outlineOffset === '3px'
    && getComputedStyle(document.activeElement).outlineStyle !== 'none'`);
  const focus = await evaluate(`(() => {
    const element = document.activeElement;
    const style = getComputedStyle(element);
    return { name: element.getAttribute('aria-label'), color: style.outlineColor };
  })()`);
  assert.equal(focus.color, appearance === 'light' ? 'rgb(47, 112, 87)' : 'rgb(143, 240, 194)');
  const file = `${appearance}-keyboard-${name}-320.png`;
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(file, output), Buffer.from(shot.data, 'base64'));
  report.keyboard.push({ file, ...focus });
}

async function verifyKeyboardNavigation(appearance) {
  await viewport(320);
  const tabs = await evaluate(`[...document.querySelectorAll('[role="tab"]')].map(element => ({
    visible: element.textContent.trim(), name: element.getAttribute('aria-label')
  }))`);
  for (const tab of tabs) assert.ok(tab.name.includes(tab.visible), `Visible label missing from accessible name: ${tab.visible}`);

  await tabTo('[aria-label^="Standort "]');
  await focusCapture('location', appearance);
  await evaluate('void (window.previousKeyboardControl = document.activeElement)');
  await keyPress('Tab', 'Tab', 9);
  await until(`getComputedStyle(window.previousKeyboardControl).outlineWidth !== '2px'`);
  await tabTo('[role="tab"][aria-label="Module entdecken"]');
  await keyPress('Enter', 'Enter', 13);
  await until(hasText('Was tut dir heute gut?'));
  await until(`document.activeElement.getAttribute('aria-selected') === 'true'`);
  await tabTo('[role="tab"][aria-label="Mehr, Einstellungen"]');
  await focusCapture('settings-tab', appearance);
  await keyPress(' ', 'Space', 32);
  await until(hasText('So passt es zu dir.'));

  const tree = await send('Accessibility.getFullAXTree');
  const summaryName = await evaluate(`document.querySelector('[aria-label^="Deine Stadt öffnen. "]').getAttribute('aria-label')`);
  assert.ok(summaryName.includes('Zürich') && summaryName.includes('offline berechnet'));
  assert.ok(tree.nodes.some(node => !node.ignored && node.role?.value === 'button' && node.name?.value === summaryName),
    'Settings summary must appear in the browser accessibility tree');

  await tabTo('[aria-label^="Deine Stadt öffnen. "]');
  await focusCapture('city-section', appearance);
  await keyPress('Enter', 'Enter', 13);
  await until(`document.activeElement.getAttribute('aria-expanded') === 'true'`);
  await until(hasText('Stadt speichern'));
  await keyPress(' ', 'Space', 32);
  await until(`!${hasText('Stadt speichern')}`);
  assert.notEqual(await evaluate(`document.activeElement.getAttribute('aria-expanded')`), 'true');
  await evaluate('delete window.previousKeyboardControl');
}

async function verifyStorageRecovery() {
  await mode('Hell');
  await until(`localStorage.getItem(${JSON.stringify(themeKey)}) === 'light'`);
  await evaluate(`window.originalThemeSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === ${JSON.stringify(themeKey)}) throw new Error('Simulated theme write failure');
      return window.originalThemeSetItem.call(this, key, value);
    }`);
  try {
    await click('Dunkel');
    await until(hasText('Die Darstellung konnte nicht dauerhaft gespeichert werden.'));
    await until(selected('Hell'));
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(themeKey)})`), 'light');
    await until(`${bodyBackground} === 'rgb(247, 245, 239)'`);
    report.resilience.writeFailureRollback = true;
  } finally {
    await evaluate('Storage.prototype.setItem = window.originalThemeSetItem; delete window.originalThemeSetItem');
  }
  await click('Dunkel');
  await until(selected('Dunkel'));
  await until(`localStorage.getItem(${JSON.stringify(themeKey)}) === 'dark'`);
  assert.equal(await evaluate(hasText('Die Darstellung konnte nicht dauerhaft gespeichert werden.')), false);
  report.resilience.writeRetry = true;

  const injection = await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function(key) {
      if (key === ${JSON.stringify(themeKey)}) throw new Error('Simulated theme read failure');
      return original.call(this, key);
    };
    window.readStoredThemeForTest = () => original.call(localStorage, ${JSON.stringify(themeKey)});
  ` });
  try {
    await send('Page.reload', { ignoreCache: true });
    await until(hasText('Fokus starten'));
    await settings();
    await until(hasText('Die Darstellungseinstellung konnte nicht geladen werden.'));
    await until(selected('System'));
    assert.equal(await evaluate('window.readStoredThemeForTest()'), 'dark', 'Read failure must not overwrite saved preference');
    await click('Hell');
    await until(selected('Hell'));
    await until(`window.readStoredThemeForTest() === 'light'`);
    assert.equal(await evaluate(hasText('Die Darstellungseinstellung konnte nicht geladen werden.')), false);
    report.resilience.readFailureAndExplicitRecovery = true;
  } finally {
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
    await send('Page.reload', { ignoreCache: true });
    await until(hasText('Fokus starten'));
  }
}

try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url: appUrl });
  await until(hasText('Fokus starten'));
  await verifyStorageRecovery();
  await settings();
  await click('System');
  await until(`${bodyBackground} === 'rgb(247, 245, 239)'`);
  report.system.light = true;
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await until(`${bodyBackground} === 'rgb(9, 19, 15)'`);
  report.system.dark = true;

  for (const [appearance, label, background] of [['light', 'Hell', 'rgb(247, 245, 239)'], ['dark', 'Dunkel', 'rgb(9, 19, 15)']]) {
    await mode(label);
    await until(`${bodyBackground} === ${JSON.stringify(background)}`);
    await send('Page.reload', { ignoreCache: true });
    await until(hasText('Fokus starten'));
    await until(`${bodyBackground} === ${JSON.stringify(background)}`);
    await settings();
    assert.equal(await evaluate(`document.querySelector('[aria-label="${label}"]')?.getAttribute('aria-pressed')`), 'true', await evaluate(`document.querySelector('[aria-label="${label}"]')?.outerHTML`));
    report.persistence[appearance] = true;
    await verifyKeyboardNavigation(appearance);
    await settings();
    await capture('settings', appearance);
    await click('Deine Stadt öffnen');
    await capture('settings-input', appearance, [320, 390], 'Stadt speichern');
    await click('Heute', 'tab');
    await capture('dashboard', appearance);
    await click('Fokus', 'tab');
    await capture('focus', appearance);
    await capture('statistics', appearance, [320, 390], 'Deine Fokus-Aktivität');
    await click('Module entdecken', 'tab');
    await capture('modules', appearance);
    await module('Islamic Learning');
    await capture('learning', appearance);
    await capture('paths', appearance, [320, 390], 'LERNPFADE');
    await prefixClick('Grundlagen ·');
    await capture('quiz', appearance, [320, 390], 'FRAGE 1 VON');
    const questions = QUESTIONS.filter(q => q.category === 'Grundlagen');
    // Choose by the existing content data; exercises real persisted learning flow only in the isolated test profile.
    await click(questions[0].options[questions[0].correctIndex]);
    await until(hasText('Richtig.'));
    await capture('feedback-correct', appearance, [320, 390], 'Richtig.');
    await click('Nächste Frage');
    await click(questions[1].options[(questions[1].correctIndex + 1) % questions[1].options.length]);
    await until(hasText('Diese Antwort stimmt nicht.'));
    await capture('feedback-retry', appearance, [320, 390], 'Diese Antwort stimmt nicht.');
    await module('Dein Charakter');
    await capture('character', appearance);
    await capture('looks', appearance, [320, 390], 'DEINE SAMMLUNG');
    await prefixClick('Meilensteine,');
    await capture('achievements', appearance, [320, 390], 'Deine Meilensteine');
    await module('Knowledge');
    await capture('knowledge', appearance);
    await module('Ramadan');
    await capture('ramadan', appearance);
    await module('Mosque & Jumuah');
    await capture('mosques', appearance);
  }
  await mode('System');
  await send('Page.reload', { ignoreCache: true });
  await until(hasText('Fokus starten'));
  await until(`${bodyBackground} === 'rgb(9, 19, 15)'`);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await until(`${bodyBackground} === 'rgb(247, 245, 239)'`);
  report.system.persistedAndReactive = true;
  assert.deepEqual(errors, [], 'Unhandled browser errors');
  console.log(JSON.stringify({ captures: report.captures.length, keyboardCaptures: report.keyboard.length, persistence: report.persistence, resilience: report.resilience, system: report.system, runtimeErrors: errors }, null, 2));
} finally {
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
  socket.close();
  await fetch(`http://127.0.0.1:9228/json/close/${target.id}`).catch(() => undefined);
}
