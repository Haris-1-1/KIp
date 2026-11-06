import Foundation

enum RestrictionJournalError: String, Error {
    case missingAppGroupConfiguration
    case appGroupUnavailable
    case unsupportedVersion
    case journalTooLarge
    case invalidEntry
    case generationOverflow
}

enum RestrictionLifecycleState: String, Codable {
    case active
    case released
}

/// Contains only the current lifecycle generation; never selection tokens, app names, or history.
struct RestrictionJournalEntry: Codable, Equatable {
    static let currentVersion = 1

    let version: Int
    let generation: UInt64
    let state: RestrictionLifecycleState
    let sessionID: String
    let activityName: String
    let endsAtMilliseconds: Int64
}

@available(iOS 16.0, *)
final class RestrictionStateStore {
    static let maximumBytes = 64 * 1024
    static let maximumSessionIDBytes = 160
    static let appGroupInfoKey = "UmmahOSAppGroupIdentifier"
    static let activityPrefix = "ummah-os.salah-lock."

    private let fileManager: FileManager
    private let appGroupIdentifier: String

    init(bundle: Bundle = .main, fileManager: FileManager = .default) throws {
        guard let value = bundle.object(forInfoDictionaryKey: Self.appGroupInfoKey) as? String,
              !value.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            throw RestrictionJournalError.missingAppGroupConfiguration
        }
        appGroupIdentifier = value
        self.fileManager = fileManager
    }

    private var fileURL: URL {
        get throws {
            guard let container = fileManager.containerURL(
                forSecurityApplicationGroupIdentifier: appGroupIdentifier
            ) else { throw RestrictionJournalError.appGroupUnavailable }
            return container.appendingPathComponent("salah-lock-restriction-journal-v1.json")
        }
    }

    func load() throws -> RestrictionJournalEntry? {
        let url = try fileURL
        guard fileManager.fileExists(atPath: url.path) else { return nil }
        let data = try Data(contentsOf: url, options: [.mappedIfSafe])
        guard data.count <= Self.maximumBytes else {
            try? remove()
            throw RestrictionJournalError.journalTooLarge
        }
        let entry = try JSONDecoder().decode(RestrictionJournalEntry.self, from: data)
        guard entry.version == RestrictionJournalEntry.currentVersion else {
            try? remove()
            throw RestrictionJournalError.unsupportedVersion
        }
        guard Self.isValid(entry) else {
            try? remove()
            throw RestrictionJournalError.invalidEntry
        }
        return entry
    }

    func save(_ entry: RestrictionJournalEntry) throws {
        guard Self.isValid(entry) else { throw RestrictionJournalError.invalidEntry }
        let data = try JSONEncoder().encode(entry)
        guard data.count <= Self.maximumBytes else { throw RestrictionJournalError.journalTooLarge }
        try data.write(to: try fileURL, options: [.atomic, .completeFileProtection])
    }

    /// Prepares a new generation for a future scheduler without persisting selection data.
    /// This method is not called while scheduling remains disabled.
    func prepareActiveState(sessionID: String, endsAtMilliseconds: Int64) throws -> RestrictionJournalEntry {
        let previousGeneration = (try load())?.generation ?? 0
        let (generation, overflow) = previousGeneration.addingReportingOverflow(1)
        guard !overflow else { throw RestrictionJournalError.generationOverflow }
        let entry = RestrictionJournalEntry(
            version: RestrictionJournalEntry.currentVersion,
            generation: generation,
            state: .active,
            sessionID: sessionID,
            activityName: Self.activityPrefix + String(generation),
            endsAtMilliseconds: endsAtMilliseconds
        )
        try save(entry)
        return entry
    }

    /// Rejects stale monitor callbacks without changing the active generation.
    @discardableResult
    func markReleasedIfCurrent(generation: UInt64, activityName: String) throws -> Bool {
        guard let current = try load(), current.state == .active,
              current.generation == generation,
              current.activityName == activityName else { return false }
        try save(RestrictionJournalEntry(
            version: RestrictionJournalEntry.currentVersion,
            generation: current.generation,
            state: .released,
            sessionID: current.sessionID,
            activityName: current.activityName,
            endsAtMilliseconds: current.endsAtMilliseconds
        ))
        return true
    }

    func remove() throws {
        let url = try fileURL
        if fileManager.fileExists(atPath: url.path) { try fileManager.removeItem(at: url) }
    }

    static func isOwnedActivityName(_ value: String) -> Bool {
        value.hasPrefix(activityPrefix) && value.count > activityPrefix.count && value.count <= 128
    }

    private static func isValid(_ entry: RestrictionJournalEntry) -> Bool {
        entry.version == RestrictionJournalEntry.currentVersion
            && entry.generation > 0
            && !entry.sessionID.isEmpty
            && entry.sessionID.lengthOfBytes(using: .utf8) <= maximumSessionIDBytes
            && isOwnedActivityName(entry.activityName)
            && entry.activityName == activityPrefix + String(entry.generation)
            && entry.endsAtMilliseconds >= 0
    }
}
