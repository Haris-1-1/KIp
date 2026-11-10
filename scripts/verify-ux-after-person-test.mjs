// UX regression check after the anonymised three-person test.
// Serve dist on 8087 and start an isolated Edge profile on CDP port 9228.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { QUESTIONS } from '../src/features/learning/questions.ts';

const appUrl = 'http://127.0.0.1:8087';
const cdpUrl = 'http://127.0.0.1:9228';
const output = new URL('../nachweise/ux-after-person-test/', import.meta.url);
const runtimeErrors = [];

const target = await (await fetch(`${cdpUrl}/json/new?${encodeURIComponent(appUrl)}`, { method: 'PUT' })).json();
assert.ok(target.webSocketDebuggerUrl, 'Isolated Edge target is unavailable.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let id = 0;
const pending = new Map();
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
    const timer = setTimeout(() => reject(new Error(`Timeout: ${method}`)), 20_000);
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
const hasText = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;
async function until(expression) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await evaluate(expression)) return;
    await sleep(150);
  }
  throw new Error(`Condition failed: ${expression}\n${await evaluate('document.body.innerText')}`);
}

function buttonExpression(label, prefix = false) {
  return `[...document.querySelectorAll('[role="button"],[role="tab"]')].find((element) => {
    const text = element.textContent.trim(); const aria = element.getAttribute('aria-label') ?? '';
    return ${prefix ? `(text.startsWith(${JSON.stringify(label)}) || aria.startsWith(${JSON.stringify(label)}))`
    : `(text === ${JSON.stringify(label)} || aria === ${JSON.stringify(label)})`}
      && element.getAttribute('aria-disabled') !== 'true';
  })`;
}

async function click(label, prefix = false) {
  const expression = buttonExpression(label, prefix);
  await until(`!!(${expression})`);
  await evaluate(`(${expression}).click()`);
  await sleep(220);
}

async function viewport(width, height = width === 320 ? 760 : width === 390 ? 844 : 960) {
  await send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: width < 600,
  });
  await sleep(180);
}

async function layoutMetrics() {
  return evaluate(`(() => {
    const controls = [...document.querySelectorAll('[role="button"],[role="tab"],[role="switch"],input')];
    const inHorizontalRail = (element) => {
      let parent = element.parentElement;
      while (parent) {
        const style = getComputedStyle(parent);
        if (parent.scrollWidth > parent.clientWidth + 1 && ['auto', 'scroll'].includes(style.overflowX)) return true;
        parent = parent.parentElement;
      }
      return false;
    };
    return {
      viewport: innerWidth,
      pageWidth: document.documentElement.scrollWidth,
      overflow: controls.filter((element) => !inHorizontalRail(element) && (() => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1);
      })()).map((element) => element.getAttribute('aria-label') || element.textContent),
      smallTargets: controls.filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && (rect.width < 43.5 || rect.height < 43.5);
      }).map((element) => ({ label: element.getAttribute('aria-label') || element.textContent,
        width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height })),
    };
  })()`);
}

async function screenshot(name) {
  const metrics = await layoutMetrics();
  assert.equal(metrics.pageWidth, metrics.viewport, `${name}: horizontal page overflow`);
  assert.deepEqual(metrics.overflow, [], `${name}: control overflow`);
  assert.deepEqual(metrics.smallTargets, [], `${name}: touch target below 44 points`);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(new URL(`${name}.png`, output), Buffer.from(shot.data, 'base64'));
  return metrics;
}

async function currentQuestion(category) {
  const body = await evaluate('document.body.innerText');
  const question = QUESTIONS.find((item) => item.category === category && body.includes(item.prompt));
  assert.ok(question, `No visible ${category} question found.`);
  return question;
}

async function answerPathRound(category, firstAnswerWrong = false) {
  const categoryQuestions = QUESTIONS.filter((item) => item.category === category);
  for (let index = 0; index < categoryQuestions.length; index += 1) {
    const question = await currentQuestion(category);
    const answerIndex = firstAnswerWrong && index === 0
      ? (question.correctIndex + 1) % question.options.length
      : question.correctIndex;
    await click(question.options[answerIndex]);
    await until(hasText(answerIndex === question.correctIndex ? 'Richtig.' : 'Diese Antwort stimmt nicht.'));
    assert.equal(await evaluate(hasText('Level 2 erreicht')), false, 'Level notice interrupted an active round.');
    await click(index === categoryQuestions.length - 1 ? 'Ergebnis ansehen' : 'Nächste Frage');
  }
}

