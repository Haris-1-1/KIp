import FamilyControls

// Native Quellcode-Vorbereitung. Noch nicht an die Expo-App gelinkt oder auf iOS kompiliert.
// Eine Sperre folgt erst zusammen mit der DeviceActivity-Endfreigabe.
@available(iOS 16.0, *)
@MainActor
final class AuthorizationService {
    var status: AuthorizationStatus {
        AuthorizationCenter.shared.authorizationStatus
    }

    func requestIndividualAuthorization() async throws {
        try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
    }
}
