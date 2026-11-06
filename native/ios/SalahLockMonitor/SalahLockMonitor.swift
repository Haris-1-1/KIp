import DeviceActivity
import Foundation

/// Xcode target template only. This file is outside the app Podspec source glob.
@available(iOS 16.0, *)
final class SalahLockMonitor: DeviceActivityMonitor {
    private let releaseService = RestrictionReleaseService()

    override func intervalDidStart(for activity: DeviceActivityName) {
        super.intervalDidStart(for: activity)
        // Intentionally empty: the unverified template never applies shields.
    }

    override func intervalDidEnd(for activity: DeviceActivityName) {
        super.intervalDidEnd(for: activity)
        _ = releaseService.releaseIfCurrentMonitorCallback(activityName: activity)
    }

    override func eventDidReachThreshold(
        _ event: DeviceActivityEvent.Name,
        activity: DeviceActivityName
    ) {
        super.eventDidReachThreshold(event, activity: activity)
        // Fail-open only for the current, owned activity generation.
        _ = releaseService.releaseIfCurrentMonitorCallback(activityName: activity)
    }
}
