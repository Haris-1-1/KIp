// Local Chromium/CDP verification for the release-readiness accessibility work.
// Serve dist on 8087 and start an isolated Edge instance with CDP on 9229.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const appUrl = process.argv[2] ?? 'http://127.0.0.1:8087';
const cdpUrl = process.argv[3] ?? 'http://127.0.0.1:9229';
const output = new URL('../nachweise/release-readiness/', import.meta.url);
const target = await (await fetch(`${cdpUrl}/json/new?${encodeURIComponent(appUrl)}`, {
  method: 'PUT',
})).json();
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
  const response = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
  return response.result.value;
}

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
async function until(expression) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await evaluate(expression)) return;
    await sleep(120);
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}

function labelledControl(label, role = 'button') {
  return `[...document.querySelectorAll('[role=${JSON.stringify(role)}]')].find((element) =>
    element.getAttribute('aria-label') === ${JSON.stringify(label)}
      || element.textContent.trim() === ${JSON.stringify(label)})`;
}

async function click(label, role = 'button') {
  const candidate = labelledControl(label, role);
  await until(`!!(${candidate})`);
  await evaluate(`(() => { const control = (${candidate}); control.focus(); control.click(); })()`);
  await sleep(180);
}

async function setViewport(width, height, mobile) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await sleep(120);
}

async function capture(file) {
  const screenshot = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  await writeFile(new URL(file, output), Buffer.from(screenshot.data, 'base64'));
}

async function openPrivacyDialog() {
  await click('Einstellungen', 'tab');
  await click('Details zu deinen Daten öffnen');
  await until(`!!document.querySelector('[role="dialog"][aria-label="Details zu deinen Daten"]')`);
  await sleep(100);
}

async function closeWithEscape() {
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27,
  });
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27,
  });
  await until(`!document.querySelector('[role="dialog"]')`);
  await sleep(80);
}

async function applyLargeText(factor) {
  await evaluate(`(() => {
    const factor = ${JSON.stringify(factor)};
    for (const element of document.querySelectorAll('[role="dialog"] *')) {
      if (element.dataset.releaseTextScale === 'true') continue;
      const ownsText = [...element.childNodes]
        .some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (!ownsText) continue;
      const computed = getComputedStyle(element);
      const fontSize = Number.parseFloat(computed.fontSize);
      const lineHeight = Number.parseFloat(computed.lineHeight);
      if (!Number.isFinite(fontSize) || fontSize <= 0) continue;
      element.dataset.releaseTextScale = 'true';
      element.style.fontSize = (fontSize * factor) + 'px';
      if (Number.isFinite(lineHeight)) element.style.lineHeight = (lineHeight * factor) + 'px';
    }
  })()`);
  // Collapsible content remeasures after the text metrics change.
  await sleep(600);
}

async function inspectDialog() {
  return evaluate(`(() => {
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return null;
    const close = dialog.querySelector('[aria-label="Dialog schliessen"]');
    const scroll = [...dialog.querySelectorAll('*')].find((element) => {
      const style = getComputedStyle(element);
      return ['auto', 'scroll'].includes(style.overflowY);
    });
    const targetText = [...dialog.querySelectorAll('*')].reverse().find((element) =>
      element.textContent.includes('Ein konkreter Hoster ist noch nicht festgelegt.'));
    if (scroll && targetText) {
      targetText.scrollIntoView({ block: 'nearest' });
      scroll.scrollTop = scroll.scrollHeight;
    }
    const dialogRect = dialog.getBoundingClientRect();
    const closeRect = close?.getBoundingClientRect();
    const targetRect = targetText?.getBoundingClientRect();
    const scrollRect = scroll?.getBoundingClientRect();
    return {
      innerWidth,
      pageWidth: document.documentElement.scrollWidth,
      dialogWithinViewport: dialogRect.left >= -1 && dialogRect.right <= innerWidth + 1
        && dialogRect.top >= -1 && dialogRect.bottom <= innerHeight + 1,
      closeTouchTarget: closeRect ? { width: closeRect.width, height: closeRect.height } : null,
      scrollable: Boolean(scroll),
      scrollMetrics: scroll ? {
        top: scroll.scrollTop, clientHeight: scroll.clientHeight, scrollHeight: scroll.scrollHeight,
        rectTop: scrollRect.top, rectBottom: scrollRect.bottom,
      } : null,
      targetRect: targetRect ? { top: targetRect.top, bottom: targetRect.bottom, height: targetRect.height } : null,
      lastPrivacyTextReachable: Boolean(targetRect && scrollRect
        && targetRect.bottom >= scrollRect.top - 1 && targetRect.bottom <= scrollRect.bottom + 1),
      focusedLabel: document.activeElement?.getAttribute('aria-label') ?? '',
      controlsOutsideViewport: [...dialog.querySelectorAll('[role="button"],[role="tab"]')]
        .filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1);
        })
        .map((element) => element.getAttribute('aria-label') || element.textContent.trim()),
    };
  })()`);
}

