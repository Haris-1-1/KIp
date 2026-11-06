import FamilyControls
import Foundation

@available(iOS 16.0, *)
struct StoredSelection: Codable {
    static let currentVersion = 1
    let version: Int
    let reference: UUID
    let selection: FamilyActivitySelection
}

@available(iOS 16.0, *)
final class SelectionStore {
    static let appGroupInfoKey = "UmmahOSAppGroupIdentifier"
    static let maximumBytes = 64 * 1024

    private let fileManager: FileManager
    private let appGroupIdentifier: String

    init(bundle: Bundle = .main, fileManager: FileManager = .default) throws {
        guard let value = bundle.object(forInfoDictionaryKey: Self.appGroupInfoKey) as? String,
              !value.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            throw SalahLockNativeError.missingAppGroupConfiguration
        }
        appGroupIdentifier = value
        self.fileManager = fileManager
    }

    private var fileURL: URL {
        get throws {
            guard let container = fileManager.containerURL(
                forSecurityApplicationGroupIdentifier: appGroupIdentifier
            ) else { throw SalahLockNativeError.appGroupUnavailable }
            return container.appendingPathComponent("salah-lock-selection-v1.json", isDirectory: false)
        }
    }

    func load() throws -> StoredSelection? {
        let url = try fileURL
        guard fileManager.fileExists(atPath: url.path) else { return nil }
        let data = try Data(contentsOf: url, options: [.mappedIfSafe])
        guard data.count <= Self.maximumBytes else {
            try? remove()
            throw SalahLockNativeError.selectionTooLarge
        }
        let stored = try JSONDecoder().decode(StoredSelection.self, from: data)
        guard stored.version == StoredSelection.currentVersion else {
            try? remove()
            throw SalahLockNativeError.unsupportedSelectionVersion
        }
        return stored
    }

    @discardableResult
    func save(_ selection: FamilyActivitySelection) throws -> StoredSelection {
        let stored = StoredSelection(
            version: StoredSelection.currentVersion,
            reference: UUID(),
            selection: selection
        )
        let data = try JSONEncoder().encode(stored)
        guard data.count <= Self.maximumBytes else { throw SalahLockNativeError.selectionTooLarge }
        let url = try fileURL
        try data.write(to: url, options: [.atomic, .completeFileProtection])
        return stored
    }

    func remove() throws {
        let url = try fileURL
        if fileManager.fileExists(atPath: url.path) { try fileManager.removeItem(at: url) }
    }
}

enum SalahLockNativeError: String, Error {
    case missingAppGroupConfiguration
    case appGroupUnavailable
    case selectionTooLarge
    case unsupportedSelectionVersion
    case authorizationRequired
    case restrictionsNotImplemented
    case pickerPresentationFailed
    case pickerAlreadyPresented
}
