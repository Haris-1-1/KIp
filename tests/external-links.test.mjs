import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedExternalUrl, openExternalLink } from '../src/platform/externalLinks.ts';

test('erlaubt ausschliesslich die aktuell erwarteten oeffentlichen HTTPS-Ziele', () => {
  for (const url of [
    'https://quran.com/2/185',
    'https://www.quran.com/5/6',
    'https://praytimes.org/docs/methods',
    'https://maps.apple.com/?q=Europaplatz%201%2C%20Bern%2C%20CH',
    'https://haus-der-religionen.ch/',
    'https://www.ccisg.ch/contact/',
    'https://www.iksb.ch/kontakt/',
    'https://www.islamy.ch/mitgliedschaften',
    'https://ccmgl.ch/fr/content/coordonn%C3%A9es',
    'https://www.meshira-luzern.ch/',
  ]) assert.equal(isAllowedExternalUrl(url), true, url);
});

test('lehnt unsichere, lokale und unerwartete externe Ziele ab', () => {
  for (const url of [
    '', 'not a url', ' http://quran.com', 'https://quran.com/2/185\n',
    'http://quran.com/2/185', 'ftp://quran.com/file', 'file:///etc/passwd',
    'tel:+41123456789', 'applemaps://?q=Bern',
    'https://localhost/', 'https://127.0.0.1/', 'https://10.0.0.1/',
    'https://172.16.0.1/', 'https://192.168.1.1/', 'https://[::1]/',
    'https://user:secret@quran.com/2/185', 'https://quran.com:8443/2/185',
    'https://quran.com.example.org/2/185', 'https://example.org/',
  ]) assert.equal(isAllowedExternalUrl(url), false, url);
});

test('oeffnet erlaubte Links ueber den uebergebenen Plattform-Port', async () => {
  const opener = {
    opened: [],
    async openURL(url) {
      assert.equal(this, opener);
      this.opened.push(url);
    },
  };
  assert.deepEqual(await openExternalLink('https://maps.apple.com/?q=Bern', opener), { ok: true });
  assert.deepEqual(opener.opened, ['https://maps.apple.com/?q=Bern']);
});

test('ruft den Plattform-Port fuer abgelehnte Links nicht auf und meldet Oeffnungsfehler', async () => {
  const opener = {
    calls: 0,
    async openURL() {
      this.calls += 1;
      throw new Error('platform failure');
    },
  };
  assert.deepEqual(await openExternalLink('https://localhost/', opener), {
    ok: false, reason: 'not-allowed',
  });
  assert.equal(opener.calls, 0);

  assert.deepEqual(await openExternalLink('https://quran.com/1', opener), {
    ok: false, reason: 'open-failed',
  });
  assert.equal(opener.calls, 1);
});
