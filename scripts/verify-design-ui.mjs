// Run against an isolated Edge profile on CDP port 9226 and the exported app on port 8085.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const cdpUrl = 'http://127.0.0.1:9226';
const appUrl = 'http://127.0.0.1:8085';
const output = new URL('../nachweise/', import.meta.url);

async function retry(task, attempts = 120) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try { return await task(); }
    catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw lastError;
}

const target = await retry(async () => {
  const targets = await (await fetch(`${cdpUrl}/json/list`)).json();
  const existing = targets.find((item) => item.type === 'page' && item.url.startsWith(appUrl));
  if (existing) return existing;
  return (await fetch(`${cdpUrl}/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json();
});
assert.ok(target.webSocketDebuggerUrl, 'Isolierten Edge-Browser zuerst starten.');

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
    const timer = setTimeout(() => {
      pending.delete(requestId);
      reject(new Error(`Timeout: ${method}`));
    }, 30_000);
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
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}

const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;

async function clickLabel(label, role = 'button') {
  const expression = `!![...document.querySelectorAll('[role="${role}"]')].find((element) =>
    (element.getAttribute('aria-label') === ${JSON.stringify(label)} || element.getAttribute('aria-label')?.startsWith(${JSON.stringify(label + '. ')}) || element.textContent.trim() === ${JSON.stringify(label)})
    && element.getAttribute('aria-disabled') !== 'true')`;
  await until(expression);
  await evaluate(`[...document.querySelectorAll('[role="${role}"]')].find((element) =>
    (element.getAttribute('aria-label') === ${JSON.stringify(label)} || element.getAttribute('aria-label')?.startsWith(${JSON.stringify(label + '. ')}) || element.textContent.trim() === ${JSON.stringify(label)})).click()`);
}

async function fill(label, value) {
  await until(`!!document.querySelector('input[aria-label=${JSON.stringify(label)}]')`);
  await evaluate(`(() => {
    const input = document.querySelector('input[aria-label=${JSON.stringify(label)}]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}

async function screenshot(name) {
  const shot = await retry(() => send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }), 3);
  await writeFile(new URL(name, output), Buffer.from(shot.data, 'base64'));
}

async function assertNoHorizontalOverflow() {
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= document.documentElement.clientWidth
    && ![...document.querySelectorAll('input,[role="button"],[role="tab"]')]
      .some((element) => {
        let parent = element.parentElement;
        let intentionallyHorizontal = false;
        while (parent) {
          if (parent.scrollWidth > parent.clientWidth + 1
            && ['auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) {
            intentionallyHorizontal = true;
            break;
          }
          parent = parent.parentElement;
        }
        return !intentionallyHorizontal && (element.getBoundingClientRect().right > innerWidth + 1
          || element.getBoundingClientRect().left < -1);
      })`), true);
}

const scrollerExpression = `(() => {
  const candidates = [document.scrollingElement, ...document.querySelectorAll('*')].filter(Boolean);
  const element = candidates.find((item) => item.scrollHeight > item.clientHeight + 100
    && ['auto', 'scroll'].includes(getComputedStyle(item).overflowY));
  return element ?? document.scrollingElement;
})()`;

async function scrollDown() {
  return evaluate(`(() => { const element = ${scrollerExpression}; element.scrollTop = element.scrollHeight; return element.scrollTop; })()`);
}

async function scrollTop() {
  return evaluate(`(() => { const element = ${scrollerExpression}; return element.scrollTop; })()`);
}

try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: appUrl });
  await until(hasText('Dashboard'));
  await assertNoHorizontalOverflow();
  await screenshot('dashboard-mobile.png');

  await clickLabel('Module', 'tab');
  await until(hasText('10 Module · Alle Bereiche'));
  await assertNoHorizontalOverflow();
  assert.equal(await evaluate(`['Verfügbare Module', 'Geplante Module'].every((label) => {
    const rail = document.querySelector('[aria-label="' + label + '"]');
    return rail && rail.scrollWidth > rail.clientWidth;
  }) && !!document.querySelector('[aria-label="Modulkategorie auswählen"]')`), true);
  await screenshot('modules-overview-mobile.png');

  for (const [label, expected] of [
    ['Wissen', '3 Module · WISSEN'],
    ['Schweiz', '2 Module · SCHWEIZ'],
    ['Alltag', '3 Module · ALLTAG'],
    ['Verbindung', '2 Module · VERBINDUNG'],
    ['Alle Bereiche', '10 Module · Alle Bereiche'],
  ]) {
    await clickLabel(label);
    await until(hasText(expected));
  }
  assert.equal(await evaluate(hasText('Schon entdecken')), true);
  assert.equal(await evaluate(hasText('Das kommt später')), true);
  assert.equal(await evaluate(hasText('Noch nicht nutzbar · geplanter Umfang')), true);
  assert.equal(await evaluate(`document.querySelectorAll('[aria-label="Vorschau ansehen"]').length`), 5);

  await clickLabel('Dein Charakter öffnen');
  await until(hasText('DEINE SAMMLUNG'));
  await until(hasText('Form'));
  await assertNoHorizontalOverflow();
  assert.equal(await evaluate(`document.querySelector('[aria-label="Form-Looks, horizontal wischbar"]')?.scrollWidth
    > document.querySelector('[aria-label="Form-Looks, horizontal wischbar"]')?.clientWidth`), true);
  assert.equal(await evaluate(`!![...document.querySelectorAll('[role="button"]')]
    .find((element) => element.getAttribute('aria-label')?.includes('Sammlung öffnen'))`), true);
  await screenshot('companion-studio-mobile.png');
  await evaluate(`[...document.querySelectorAll('*')]
    .find((element) => element.textContent === 'DEINE SAMMLUNG')
    .scrollIntoView({ block: 'start' })`);
  await screenshot('companion-collection-mobile.png');
  await evaluate(`[...document.querySelectorAll('*')]
    .find((element) => element.textContent === 'Deine Meilensteine')
    .scrollIntoView({ block: 'center' })`);
  await screenshot('achievements-compact-mobile.png');
  await evaluate(`[...document.querySelectorAll('*')]
    .find((element) => element.textContent === 'DEINE SAMMLUNG')
    .scrollIntoView({ block: 'start' })`);

  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 720, deviceScaleFactor: 1, mobile: true });
  await new Promise((resolve) => setTimeout(resolve, 300));
  await assertNoHorizontalOverflow();
  assert.equal(await evaluate(`document.querySelectorAll('[role="tab"]').length >= 8`), true);
  await screenshot('companion-collection-320.png');

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await new Promise((resolve) => setTimeout(resolve, 300));
  await clickLabel('Zur Modulübersicht');
  await until(hasText('Was tut dir heute gut?'));
  await until(`(${scrollerExpression}).scrollTop < 5`);

  await clickLabel('Islamic Learning öffnen');
  await until(hasText('LERNPFADE'));
  assert.equal(await evaluate(`document.querySelector('[aria-label="Lernpfade, horizontal wischbar"]')?.scrollWidth
    > document.querySelector('[aria-label="Lernpfade, horizontal wischbar"]')?.clientWidth`), true);
  await evaluate(`[...document.querySelectorAll('*')]
    .find((element) => element.textContent === 'LERNPFADE')
    .scrollIntoView({ block: 'start' })`);
  await screenshot('learning-paths-rail-mobile.png');
  await clickLabel('Zur Modulübersicht');
  await until(hasText('Was tut dir heute gut?'));
  await until(`(${scrollerExpression}).scrollTop < 5`);

  assert.ok(await scrollDown() > 0, 'Modulübersicht muss scrollbar sein.');
  await clickLabel('Mehr, Einstellungen', 'tab');
  await until(hasText('So passt es zu dir.'));
  await until(`(${scrollerExpression}).scrollTop < 5`);

  assert.equal(await evaluate(`['Deine Stadt öffnen', 'Berechnungsmethode öffnen', 'Fokusdauer und Modus öffnen']
    .every((label) => !!document.querySelector('[aria-label^="' + label + '. "]'))`), true);
  assert.equal(await evaluate(hasText('Stadt speichern')), false);
  await screenshot('settings-compact-mobile.png');
  await clickLabel('Deine Stadt öffnen');
  await until(hasText('Stadt speichern'));
  assert.equal(await evaluate(`document.querySelector('[aria-label="Schweizer Stadt auswählen"]')?.scrollWidth
    > document.querySelector('[aria-label="Schweizer Stadt auswählen"]')?.clientWidth`), true);
  await clickLabel('Deine Stadt schliessen');
  await until(`!document.body.innerText.includes('Stadt speichern')`);

  assert.equal(await evaluate(`!!document.querySelector('[aria-label^="Gebets-Benachrichtigungen öffnen. "]')`), true);
  assert.equal(await evaluate(hasText('Lege pro Gebet eine Erinnerung vorab')), false);
  await clickLabel('Gebets-Benachrichtigungen öffnen');
  await until(hasText('Lege pro Gebet eine Erinnerung vorab'));
  assert.equal(await evaluate(`!!document.querySelector('[aria-label^="Gebets-Benachrichtigungen schliessen. "]')`), true);
  await clickLabel('Gebets-Benachrichtigungen schliessen');
  await until(`!document.body.innerText.includes('Lege pro Gebet eine Erinnerung vorab')`);

  await clickLabel('Native SalahLock-Automatik öffnen');
  await until(hasText('Demo-App-IDs werden nie als native Auswahl verwendet.'));
  assert.equal(await evaluate(hasText('Lege pro Gebet eine Erinnerung vorab')), false);
  await evaluate(`document.querySelector('[aria-label^="Native SalahLock-Automatik schliessen. "]')
    .scrollIntoView({ block: 'start' })`);
  await screenshot('settings-sections-mobile.png');
  await assertNoHorizontalOverflow();

  assert.ok(await scrollDown() > 0, 'Einstellungen müssen scrollbar sein.');
  await clickLabel('Module', 'tab');
  await until(hasText('Was tut dir heute gut?'));
  await until(`(${scrollerExpression}).scrollTop < 5`);
  await clickLabel('Ramadan öffnen');
  await until(hasText('DEIN TAG IM RAMADAN'));
  await until(`(${scrollerExpression}).scrollTop < 5`);

  await fill('Datum für Ramadan-Tagesplanung', '2026-03-15');
  await clickLabel('Datum anzeigen');
  await until(hasText('15.03.2026'));
  await fill('Datum für Ramadan-Tagesplanung', '2026-02-30');
  await clickLabel('Datum anzeigen');
  await until(hasText('Bitte ein gültiges Datum von 2000 bis 2099'));
  assert.equal(await evaluate(hasText('15.03.2026')), true, 'Ungültige Eingabe muss den letzten Plan erhalten.');
  await clickLabel('Vorheriger Tag');
  await until(hasText('14.03.2026'));
  await clickLabel('Nächster Tag');
  await until(hasText('15.03.2026'));

  await fill('Datum für Ramadan-Tagesplanung', '2000-01-01');
  await clickLabel('Datum anzeigen');
  await until(hasText('01.01.2000'));
  assert.equal(await evaluate(`document.querySelector('[aria-label="Vorheriger Tag"]')?.getAttribute('aria-disabled')`), 'true');
  await fill('Datum für Ramadan-Tagesplanung', '2099-12-31');
  await clickLabel('Datum anzeigen');
  await until(hasText('31.12.2099'));
  assert.equal(await evaluate(`document.querySelector('[aria-label="Nächster Tag"]')?.getAttribute('aria-disabled')`), 'true');
  await clickLabel('Heute');
  await until(`!document.body.innerText.includes('31.12.2099')`);
  await evaluate(`[...document.querySelectorAll('*')]
    .find((element) => element.textContent === 'BERECHNETE ORIENTIERUNGSZEITEN')
    .scrollIntoView({ block: 'start' })`);
  await screenshot('ramadan-mobile.png');
  await assertNoHorizontalOverflow();

  await clickLabel('Den Tag bewusst planen');
  await until(hasText('Als erledigt markieren'));
  await clickLabel('Als erledigt markieren');
  await until(hasText('Als offen markieren'));
  await fill('Eigenes Tagesziel', 'Familie anrufen');
  await clickLabel('Eigenes Ziel hinzufügen');
  await until(hasText('Familie anrufen'));
  await evaluate(`[...document.querySelectorAll('*')]
    .find((element) => element.textContent === 'FREIWILLIGE TAGESZIELE')
    .scrollIntoView({ block: 'start' })`);
  await screenshot('ramadan-goals-mobile.png');
  await assertNoHorizontalOverflow();

  await send('Page.reload', { ignoreCache: true });
  await until(hasText('Dashboard'));
  await clickLabel('Module', 'tab');
  await clickLabel('Ramadan öffnen');
  await until(hasText('Familie anrufen'));
  await until(hasText('Als offen markieren'));
  await clickLabel('Alle lokalen Tagesziele löschen');
  await until(hasText('Wirklich alle lokal gespeicherten Tagesziele löschen?'));
  await clickLabel('Löschen bestätigen');
  await until(hasText('Für diesen Tag sind keine Ziele ausgewählt.'));

  assert.ok(await scrollDown() > 0, 'Ramadan-Modul muss scrollbar sein.');
  await clickLabel('Zur Modulübersicht');
  await until(hasText('Was tut dir heute gut?'));
  await until(`(${scrollerExpression}).scrollTop < 5`);

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await new Promise((resolve) => setTimeout(resolve, 300));
  await screenshot('modules-overview-desktop.png');
  await assertNoHorizontalOverflow();

  console.log(JSON.stringify({
    moduleFilters: true,
    moduleGrouping: true,
    mobileHorizontalRails: true,
    plannedModulesMarkedAsPreview: true,
    companionAt320And390WithoutHorizontalOverflow: true,
    settingsStartCompact: true,
    learningPathsHorizontalOnMobile: true,
    settingsSectionsIndependent: true,
    scrollResetAcrossTabsAndModules: true,
    ramadanValidInvalidAndDayNavigation: true,
    ramadanDateBounds: true,
    ramadanGoalsPersistAndClear: true,
    mobileAndDesktopNoHorizontalOverflow: true,
    screenshots: [
      'dashboard-mobile.png',
      'modules-overview-mobile.png',
      'companion-studio-mobile.png',
      'companion-collection-mobile.png',
      'companion-collection-320.png',
      'achievements-compact-mobile.png',
      'learning-paths-rail-mobile.png',
      'settings-compact-mobile.png',
      'settings-sections-mobile.png',
      'ramadan-mobile.png',
      'ramadan-goals-mobile.png',
      'modules-overview-desktop.png',
    ],
  }, null, 2));
} finally {
  socket.close();
}
