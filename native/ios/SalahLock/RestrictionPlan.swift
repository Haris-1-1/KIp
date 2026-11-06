import Foundation

enum RestrictionPlanError: String, Error {
    case malformedPayload
    case unexpectedField
    case invalidSessionID
    case invalidPrayerID
    case invalidSelectionReference
    case invalidTimestamp
    case invalidDuration
    case outsidePlanningHorizon
    case arithmeticOverflow
}

/// A strictly validated boundary value. This type does not activate a restriction.
struct RestrictionPlan: Equatable {
    static let requiredKeys: Set<String> = [
        "sessionId", "prayerId", "selectionReference", "startsAt", "endsAt"
    ]
    static let prayerIDs: Set<String> = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
    static let maximumSessionIDBytes = 160
    static let minimumDurationMilliseconds: Int64 = 15 * 60 * 1_000
    static let maximumDurationMilliseconds: Int64 = 120 * 60 * 1_000
    static let maximumPlanningHorizonMilliseconds: Int64 = 48 * 60 * 60 * 1_000
    static let maximumJavaScriptSafeInteger: Int64 = 9_007_199_254_740_991

    let sessionID: String
    let prayerID: String
    let selectionReference: UUID
    let startsAtMilliseconds: Int64
    let endsAtMilliseconds: Int64

    static func decode(
        _ raw: [String: Any],
        nowMilliseconds: Int64
    ) throws -> RestrictionPlan {
        guard Set(raw.keys) == requiredKeys else { throw RestrictionPlanError.unexpectedField }
        guard let sessionID = raw["sessionId"] as? String,
              let prayerID = raw["prayerId"] as? String,
              let selectionReferenceText = raw["selectionReference"] as? String else {
            throw RestrictionPlanError.malformedPayload
        }
        guard !sessionID.isEmpty,
              sessionID.lengthOfBytes(using: .utf8) <= maximumSessionIDBytes,
              sessionID == sessionID.trimmingCharacters(in: .whitespacesAndNewlines),
              sessionID.unicodeScalars.allSatisfy({ !CharacterSet.controlCharacters.contains($0) }) else {
            throw RestrictionPlanError.invalidSessionID
        }
        guard prayerIDs.contains(prayerID) else { throw RestrictionPlanError.invalidPrayerID }
        guard let selectionReference = UUID(uuidString: selectionReferenceText),
              selectionReference.uuidString.caseInsensitiveCompare(selectionReferenceText) == .orderedSame else {
            throw RestrictionPlanError.invalidSelectionReference
        }
        guard nowMilliseconds >= 0,
              let startsAt = exactIntegerMilliseconds(raw["startsAt"]),
              let endsAt = exactIntegerMilliseconds(raw["endsAt"]) else {
            throw RestrictionPlanError.invalidTimestamp
        }
        let (duration, durationOverflow) = endsAt.subtractingReportingOverflow(startsAt)
        guard !durationOverflow else { throw RestrictionPlanError.arithmeticOverflow }
        guard duration >= minimumDurationMilliseconds,
              duration <= maximumDurationMilliseconds else {
            throw RestrictionPlanError.invalidDuration
        }
        let (latestStart, horizonOverflow) = nowMilliseconds.addingReportingOverflow(
            maximumPlanningHorizonMilliseconds
        )
        guard !horizonOverflow else { throw RestrictionPlanError.arithmeticOverflow }
        guard startsAt >= nowMilliseconds, startsAt <= latestStart else {
            throw RestrictionPlanError.outsidePlanningHorizon
        }
        return RestrictionPlan(
            sessionID: sessionID,
            prayerID: prayerID,
            selectionReference: selectionReference,
            startsAtMilliseconds: startsAt,
            endsAtMilliseconds: endsAt
        )
    }

    private static func exactIntegerMilliseconds(_ value: Any?) -> Int64? {
        guard let number = value as? NSNumber, !(value is Bool) else { return nil }
        let double = number.doubleValue
        guard double.isFinite,
              double.rounded(.towardZero) == double,
              double >= 0,
              double <= Double(maximumJavaScriptSafeInteger) else { return nil }
        return Int64(double)
    }
}
