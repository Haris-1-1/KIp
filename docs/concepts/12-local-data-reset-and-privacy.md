# Lokale Datenlöschung und Datenschutzstatus

Stand: 23.11.2026

## Tatsächliche Datenverarbeitung der aktuellen App

UmmahOS hat derzeit keine Konten, keine Anmeldung, keine Passwörter, keine
Cloud-Synchronisierung, kein produktives Backend und keine Datenbank. Es gibt
keine Analytics, Werbung oder Tracking-Cookies. Zahlungen, Abos und
Rückerstattungen existieren nicht.

Lokal gespeichert werden Einstellungen und Benachrichtigungspräferenzen,
Theme, persönliche Präferenzen und Onboarding-Status, Lernfortschritt,
Charakter, Fokusstatistik und gegebenenfalls eine Fokus-Sitzung,
Moschee-Favoriten, Wissens-Lesezeichen und Ramadan-Ziele. Ein vorbereiteter
Custom-iOS-Build kann die native App-Auswahl zusätzlich geschützt in der
App-Group speichern; native Sperren bleiben bis zur Prüfung auf einem echten
iPhone deaktiviert.

Die Stadt wird manuell gewählt. UmmahOS fordert keine GPS-Berechtigung an.
Lokale Gebetsbenachrichtigungen werden erst nach ausdrücklicher
Systemberechtigung geplant und können Gebetsnamen auf dem Sperrbildschirm
anzeigen. Quran-, Wissens-, Lernquellen-, Moschee- und Apple-Maps-Links werden
erst durch eine Nutzeraktion extern geöffnet.

Eine später öffentlich gehostete Webversion kann beim Hoster technisch
notwendige Abrufdaten wie IP-Adresse, Abrufzeit, aufgerufene URL sowie Browser-
und Verbindungsdaten verursachen. Ein Anbieter und dessen tatsächliche
Protokollierung sind noch nicht festgelegt und werden daher nicht behauptet.

## Vollständiger lokaler Reset

Die App entfernt ausschließlich ihre neun explizit inventarisierten
AsyncStorage-Schlüssel; `AsyncStorage.clear()` und Präfixlöschung sind
verboten. Zusätzlich werden nur von UmmahOS geplante Gebetsbenachrichtigungen
storniert. In einem Custom-iOS-Build werden der eigene ManagedSettings-Speicher,
das eigene Restriktionsjournal und die gespeicherte native Auswahl über eine
bestätigte native Grenze bereinigt.

Eine laufende oder pausierte Fokus-Sitzung, eine aktive native Sperrsitzung,
ein unbekannter Fokuszustand oder ein laufender Schreibvorgang blockiert den
Reset. Erfolg wird erst nach der erneuten Prüfung aller eigenen Storage-Keys
und der notwendigen Plattformschritte gemeldet. Anschließend startet der
App-Inhalt mit Standards, System-Theme und offenem Onboarding neu.

## Offene Angaben vor Veröffentlichung

Eine öffentlich erreichbare Datenschutzerklärung darf erst fertiggestellt
werden, wenn folgende echte Angaben vorliegen:

- vollständiger Betreibername beziehungsweise Organisationsname;
- ladungsfähige Postadresse;
- öffentliche Kontakt-E-Mail;
- festgelegter Webhoster und dessen tatsächliche technische Verarbeitung;
- dauerhafte öffentliche URL der Datenschutzerklärung.

Diese Angaben sind Release-Blocker für eine App-Store-Veröffentlichung. Die
aktuelle In-App-Ansicht erläutert deshalb nur die belegten Produktfunktionen
und gibt sich nicht als vollständige veröffentlichte Datenschutzerklärung aus.
Solange es keine Cookies, Tracker, Konten, Käufe oder Abos gibt, werden kein
Cookie-Banner, keine AGB und keine Refund Policy ergänzt.
