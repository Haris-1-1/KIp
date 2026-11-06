// Preserve the original snapshot. Only generate the separate after-export.
import { cp, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const before = new URL('nachweise/design/vorher/index.html', root);
const afterDirectory = new URL('nachweise/design/nachher/', root);
await readFile(before, 'utf8'); // Fail if the original snapshot is missing.
await cp(new URL('dist/', root), afterDirectory, { recursive: true });
// Expo exports absolute script URLs. Make the two snapshots independently usable
// below a shared static server without changing either compiled JavaScript file.
for (const url of [before, new URL('index.html', afterDirectory)]) {
  const html = await readFile(url, 'utf8');
  await writeFile(url, html.replaceAll('src="/_expo/', 'src="./_expo/'), 'utf8');
}
console.log('Vorher- und Nachher-Export bereit: nachweise/design/index.html');
