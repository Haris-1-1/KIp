import ExpoModulesCore
import FamilyControls
import Foundation

@available(iOS 16.0, *)
public final class UmmahOSSalahLockModule: Module {
    public func definition() -> ModuleDefinition {
        Name("UmmahOSSalahLock")

        AsyncFunction("getCapability") { () async throws -> [String: Any] in
            try await self.capability()
        }

        AsyncFunction("requestAuthorization") { () async throws -> [String: Any] in
            try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
            return try await self.capability()
        }

        AsyncFunction("presentAppPicker") { () async throws -> [String: Any] in
            guard AuthorizationCenter.shared.authorizationStatus == .approved else {
                if let store = try? SelectionStore() { try? store.remove() }
                throw SalahLockNativeError.authorizationRequired
            }
            let store = try SelectionStore()
            let initial = (try? store.load()?.selection) ?? FamilyActivitySelection()
            guard let selected = try await SelectionPickerPresenter.shared.present(initial: initial) else {
                return ["outcome": "cancelled"]
            }
            guard AuthorizationCenter.shared.authorizationStatus == .approved else {
                try? store.remove()
                throw SalahLockNativeError.authorizationRequired
            }
            let counts = self.counts(selected)
            let isEmpty = counts.values.allSatisfy { $0 == 0 }
            if isEmpty {
                try store.remove()
                return ["outcome": "confirmed", "reference": NSNull(), "counts": counts]
            }
            let stored = try store.save(selected)
            return ["outcome": "confirmed", "reference": stored.reference.uuidString, "counts": counts]
        }

        // Preparatory module only: no ManagedSettings or DeviceActivity activation exists here.
        AsyncFunction("scheduleRestriction") { (_: [String: Any]) throws in
            throw SalahLockNativeError.restrictionsNotImplemented
        }
        // Release-only safety path. It cannot schedule or verify a restriction.
        AsyncFunction("cancelRestriction") { (_: String, _: String) -> [String: Any] in
            let result = RestrictionReleaseService().releaseOwnRestriction()
            return [
                "released": result.releasedOwnStore,
                "scope": "ummah-os-salah-lock-only",
                "restrictions": "unverified"
            ]
        }
    }

    @MainActor
    private func capability() throws -> [String: Any] {
        let authorization = AuthorizationCenter.shared.authorizationStatus
        guard authorization == .approved else {
            if let store = try? SelectionStore() { try? store.remove() }
            return [
                "authorization": authorization == .denied ? "denied" : "not-determined",
                "selection": "none", "selectionCounts": NSNull(),
                "restrictions": "unverified",
                "explanation": "Screen-Time-Berechtigung fehlt; eine frühere Auswahl wurde verworfen."
            ]
        }
        let stored = try SelectionStore().load()
        let selectionCounts = stored.map { counts($0.selection) }
        return [
            "authorization": "approved",
            "selection": stored == nil ? "none" : "selected",
            "selectionCounts": selectionCounts as Any? ?? NSNull(),
            "restrictions": "unverified",
            "explanation": stored == nil
                ? "Berechtigung erteilt; native App-Auswahl fehlt."
                : "Native Auswahl gespeichert; Sperren sind noch nicht implementiert oder verifiziert."
        ]
    }

    private func counts(_ selection: FamilyActivitySelection) -> [String: Int] {
        [
            "applications": selection.applicationTokens.count,
            "categories": selection.categoryTokens.count,
            "webDomains": selection.webDomainTokens.count
        ]
    }
}
