import FamilyControls
import SwiftUI
import UIKit

@available(iOS 16.0, *)
private struct SelectionPickerSheet: View {
    @State var selection: FamilyActivitySelection
    let confirm: (FamilyActivitySelection) -> Void
    let cancel: () -> Void

    var body: some View {
        NavigationStack {
            FamilyActivityPicker(selection: $selection)
                .navigationTitle("Apps auswählen")
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Abbrechen", action: cancel)
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Fertig") { confirm(selection) }
                    }
                }
        }
    }
}

@available(iOS 16.0, *)
@MainActor
final class SelectionPickerPresenter: NSObject, UIAdaptivePresentationControllerDelegate {
    static let shared = SelectionPickerPresenter()

    private var activeContinuation: CheckedContinuation<FamilyActivitySelection?, Error>?
    private var activeHost: UIViewController?

    private override init() {}

    func present(initial: FamilyActivitySelection) async throws -> FamilyActivitySelection? {
        guard activeContinuation == nil else { throw SalahLockNativeError.pickerAlreadyPresented }
        guard let presenter = Self.topViewController() else {
            throw SalahLockNativeError.pickerPresentationFailed
        }

        return try await withCheckedThrowingContinuation { continuation in
            activeContinuation = continuation
            let host = UIHostingController(rootView: SelectionPickerSheet(
                selection: initial,
                confirm: { [weak self] selection in self?.finish(with: selection, dismiss: true) },
                cancel: { [weak self] in self?.finish(with: nil, dismiss: true) }
            ))
            activeHost = host
            host.modalPresentationStyle = .formSheet
            presenter.present(host, animated: true) { [weak self, weak host] in
                host?.presentationController?.delegate = self
            }
        }
    }

    // A downward swipe is semantically identical to the explicit Cancel action.
    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        finish(with: nil, dismiss: false)
    }

    private func finish(with selection: FamilyActivitySelection?, dismiss: Bool) {
        guard let continuation = activeContinuation else { return }
        let host = activeHost
        activeContinuation = nil
        activeHost = nil
        if dismiss {
            host?.dismiss(animated: true) { continuation.resume(returning: selection) }
        } else {
            continuation.resume(returning: selection)
        }
    }

    private static func topViewController() -> UIViewController? {
        let root = UIApplication.shared.connectedScenes
            .compactMap { ($0 as? UIWindowScene)?.keyWindow }
            .first?.rootViewController
        var current = root
        while let presented = current?.presentedViewController { current = presented }
        return current
    }
}
