import { mkdir, writeFile } from 'node:fs/promises';

const cdpPort = 9224;
const baseUrl = `http://127.0.0.1:${cdpPort}`;
const appUrl = 'http://localhost:8082';
const outputDir = new URL('../nachweise/', import.meta.url);

async function retry(task, attempts = 120) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw lastError;
}

const target = await retry(async () => {
  const response = await fetch(`${baseUrl}/json/list`);
  if (!response.ok) throw new Error(`CDP target list failed: ${response.status}`);
  const targets = await response.json();
  const existing = targets.find((item) => item.type === 'page' && item.url.startsWith(appUrl));
  if (existing) return existing;
  const created = await fetch(`${baseUrl}/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' });
  if (!created.ok) throw new Error(`CDP target failed: ${created.status}`);
  return created.json();
});

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message));
  else resolve(message.result);
});

function send(method, params = {}) {
  const id = nextId;
  nextId += 1;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}

async function waitForText(text) {
  try {
    await retry(async () => {
      const body = await evaluate('document.body?.innerText ?? ""');
      if (!body.includes(text)) throw new Error(`Text not ready: ${text}`);
    });
  } catch (error) {
    const body = await evaluate('document.body?.innerText ?? ""');
    const html = await evaluate('document.body?.innerHTML ?? ""');
    console.error(JSON.stringify({ expectedText: text, body, html: html.slice(0, 1000) }, null, 2));
    throw error;
  }
}

async function clickByText(text, role = 'button') {
  const clicked = await evaluate(`(() => {
    const match = [...document.querySelectorAll('[role=${JSON.stringify(role)}]')]
      .find((element) => element.textContent?.trim() === ${JSON.stringify(text)});
    if (!match) return false;
    match.click();
    return true;
  })()`);
  if (!clicked) throw new Error(`Control not found: ${text}`);
  await new Promise((resolve) => setTimeout(resolve, 300));
}

async function capture(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(name, outputDir), Buffer.from(result.data, 'base64'));
}

async function metrics() {
  return evaluate(`({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    clientHeight: document.documentElement.clientHeight,
    scrollHeight: document.documentElement.scrollHeight
  })`);
}

await mkdir(outputDir, { recursive: true });
await send('Page.enable');
await send('Runtime.enable');
await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
});
await send('Page.navigate', { url: appUrl });
await waitForText('Dashboard');
const initialDashboard = await evaluate('document.body.innerText');

await clickByText('SalahLock', 'tab');
await waitForText('Deine Fokus-Aktivität');
const focusInitial = await evaluate('document.body.innerText');
await capture('focus-statistics-mobile.png');
const focusMobileMetrics = await metrics();

await clickByText('Fokus-Timer starten');
await clickByText('Timer vorzeitig beenden');
await waitForText('1 vorzeitig beendet');
await clickByText('Fokus-Timer starten');
await clickByText('Eine Stunde pausieren');
await waitForText('1 pausiert');
await clickByText('Pause aufheben');
const focusInteraction = await evaluate('document.body.innerText');
await capture('focus-statistics-interaction-mobile.png');

await clickByText('Mehr', 'tab');
await waitForText('Berechnungsmethode');
await clickByText('Egyptian');
await waitForText('Egyptian General Authority');
const methodAfterChange = await evaluate('document.body.innerText');
await capture('prayer-method-egyptian-mobile.png');
const settingsMobileMetrics = await metrics();

await send('Page.reload', { ignoreCache: true });
await waitForText('Dashboard');
await clickByText('Mehr', 'tab');
await waitForText('Egyptian General Authority');
const persistedBody = await evaluate('document.body.innerText');
await clickByText('Dashboard', 'tab');
await waitForText('HEUTE · BERECHNETE ZEITEN');
const egyptianDashboard = await evaluate('document.body.innerText');
await capture('prayer-method-egyptian-dashboard-mobile.png');
await clickByText('Mehr', 'tab');
await waitForText('Egyptian General Authority');

await send('Emulation.setDeviceMetricsOverride', {
  width: 1280,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
});
await new Promise((resolve) => setTimeout(resolve, 300));
await capture('prayer-method-egyptian-desktop.png');
const settingsDesktopMetrics = await metrics();

function prayerTimes(body) {
  const section = body.split('HEUTE · BERECHNETE ZEITEN')[1] ?? '';
  return Object.fromEntries([...section.matchAll(/(Fajr|Dhuhr|Asr|Maghrib|Isha)\n(\d{2}:\d{2})/g)]
    .map((match) => [match[1], match[2]]));
}

const mwlTimes = prayerTimes(initialDashboard);
const egyptianTimes = prayerTimes(egyptianDashboard);

const summary = {
  focusCardVisible: focusInitial.includes('Deine Fokus-Aktivität'),
  focusInteractionRecorded: focusInteraction.includes('1 vorzeitig beendet') && focusInteraction.includes('1 pausiert'),
  pauseWasReleased: focusInteraction.includes('Eine Stunde pausieren'),
  methodDetailsVisible: methodAfterChange.includes('Fajr 19.5°') && methodAfterChange.includes('Isha 17.5°'),
  methodPersistedAfterReload: persistedBody.includes('Egyptian General Authority: Fajr 19.5°'),
  prayerTimesChangedWithMethod: mwlTimes.Fajr !== egyptianTimes.Fajr || mwlTimes.Isha !== egyptianTimes.Isha,
  noMobileHorizontalOverflow: focusMobileMetrics.scrollWidth === focusMobileMetrics.clientWidth
    && settingsMobileMetrics.scrollWidth === settingsMobileMetrics.clientWidth,
  noDesktopHorizontalOverflow: settingsDesktopMetrics.scrollWidth === settingsDesktopMetrics.clientWidth,
  prayerTimes: { mwl: mwlTimes, egyptian: egyptianTimes },
  metrics: { focusMobileMetrics, settingsMobileMetrics, settingsDesktopMetrics },
};

console.log(JSON.stringify(summary, null, 2));
socket.close();
