# Project state

Kompaktes Projektgedächtnis. Am Ende jeder Sitzung aktualisieren, Veraltetes löschen.
Stand: 2027-01-01.

## Version
- `main`: 0.1.0-alpha.12, unveröffentlicht (Protokoll v4). Letztes Release: v0.1.0-alpha.10.
- alpha.11 (#70) und alpha.12 (#69, #71, #72, #56/#57) nie einzeln veröffentlicht;
  das nächste Release ist alpha.12 und enthält alles seit alpha.10.

## Architektur
Siehe `CLAUDE.md` → Architektur. Transport austauschbar (TCP, Bluetooth-SPP),
Noise-verschlüsselt, gekoppelt per Code. Laufwerke: lokaler WebDAV-Server
(127.0.0.1) → verschlüsselte Verbindung → `dc-core::remotefs::serve` auf dem
anderen Rechner.

## Wichtige Verzeichnisse
- `crates/dc-core/src/` – Kern (remotefs.rs, files.rs, link.rs, engine/)
- `crates/device-connector/src/drives/` – dav.rs (WebDAV), mount.rs, volumes.rs
- `crates/device-connector/src/platform/` – Windows-/macOS-Eingabe
- `docs/hardware-testplan.md` – manuelle Gerätetests
- `packaging/` – Inno Setup (Windows), dmg (macOS)

## Build und Test
`cargo fmt --all -- --check && cargo clippy --all-targets -- -D warnings && cargo test --all`

## Bekannte kritische Probleme
- Keine offenen P0. Restrisiko remotefs: Prüfung und Zugriff nicht atomar (TOCTOU), Backlog.
- P1 Sicherheit: #58 Nur-Lesen/Sperrliste pro Laufwerk, #53/#55 Parsergrenzen,
  #51 Sperren.
- #67 ruckelnde Maus auf dem zweiten Gerät (ohne Details, Repro nötig).

## Zuletzt erledigt
- 2027-01-01: #59 (Test für gleichzeitige Uploads) und #60 (If-Match/If-None-Match → 412).
- 2027-01-01: Issues #76–#78 angelegt, Labels auf P0/P1/P2 vereinheitlicht, README „Want to contribute?“.
- 2027-01-01: #49/#50 Grenzen für Laufwerksanfragen (Warteschlange 256, max. 2
  schwere Operationen, Verwerfen nach Trennung; offene Anfragen max. 1024, 60 s TTL).
- 2027-01-01: CONTRIBUTING.md (englisch), Issue-/PR-Vorlagen, docs/community-tasks.md,
  englischer Kurzhinweis im README, Community-Teil der Video-Anforderungen.
- 2027-01-01: PRs #70, #69, #71, #72 gemergt (Ton-Start am Mac, NetFS-Einbinden,
  Fehler 10013, P0 #45–#48 Laufwerke).
- 2027-01-01: #57 Laufwerksfreigabe standardmäßig aus, nur nach Bestätigung;
  alte Einstellungen ohne Zustimmung werden ausgeschaltet (einmaliger Hinweis).
- 2027-01-01: #56 config.json (Kopplungscode) unter macOS 0600; Windows über
  %APPDATA%-Rechte. Schlüsselbund bewusst nicht: unsignierte Builds würden nach
  jedem Update erneut nach Zugriff fragen (siehe Backlog).

## Nächste drei Aufgaben
1. Gerätetest alpha.12 (siehe unten), danach Release nach Freigabe.
2. #53/#55: Parsergrenzen im WebDAV-Server (Request-Zeile, Range-Überlauf).
3. #51: LOCK/UNLOCK ehrlich umsetzen oder nicht mehr ankündigen.

## Ausstehende Hardwaretests
- #57: Bestätigungsdialog beim Einschalten der Freigabe (Mac und PC), Hinweis nach
  Update von alpha.10, Laufwerke erscheinen drüben erst nach Zustimmung.
- #56: Rechte von config.json am Mac (`ls -l`), App startet nach Update normal.
- Laufwerke: Überschreiben/Upload im Finder und Explorer nach dem P0-Fix
  (Zwischendateien `.name.dc-upload-*` dürfen nicht liegen bleiben).
- #44 PC-Laufwerke im Finder (NetFS), 50-MB-Grenze WebClient.
- Audio (alpha.9) beidseitig; #70 Mac-Tonstart.

## Technische Entscheidungen
- Laufwerke über WebDAV auf localhost statt Kernel-Treiber (kein FUSE/Dokan nötig).
- Neue Inhalte neben dem Ziel anlegen und per rename einsetzen; Ordner werden
  beiseitegelegt und bei Fehlern zurückgeholt.
- Verknüpfungen: erlaubt, solange das Ziel im Laufwerk liegt; beim Kopieren
  als Verknüpfung nachgebildet (Windows: abgelehnt, braucht Sonderrechte).

## Später (Marketingphase)
- Videogenerator in `tools/social/` (HyperFrames; `npm run video:batch` rendert
  fünf Videos in DE und EN nach `dist/social/`). Anforderungen in
  `docs/marketing/video-generator.md`. Veröffentlichung nur von Hand.

## Backlog (aufwendig, nicht kritisch)
- ETag nutzt Größe + Änderungszeit in Sekunden: Änderungen gleicher Größe in
  derselben Sekunde bleiben unerkannt.
- TOCTOU bei remotefs vollständig schließen (handle-relative, no-follow
  Zugriffe: openat/O_NOFOLLOW bzw. FILE_FLAG_OPEN_REPARSE_POINT).
- Liegen gebliebene Zwischendateien nach Absturz beim Start aufräumen.
- Dateiattribute beim Ersetzen erhalten (#64).
- #49 Rest: laufende rekursive Kopier-/Löschvorgänge bei Trennung abbrechen
  (Abbruchprüfung in remotefs::copy_tree/remove).
- #56 weiter: Kopplungscode im macOS-Schlüsselbund / Windows-Anmeldeinformationen,
  sobald Builds signiert sind (#41); Windows-ACL explizit setzen.
