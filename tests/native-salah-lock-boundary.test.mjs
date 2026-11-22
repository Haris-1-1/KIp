import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('native Auswahl bleibt versioniert, begrenzt, geschuetzt und ohne App-Group-Fallback', async () => {
  const store = await readFile(new URL('../native/ios/SalahLock/SelectionStore.swift', import.meta.url), 'utf8');
  assert.match(store, /currentVersion = 1/);
  assert.match(store, /maximumBytes = 64 \* 1024/);
  assert.match(store, /options: \[\.atomic, \.completeFileProtection\]/);
  assert.match(store, /UmmahOSAppGroupIdentifier/);
  assert.doesNotMatch(store, /group\.[A-Za-z0-9.-]+/);
});

test('vorbereitendes Modul exportiert keine Token und lehnt Sperren nativ ab', async () => {
  const module = await readFile(new URL('../native/ios/SalahLock/UmmahOSSalahLockModule.swift', import.meta.url), 'utf8');
  const contract = await readFile(new URL('../src/platform/ios/screenTimeContract.ts', import.meta.url), 'utf8');
  assert.match(module, /restrictionsNotImplemented/);
  assert.match(module, /AsyncFunction\("scheduleRestriction"[\s\S]*throw SalahLockNativeError\.restrictionsNotImplemented/);
  assert.match(module, /"restrictions": "unverified"/);
  assert.doesNotMatch(contract, /applicationTokens|categoryTokens|webDomainTokens/);
  assert.match(contract, /outcome: 'cancelled'/);
  assert.match(contract, /reference: string \| null/);
});

test('Picker prueft die Autorisierung nach dem await erneut und verwirft bei Entzug', async () => {
  const module = await readFile(new URL('../native/ios/SalahLock/UmmahOSSalahLockModule.swift', import.meta.url), 'utf8');
  const afterAwait = module.slice(module.indexOf('try await SelectionPickerPresenter.shared.present'));
  assert.match(afterAwait, /AuthorizationCenter\.shared\.authorizationStatus == \.approved/);
  assert.match(afterAwait, /try\? store\.remove\(\)[\s\S]*authorizationRequired/);
});

test('Plan-Decodierung ist strikt, ganzzahlig, begrenzt und overflow-sicher', async () => {
  const plan = await readFile(new URL('../native/ios/SalahLock/RestrictionPlan.swift', import.meta.url), 'utf8');
  assert.match(plan, /Set\(raw\.keys\) == requiredKeys/);
  assert.match(plan, /prayerIDs: Set<String> = \["fajr", "dhuhr", "asr", "maghrib", "isha"\]/);
  assert.match(plan, /UUID\(uuidString: selectionReferenceText\)/);
  assert.match(plan, /minimumDurationMilliseconds: Int64 = 15/);
  assert.match(plan, /maximumDurationMilliseconds: Int64 = 120/);
  assert.match(plan, /maximumPlanningHorizonMilliseconds: Int64 = 48/);
  assert.match(plan, /rounded\(\.towardZero\) == double/);
  assert.match(plan, /subtractingReportingOverflow/);
  assert.match(plan, /addingReportingOverflow/);
});

test('Journal ist klein, atomar, voll geschuetzt und modelliert Generationen ohne Auswahl', async () => {
  const journal = await readFile(new URL('../native/ios/SalahLock/RestrictionStateStore.swift', import.meta.url), 'utf8');
  assert.match(journal, /currentVersion = 1/);
  assert.match(journal, /maximumBytes = 64 \* 1024/);
  assert.match(journal, /options: \[\.atomic, \.completeFileProtection\]/);
  assert.match(journal, /generation: UInt64/);
  assert.match(journal, /prepareActiveState/);
  assert.match(journal, /addingReportingOverflow\(1\)/);
  assert.match(journal, /markReleasedIfCurrent/);
  assert.match(journal, /current\.generation == generation/);
  assert.match(journal, /entry\.activityName == activityPrefix \+ String\(entry\.generation\)/);
  assert.doesNotMatch(journal, /FamilyActivitySelection|ApplicationToken|CategoryToken|WebDomainToken/);
});

test('Freigabe loescht idempotent nur den festen eigenen Store und stoppt nur eigene Namen', async () => {
  const release = await readFile(new URL('../native/ios/SalahLock/RestrictionReleaseService.swift', import.meta.url), 'utf8');
  const module = await readFile(new URL('../native/ios/SalahLock/UmmahOSSalahLockModule.swift', import.meta.url), 'utf8');
  const adapter = await readFile(new URL('../src/platform/blocking/appBlocker.ts', import.meta.url), 'utf8');
  assert.match(release, /ManagedSettingsStore\.Name\("ummah-os\.salah-lock"\)/);
  assert.match(release, /func releaseOwnRestriction\(\)[\s\S]*managedStore\.clearAllSettings\(\)/);
  assert.match(release, /isOwnedActivityName\(rawName\)/);
  assert.match(release, /stopMonitoring\(\[DeviceActivityName\(rawValue: rawName\)\]\)/);
  assert.doesNotMatch(release, /stopMonitoring\(\s*\)/);
  assert.match(module, /"scope": "ummah-os-salah-lock-only"/);
  assert.match(adapter, /async schedule\(\) \{ throw new Error/);
  assert.match(adapter, /validateReleaseResult\(await bridge\.cancelRestriction/);
});

test('vollstaendiger lokaler Reset verlangt eine enge native Loeschbestaetigung', async () => {
  const module = await readFile(new URL('../native/ios/SalahLock/UmmahOSSalahLockModule.swift', import.meta.url), 'utf8');
  const adapter = await readFile(new URL('../src/platform/blocking/appBlocker.ts', import.meta.url), 'utf8');
  assert.match(module, /AsyncFunction\("clearLocalData"/);
  assert.match(module, /RestrictionReleaseService\(\)\.releaseOwnRestriction\(\)/);
  assert.match(module, /selectionStore\.remove\(\)/);
  assert.match(module, /restrictionStore\.remove\(\)/);
  assert.match(module, /selectionStore\.load\(\) == nil/);
  assert.match(module, /restrictionStore\.load\(\) == nil/);
  assert.match(module, /if !ownedActivities\.isEmpty[\s\S]*stopMonitoring\(ownedActivities\)/);
  assert.match(module, /pickerInProgress/);
  assert.match(module, /"scope": "ummah-os-salah-lock-local-data-only"/);
  assert.match(adapter, /validateLocalDataResetResult\(await bridge\.clearLocalData\(\)\)/);
});

test('Monitorvorlage setzt beim Start nichts und gibt nur aktuelle eigene Aktivitaet frei', async () => {
  const monitor = await readFile(new URL('../native/ios/SalahLockMonitor/SalahLockMonitor.swift', import.meta.url), 'utf8');
  const podspec = await readFile(new URL('../native/ios/SalahLock/UmmahOSSalahLock.podspec', import.meta.url), 'utf8');
  const nativeActivationSurface = await Promise.all([
    '../native/ios/SalahLock/UmmahOSSalahLockModule.swift',
    '../native/ios/SalahLock/RestrictionReleaseService.swift',
    '../native/ios/SalahLockMonitor/SalahLockMonitor.swift',
  ].map((path) => readFile(new URL(path, import.meta.url), 'utf8')));
  assert.match(monitor, /override func intervalDidStart/);
  const startBody = monitor.slice(
    monitor.indexOf('override func intervalDidStart'),
    monitor.indexOf('override func intervalDidEnd'),
  );
  assert.doesNotMatch(startBody, /shield\.|clearAllSettings|releaseIfCurrent/);
  assert.match(monitor, /intervalDidEnd[\s\S]*releaseIfCurrentMonitorCallback/);
  assert.match(monitor, /eventDidReachThreshold[\s\S]*releaseIfCurrentMonitorCallback/);
  assert.doesNotMatch(nativeActivationSurface.join('\n'), /shield\.[a-zA-Z]+\s*=/);
  assert.match(podspec, /s\.source_files = '\*\.swift'/);
  assert.doesNotMatch(podspec, /SalahLockMonitor/);
});

test('Picker ist pro Prozess serialisiert und behandelt interaktives Schliessen als Abbruch', async () => {
  const picker = await readFile(new URL('../native/ios/SalahLock/SelectionPickerViewController.swift', import.meta.url), 'utf8');
  assert.match(picker, /static let shared/);
  assert.match(picker, /activeContinuation/);
  assert.match(picker, /pickerAlreadyPresented/);
  assert.match(picker, /presentationControllerDidDismiss/);
  assert.match(picker, /finish\(with: nil, dismiss: false\)/);
});

test('lokales Expo-Modul besitzt Autolinking-Konfiguration und Podspec', async () => {
  const rootPackage = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const modulePackage = JSON.parse(await readFile(new URL('../native/ios/SalahLock/package.json', import.meta.url), 'utf8'));
  const moduleConfig = JSON.parse(await readFile(new URL('../native/ios/SalahLock/expo-module.config.json', import.meta.url), 'utf8'));
  const podspec = await readFile(new URL('../native/ios/SalahLock/UmmahOSSalahLock.podspec', import.meta.url), 'utf8');
  assert.equal(rootPackage.expo.autolinking.nativeModulesDir, './native/ios');
  assert.equal(modulePackage.name, 'ummah-os-salah-lock');
  assert.deepEqual(moduleConfig.platforms, ['apple']);
  assert.deepEqual(moduleConfig.apple.modules, ['UmmahOSSalahLockModule']);
  assert.match(podspec, /s\.dependency 'ExpoModulesCore'/);
  assert.match(podspec, /s\.source_files = '\*\.swift'/);
});
