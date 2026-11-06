// Web reflow stress test, not a native Dynamic Type or screen-reader test.
// Serve dist on 8087, start an isolated Edge profile on CDP port 9228, then run this file.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const appUrl = 'http://127.0.0.1:8087';
const output = new URL('../nachweise/large-text/', import.meta.url);
const target = await (await fetch(`http://127.0.0.1:9228/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let id = 0;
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
  const requestId = ++id;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(requestId);
      reject(new Error(`Timeout: ${method}`));
    }, 20_000);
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
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await evaluate(expression)) return;
    await sleep(150);
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}

const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;
async function click(label, role = 'button') {
  const candidate = `[...document.querySelectorAll('[role="${role}"]')].find((element) =>
    (element.getAttribute('aria-label') === ${JSON.stringify(label)} || element.getAttribute('aria-label')?.startsWith(${JSON.stringify(label + '. ')}) || element.textContent.trim() === ${JSON.stringify(label)})
    && element.getAttribute('aria-disabled') !== 'true')`;
  await until(`!!(${candidate})`);
  await evaluate(`(${candidate}).click()`);
  await sleep(220);
}

async function prefixClick(prefix) {
  const candidate = `[...document.querySelectorAll('[role="button"]')].find((element) =>
    element.getAttribute('aria-label')?.startsWith(${JSON.stringify(prefix)}))`;
  await until(`!!(${candidate})`);
  await evaluate(`(${candidate}).click()`);
  await sleep(220);
}

async function applyLargeText() {
  await evaluate(`(() => {
    const factor = 1.5;
    for (const element of document.querySelectorAll('*')) {
      if (element.dataset.largeTextApplied === 'true') continue;
      const ownsText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (!ownsText && !element.matches('input,textarea')) continue;
      const computed = getComputedStyle(element);
      const fontSize = Number.parseFloat(computed.fontSize);
      const lineHeight = Number.parseFloat(computed.lineHeight);
      if (!Number.isFinite(fontSize) || fontSize <= 0) continue;
      element.dataset.largeTextApplied = 'true';
      element.style.fontSize = (fontSize * factor) + 'px';
      if (Number.isFinite(lineHeight)) element.style.lineHeight = (lineHeight * factor) + 'px';
    }
  })()`);
  await sleep(180);
}

async function inspect() {
  return evaluate(`(() => {
    const isVisible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    };
    const label = (element) => (element.getAttribute('aria-label') || element.textContent || element.tagName).trim().slice(0, 100);
    const visibleRect = (element) => {
      const source = element.getBoundingClientRect();
      const result = { left: Math.max(0, source.left), top: Math.max(0, source.top), right: Math.min(innerWidth, source.right), bottom: Math.min(innerHeight, source.bottom) };
      let parent = element.parentElement;
      while (parent) {
        const style = getComputedStyle(parent);
        if (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflow)
          || ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX)
          || ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY)) {
          const bounds = parent.getBoundingClientRect();
          result.left = Math.max(result.left, bounds.left);
          result.top = Math.max(result.top, bounds.top);
          result.right = Math.min(result.right, bounds.right);
          result.bottom = Math.min(result.bottom, bounds.bottom);
        }
        parent = parent.parentElement;
      }
      return result;
    };
    const inHorizontalRail = (element) => {
      let parent = element.parentElement;
      while (parent) {
        const style = getComputedStyle(parent);
        if (parent.scrollWidth > parent.clientWidth + 1 && ['auto', 'scroll'].includes(style.overflowX)) return true;
        parent = parent.parentElement;
      }
      return false;
    };
    const controls = [...document.querySelectorAll('[role="button"],[role="tab"],input')].filter(isVisible);
    const overlaps = [];
    for (let leftIndex = 0; leftIndex < controls.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < controls.length; rightIndex += 1) {
        const left = controls[leftIndex];
        const right = controls[rightIndex];
        if (left.contains(right) || right.contains(left)) continue;
        const a = visibleRect(left);
        const b = visibleRect(right);
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (width > 2 && height > 2) overlaps.push([label(left), label(right)]);
      }
    }
    const clippedText = [...document.querySelectorAll('[data-large-text-applied="true"]')]
      .filter(isVisible)
      .filter((element) => {
        const style = getComputedStyle(element);
        const clips = ['hidden', 'clip'].includes(style.overflow)
          || ['hidden', 'clip'].includes(style.overflowX)
          || ['hidden', 'clip'].includes(style.overflowY);
        return clips && (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1);
      })
      .map(label);
    const textOutsideControl = [...document.querySelectorAll('[data-large-text-applied="true"]')]
      .filter(isVisible)
      .filter((element) => {
        const control = element.closest('[role="button"],[role="tab"]');
        if (!control || control === element) return false;
        const text = element.getBoundingClientRect();
        const bounds = control.getBoundingClientRect();
        return text.left < bounds.left - 1 || text.right > bounds.right + 1
          || text.top < bounds.top - 1 || text.bottom > bounds.bottom + 1;
      })
      .map(label);
    return {
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: innerWidth,
      controlsOutsideViewport: controls
        .filter((element) => !inHorizontalRail(element))
        .filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.left < -1 || rect.right > innerWidth + 1;
        })
        .map(label),
      overlaps,
      clippedText,
      textOutsideControl,
    };
  })()`);
}

const report = { factor: 1.5, viewport: { width: 320, height: 720 }, captures: [], runtimeErrors };
async function capture(name, targetText) {
  await applyLargeText();
  if (targetText) {
    await until(hasText(targetText));
    await evaluate(`[...document.querySelectorAll('*')].reverse().find((element) =>
      element.textContent.includes(${JSON.stringify(targetText)}))?.scrollIntoView({ block: 'center' })`);
    await sleep(100);
  }
  const result = await inspect();
  const file = `${name}-320-150-percent.png`;
  const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(file, output), Buffer.from(screenshot.data, 'base64'));
  report.captures.push({ file, ...result });
  assert.equal(result.pageWidth, result.viewportWidth, `${file}: page overflow`);
  assert.deepEqual(result.controlsOutsideViewport, [], `${file}: controls outside viewport`);
  assert.deepEqual(result.overlaps, [], `${file}: controls overlap`);
  assert.deepEqual(result.clippedText, [], `${file}: clipped text`);
  assert.deepEqual(result.textOutsideControl, [], `${file}: text outside control`);
}

try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 720, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url: appUrl });
  await until(hasText('Fokus starten'));

  await capture('dashboard');
  await click('Fokus', 'tab');
  await capture('focus');
  await click('Module entdecken', 'tab');
  await capture('modules');
  await click('Islamic Learning öffnen');
  await capture('learning', 'LERNPFADE');
  await click('Zur Modulübersicht');
  await click('Dein Charakter öffnen');
  await capture('character', 'DEINE SAMMLUNG');
  await prefixClick('Meilensteine,');
  await capture('achievements', 'Deine Meilensteine');
  await click('Mehr, Einstellungen', 'tab');
  await capture('settings');
  await click('Deine Stadt öffnen');
  await capture('settings-city', 'Stadt speichern');
  await click('Gebets-Benachrichtigungen öffnen');
  await capture('settings-notifications', 'Lege pro Gebet eine Erinnerung vorab');

  assert.deepEqual(runtimeErrors, [], 'Unhandled browser errors');
  console.log(JSON.stringify({
    factor: report.factor,
    viewport: report.viewport,
    captures: report.captures.length,
    noPageOverflow: true,
    noControlsOutsideViewport: true,
    noControlOverlap: true,
    noClippedText: true,
    noTextOutsideControl: true,
    runtimeErrors: runtimeErrors.length,
  }, null, 2));
} finally {
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
  socket.close();
}
