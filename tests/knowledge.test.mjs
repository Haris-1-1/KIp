import test from 'node:test';
import assert from 'node:assert/strict';
import AsyncStorageModule from '@react-native-async-storage/async-storage';
import { filterKnowledge } from '../src/engines/knowledge/library.ts';
import { KNOWLEDGE_SOURCES } from '../src/features/knowledge/library.ts';
import {
  decodeKnowledgeBookmarks, encodeKnowledgeBookmarks,
  loadKnowledgeBookmarks, saveKnowledgeBookmarks,
} from '../src/data/knowledgeBookmarksRepository.ts';

test('Knowledge-Suche kombiniert akzentfreie Begriffe, Kategorie und Lesezeichen', () => {
  assert.deepEqual(filterKnowledge(KNOWLEDGE_SOURCES, { query: 'fatiha quran' }).map((item) => item.id), ['fatiha']);
  assert.deepEqual(filterKnowledge(KNOWLEDGE_SOURCES, { query: 'Reinigung', category: 'worship' }).map((item) => item.id), ['purification']);
  assert.deepEqual(filterKnowledge(KNOWLEDGE_SOURCES, { query: 'grundlagen' }).map((item) => item.id), ['fatiha']);
  assert.deepEqual(filterKnowledge(KNOWLEDGE_SOURCES, {
    bookmarksOnly: true, bookmarkIds: ['fasting', 'purification'], category: 'ramadan',
  }).map((item) => item.id), ['fasting']);
  assert.deepEqual(filterKnowledge(KNOWLEDGE_SOURCES, { bookmarksOnly: true, bookmarkIds: ['unknown'] }), []);
});

test('Knowledge-Katalog macht ausstehenden fachlichen Review sichtbar', () => {
  assert.equal(KNOWLEDGE_SOURCES.length, 3);
  assert.equal(new Set(KNOWLEDGE_SOURCES.map((entry) => entry.id)).size, KNOWLEDGE_SOURCES.length);
  for (const entry of KNOWLEDGE_SOURCES) {
    assert.equal(entry.reviewStatus, 'pending-scholar-review');
    assert.equal(Number.isInteger(entry.contentVersion) && entry.contentVersion > 0, true);
    assert.equal(entry.source.url.startsWith('https://'), true);
  }
});

test('Lesezeichen-Codec ist versioniert und lehnt unbekannte, doppelte und korrupte IDs ab', () => {
  assert.deepEqual(decodeKnowledgeBookmarks(null), []);
  assert.deepEqual(decodeKnowledgeBookmarks(encodeKnowledgeBookmarks(['fatiha', 'fasting'])), ['fatiha', 'fasting']);
  for (const raw of [
    '', 'broken', '[]', '{"version":2,"ids":[]}',
    '{"version":1,"ids":["fatiha","fatiha"]}',
    '{"version":1,"ids":["unknown"]}',
    JSON.stringify({ version: 1, ids: Array.from({ length: 251 }, () => 'fatiha') }),
    'x'.repeat(16_385),
  ]) assert.throws(() => decodeKnowledgeBookmarks(raw), /ungueltig/u);
  assert.throws(() => encodeKnowledgeBookmarks(['unknown']), /ungueltig/u);
});

test('Lesezeichen-Repository nutzt die bestehende Async-Storage-Grenze', async () => {
  const storagePort = AsyncStorageModule;
  const previousGetItem = storagePort.getItem;
  const previousSetItem = storagePort.setItem;
  const values = new Map();
  storagePort.getItem = async (key) => values.get(key) ?? null;
  storagePort.setItem = async (key, value) => { values.set(key, value); };
  try {
    assert.deepEqual(await loadKnowledgeBookmarks(), []);
    await saveKnowledgeBookmarks(['purification']);
    assert.deepEqual(await loadKnowledgeBookmarks(), ['purification']);
    values.set('ummah-os.knowledge-bookmarks.v1', '{"version":1,"ids":["removed-entry"]}');
    await assert.rejects(loadKnowledgeBookmarks(), /ungueltig/u);
  } finally {
    if (previousGetItem === undefined) delete storagePort.getItem;
    else storagePort.getItem = previousGetItem;
    if (previousSetItem === undefined) delete storagePort.setItem;
    else storagePort.setItem = previousSetItem;
  }
});
