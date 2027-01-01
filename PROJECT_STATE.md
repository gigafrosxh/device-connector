# Project state

Kompaktes Projektgedächtnis. Am Ende jeder Sitzung aktualisieren, Veraltetes löschen.
Stand: 2027-01-01.

## Version
- `main`: 0.1.0-alpha.10 (Protokoll v4). Letztes veröffentlichtes Release: v0.1.0-alpha.10.
- Offene PRs beanspruchen alpha.11 (#70) und alpha.12 (#69); #71 ohne Versionssprung.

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
- P0 #45–#48: behoben in Branch `fix/45-48-laufwerke-datensicherheit` (PR offen).
  Restrisiko: Prüfung und Zugriff sind nicht atomar (TOCTOU), siehe Backlog.
- P1 Sicherheit: #57 Vollfreigabe aller Laufwerke ist Standard, #56 Kopplungsdaten
  im Klartext, #49/#50/#53/#55 Grenzen und Parser.
- #67 ruckelnde Maus auf dem zweiten Gerät (ohne Details, Repro nötig).

## Zuletzt erledigt
- 2027-01-01: #45 Verknüpfungen aus dem Laufwerk gesperrt, #46 PUT atomar über
  Zwischendatei, #47 Überschreiben ohne vorheriges Löschen, #48 Kopieren folgt
  keinen inneren Verknüpfungen. Regressionstests in remotefs.rs und dav.rs.

## Nächste drei Aufgaben
1. Offene PRs #70 → #69 → #71 nacheinander mergen (CHANGELOG/Version angleichen),
   dann diesen Fix-PR; Gerätetest, Release alpha.13.
2. #57 + #58: Laufwerksfreigabe standardmäßig aus, pro Laufwerk zustimmen.
3. #56: Kopplungsdaten im Schlüsselbund/Anmeldeinformationsspeicher.

## Ausstehende Hardwaretests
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
- Videogenerator in `tools/social/`, Anforderungen in
  `docs/marketing/video-generator.md`. Start erst auf „Videopaket erstellen“.

## Backlog (aufwendig, nicht kritisch)
- TOCTOU bei remotefs vollständig schließen (handle-relative, no-follow
  Zugriffe: openat/O_NOFOLLOW bzw. FILE_FLAG_OPEN_REPARSE_POINT).
- Liegen gebliebene Zwischendateien nach Absturz beim Start aufräumen.
- Dateiattribute beim Ersetzen erhalten (#64).
