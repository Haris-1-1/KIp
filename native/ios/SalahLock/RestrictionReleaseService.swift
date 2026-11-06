import DeviceActivity
import Foundation
import ManagedSettings

struct RestrictionReleaseResult {
    let releasedOwnStore: Bool
    let stoppedOwnedActivity: Bool
    let journalUpdated: Bool
}

@available(iOS 16.0, *)
final class RestrictionReleaseService {
    static let managedStoreName = ManagedSettingsStore.Name("ummah-os.salah-lock")

    private let managedStore: ManagedSettingsStore
    private let activityCenter: DeviceActivityCenter
    private let stateStore: RestrictionStateStore?

    init(
        managedStore: ManagedSettingsStore = ManagedSettingsStore(named: managedStoreName),
        activityCenter: DeviceActivityCenter = DeviceActivityCenter(),
        stateStore: RestrictionStateStore? = try? RestrictionStateStore()
    ) {
        self.managedStore = managedStore
        self.activityCenter = activityCenter
        self.stateStore = stateStore
    }

    /// Idempotent emergency/manual release. It never touches another app's or the default store.
    /// Clearing is intentionally independent of authorization, selection, and journal readability.
    func releaseOwnRestriction() -> RestrictionReleaseResult {
        managedStore.clearAllSettings()
        guard let store = stateStore, let entry = try? store.load() else {
            return RestrictionReleaseResult(
                releasedOwnStore: true, stoppedOwnedActivity: false, journalUpdated: false
            )
        }
        let stopped = stopOwnedActivity(named: entry.activityName)
        let updated = (try? store.markReleasedIfCurrent(
            generation: entry.generation,
            activityName: entry.activityName
        )) ?? false
        return RestrictionReleaseResult(
            releasedOwnStore: true, stoppedOwnedActivity: stopped, journalUpdated: updated
        )
    }

    /// A stale extension callback must not clear a newer generation.
    func releaseIfCurrentMonitorCallback(activityName: DeviceActivityName) -> RestrictionReleaseResult {
        let rawName = activityName.rawValue
        guard RestrictionStateStore.isOwnedActivityName(rawName),
              let store = stateStore,
              let entry = try? store.load(),
              entry.state == .active,
              entry.activityName == rawName else {
            return RestrictionReleaseResult(
                releasedOwnStore: false, stoppedOwnedActivity: false, journalUpdated: false
            )
        }
        managedStore.clearAllSettings()
        let stopped = stopOwnedActivity(named: rawName)
        let updated = (try? store.markReleasedIfCurrent(
            generation: entry.generation,
            activityName: rawName
        )) ?? false
        return RestrictionReleaseResult(
            releasedOwnStore: true, stoppedOwnedActivity: stopped, journalUpdated: updated
        )
    }

    private func stopOwnedActivity(named rawName: String) -> Bool {
        guard RestrictionStateStore.isOwnedActivityName(rawName) else { return false }
        activityCenter.stopMonitoring([DeviceActivityName(rawValue: rawName)])
        return true
    }
}
