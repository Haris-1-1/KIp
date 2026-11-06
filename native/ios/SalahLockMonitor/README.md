# DeviceActivityMonitor-Targetvorlage

Dieser Ordner ist absichtlich kein Bestandteil des `UmmahOSSalahLock`-Podspec-Globs. Er ist nur eine Vorlage für ein später in Xcode anzulegendes `Device Activity Monitor Extension`-Target und ist weder eingebettet noch kompiliert oder auf einem Gerät verifiziert.

Das spätere Extension-Target muss `SalahLockMonitor.swift` sowie die gemeinsam genutzten Dateien `RestrictionStateStore.swift`, `RestrictionReleaseService.swift` und deren abhängige Typen als Target Membership erhalten. App und Extension brauchen dieselbe echte App Group und die passenden Apple-Entitlements. Der Platzhalter in `Info.plist.template` darf nicht produktiv übernommen werden.

Die Vorlage setzt beim Intervallstart ausdrücklich keine Shields. Ende und Fail-open-Ereignis löschen nur den fest benannten UmmahOS-Store und nur dann, wenn der eigene Activity-Name zur aktuell aktiven Journal-Generation passt. Das schützt eine neuere Generation vor verspäteten Callbacks.
