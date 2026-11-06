import test from 'node:test';
import assert from 'node:assert/strict';
import { unavailableAppBlocker } from '../src/platform/blocking/appBlocker.ts';

test('Nicht implementierter Adapter meldet keine erfolgreiche Sperre', async () => {
  assert.equal((await unavailableAppBlocker.getCapability()).restrictions, 'unavailable');
  assert.equal((await unavailableAppBlocker.requestPermission()).restrictions, 'unavailable');
  await assert.rejects(unavailableAppBlocker.schedule({}));
});