try {
  await mkdir(output, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Storage.clearDataForOrigin', { origin: appUrl, storageTypes: 'all' });
  await send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value: 'light' },
    { name: 'prefers-reduced-motion', value: 'reduce' },
  ] });
  await viewport(390);
  await send('Page.navigate', { url: appUrl });
  await until(hasText('KURZER EINSTIEG'));
  assert.equal(await evaluate(hasText('Lernen · Runde wählen')), true);
  assert.equal(await evaluate(hasText('Lernen · fünf Fragen')), false);
  await screenshot('01-onboarding-390-light-reduced');
  await click('Mit Lernen starten');
  await until(hasText('Lernpfade'));

  await click('Grundlagen ·', true);
  await until(hasText('FRAGE 1 VON 4'));
  await answerPathRound('Grundlagen');
  await until(hasText('Perfekte Runde für heute lokal gespeichert.'));
  assert.equal(await evaluate(hasText('Level 2 erreicht')), false, 'Deferred level notice appeared on the result screen.');
  await viewport(320);
  await screenshot('02-learning-result-320-light-reduced');
  await click('Fragen und Quellen');
  for (const question of QUESTIONS.filter((item) => item.category === 'Grundlagen')) {
    for (const source of question.sources) assert.equal(await evaluate(hasText(source.reference)), true);
  }
  await evaluate(`(() => {
    const source = [...document.querySelectorAll('[role="button"]')]
      .find((element) => element.textContent.includes('Quran 2:144 öffnen'));
    source?.scrollIntoView({ block: 'center' });
  })()`);
  await sleep(180);
  await screenshot('03-learning-sources-320-light-reduced');

  await click('Heute');
  await until(hasText('Level 2 erreicht'));
  await click('Schliessen');
  await click('Nächstes Gebet', true);
  await click('Methode ändern');
  await until(`!!document.querySelector('[aria-label="Berechnungsmethode auswählen"]')`);
  assert.equal(await evaluate(`!![...document.querySelectorAll('[role="button"]')]
    .find((element) => element.getAttribute('aria-label')?.startsWith('Berechnungsmethode schliessen.'))`), true);
  assert.equal(await evaluate(`!![...document.querySelectorAll('[role="button"]')]
    .find((element) => element.getAttribute('aria-label')?.startsWith('Gebetserinnerungen öffnen.'))`), true);
  await viewport(390);
  await screenshot('04-method-direct-link-390-light-reduced');

  await click('Stadt öffnen.', true);
  await click('Bern');
  await until(hasText('Schnellauswahl gespeichert: Bern.'));
  assert.equal(await evaluate(`!![...document.querySelectorAll('[role="button"]')]
    .find((element) => element.textContent.trim() === 'Gespeichert' && element.getAttribute('aria-disabled') === 'true')`), true);
  await evaluate(`(() => {
    const input = document.querySelector('input[aria-label="Stadt manuell eingeben"]');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'Basel');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await until(`!!(${buttonExpression('Stadt speichern')})`);
  await click('Stadt speichern');
  await until(hasText('Stadt gespeichert: Basel.'));
  await screenshot('05-city-save-states-390-light-reduced');

  await click('Fokus');
  await until(hasText('Lokaler Fokus-Timer'));
  assert.equal(await evaluate(hasText('Fokus-Demo')), false);
  assert.equal(await evaluate(hasText('Fokusautomatik')), false);
  assert.equal(await evaluate(hasText('sperrt keine anderen Apps')), true);
  await screenshot('06-focus-terms-390-light-reduced');

  await click('Entdecken');
  await click('Weiterlernen');
  await until(hasText('Lernpfade'));
  await click('Gebet ·', true);
  await until(hasText('FRAGE 1 VON 4'));
  await answerPathRound('Gebet', true);
  await until(hasText('1 zum Wiederholen'));
  await click('Fehler üben (1)');
  const practiceQuestion = await currentQuestion('Gebet');
  await click(practiceQuestion.options[practiceQuestion.correctIndex]);
  await until(hasText('Übungsmodus: keine XP.'));
  await click('Weiter');
  await until(hasText('Sofortwiederholung abgeschlossen'));
  assert.equal(await evaluate(hasText('Für diese Übung richtig beantwortet.')), true);
  assert.equal(await evaluate(hasText('Alle Fehler geklärt')), false);
  await viewport(320);
  await evaluate(`document.body.innerText.includes('Sofortwiederholung abgeschlossen') &&
    [...document.querySelectorAll('*')].find((element) => element.textContent.trim() === 'Sofortwiederholung abgeschlossen')
      ?.scrollIntoView({ block: 'start' })`);
  await sleep(180);
  await screenshot('07-immediate-review-320-light-reduced');

  assert.deepEqual(runtimeErrors, []);
  const report = {
    onboardingHonest: true,
    cityQuickAndManualStates: true,
    resultSourcesReachable: true,
    levelNoticeDeferred: true,
    immediateReviewWording: true,
    prayerMethodDirectLink: true,
    focusTermsConsistent: true,
    widths: [320, 390],
    reducedMotion: true,
    runtimeErrors: runtimeErrors.length,
  };
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally {
  socket.close();
  await fetch(`${cdpUrl}/json/close/${target.id}`).catch(() => undefined);
}