const report = { captures: [], keyboard: {}, runtimeErrors };
async function verifyDialog(name, width, height, mobile, textFactor = 1) {
  await closeWithEscape();
  await setViewport(width, height, mobile);
  await click('Details zu deinen Daten öffnen');
  await until(`!!document.querySelector('[role="dialog"]')`);
  await sleep(100);
  await click('Benachrichtigungen und Webbetrieb');
  if (textFactor !== 1) await applyLargeText(textFactor);
  const result = await inspectDialog();
  const file = `${name}.png`;
  await capture(file);
  report.captures.push({ file, width, height, mobile, textFactor, ...result });
  assert.equal(result.pageWidth, result.innerWidth, `${name}: horizontal page overflow`);
  assert.equal(result.dialogWithinViewport, true, `${name}: dialog outside viewport`);
  assert.ok(result.closeTouchTarget.width >= 44 && result.closeTouchTarget.height >= 44,
    `${name}: close control too small`);
  assert.equal(result.scrollable, true, `${name}: long privacy content is not scrollable`);
  assert.equal(result.lastPrivacyTextReachable, true, `${name}: last privacy text is not reachable`);
  assert.deepEqual(result.controlsOutsideViewport, [], `${name}: control outside viewport`);
}

try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
  await setViewport(390, 844, true);
  await send('Page.navigate', { url: appUrl });
  await until(`document.body.innerText.includes('Mit Lernen starten')`);
  await click('Mit Lernen starten');
  await until(`!!(${labelledControl('Einstellungen', 'tab')})`);
  await openPrivacyDialog();

  const initialFocus = await evaluate(`document.activeElement?.getAttribute('aria-label') ?? ''`);
  assert.equal(initialFocus, 'Dialog schliessen', 'dialog did not receive keyboard focus');
  await closeWithEscape();
  const returnedFocus = await evaluate(`document.activeElement?.getAttribute('aria-label') ?? ''`);
  assert.equal(returnedFocus, 'Details zu deinen Daten öffnen', 'focus did not return to dialog opener');
  report.keyboard = { initialFocus, escapeClosed: true, returnedFocus };

  await click('Details zu deinen Daten öffnen');
  await until(`!!document.querySelector('[role="dialog"]')`);
  await verifyDialog('privacy-320', 320, 720, true);
  await verifyDialog('privacy-390', 390, 844, true);
  await verifyDialog('privacy-desktop', 1280, 900, false);
  // A 1280 px desktop window at 200% browser zoom exposes roughly 640 CSS px.
  await verifyDialog('privacy-desktop-200-percent-zoom', 640, 450, false);
  await verifyDialog('privacy-iphone-large-text-200-percent', 390, 844, true, 2);

  assert.deepEqual(runtimeErrors, [], 'unhandled browser errors');
  console.log(JSON.stringify({
    captures: report.captures.length,
    keyboard: report.keyboard,
    noHorizontalOverflow: true,
    scrollablePrivacyContent: true,
    lastPrivacyTextReachable: true,
    runtimeErrors: runtimeErrors.length,
  }, null, 2));
} finally {
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
  socket.close();
}
