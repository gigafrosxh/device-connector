# CLAUDE.md – Arbeitsregeln für Device Connector

Rust-Workspace: Maus, Tastatur, Zwischenablage, Dateien, Laufwerke und Ton
zwischen Windows 11 und macOS teilen. Lizenz MIT.

## Zuerst lesen
- `PROJECT_STATE.md`: aktueller Stand, nächste Aufgaben, offene Hardwaretests.
- `ROADMAP.md` nur bei Planungsfragen laden (spart Kontext).
- `docs/marketing/video-generator.md` nur für Werbevideos laden; erst in der
  Marketingphase oder auf den Auftrag „Videopaket erstellen“ hin.
- Sonst nur die Dateien lesen, die die Aufgabe betrifft (gezielt mit grep/git diff).

## Arbeitsweise (ressourcensparend)
- Pro Sitzung ein klar abgegrenztes Arbeitspaket; kleine, abgeschlossene PRs.
- Keine Rewrites funktionierender Systeme, keine unnötigen Abstraktionen,
  keine kosmetischen Refactorings, kein Overengineering.
- Keine Subagents/parallelen Agenten ohne ausdrücklichen Wunsch.
- Build-/Testausgaben auf relevante Fehler zusammenfassen.
- Zu aufwendige, nicht kritische Aufgaben in `PROJECT_STATE.md` (Backlog) notieren.
- Sicherheit und notwendige Tests nie reduzieren, um Aufwand zu sparen.
- Sicherheits- und Datenverlustfehler nie absichtlich offen lassen.

## Prüfungen (wie CI, `.github/workflows/ci.yml`)
```sh
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test --all
cargo clippy --manifest-path fuzz/Cargo.toml -- -D warnings
```
- Lokal zuerst die betroffenen Tests (`cargo test -p dc-core remotefs`).
- Plattformcode quer prüfen: `cargo clippy -p dc-core --target x86_64-pc-windows-msvc`
  bzw. `aarch64-apple-darwin` (die Tray-App braucht für Fremdziele SDKs).
- Vor einem Release die vollständige Testsuite.

## Ehrlichkeit bei Tests
Immer getrennt berichten: lokal ausgeführte Tests, CI-Ergebnisse, nicht
ausführbare Tests, manuell nötige Hardwaretests (`docs/hardware-testplan.md`).
Nie behaupten, etwas funktioniere auf echter Hardware, ohne Gerätetest.

## Git und Releases
- Branches: `typ/issue-kurzbeschreibung`, z. B. `fix/45-symlink-escape`,
  `feature/40-audio-streaming`. Keine generischen Namen.
- PRs als Entwurf; Commit-Texte auf Deutsch, knapp, mit Issue-Nummer.
- SemVer mit Prereleases (`0.1.0-alpha.N`). Version steht in `Cargo.toml`,
  `packaging/windows/DeviceConnector.iss`, `README.md`, `CHANGELOG.md`.
- Protokolländerungen (`dc-core/src/protocol.rs`) erhöhen die Protokollversion
  und brauchen einen Hinweis im CHANGELOG.
- Release nur nach ausdrücklicher Freigabe: `release.yml` per workflow_dispatch
  mit Input `tag=vX` (Tag-Push aus der Cloud-Umgebung ist blockiert).
- Keine Releases, Issues in Masse, Marketingbeiträge ohne Freigabe.

## Architektur (Kurzfassung)
- `crates/dc-core`: plattformunabhängig, gut testbar (Protokoll, Verbindung,
  Noise-Verschlüsselung, Kopplung, Engine, Dateien, `remotefs`, Audio-Codec).
- `crates/device-connector`: Tray-App, `platform/{windows,macos}.rs`,
  `drives/` (lokaler WebDAV-Server 127.0.0.1 + Einbinden), `audio.rs`, `ui.rs`.
- `fuzz/`: cargo-fuzz-Ziele für Protokoll/Parser.

## Sicherheitsregeln im Code
- Freigegebene Laufwerke: jeder Pfad über `remotefs::resolve` (prüft auch
  Verknüpfungen); nie außerhalb einer Laufwerkswurzel lesen oder schreiben.
- Dateioperationen erst neben dem Ziel fertigstellen, dann einsetzen
  (kein Löschen/Kürzen des Ziels vor Erfolg).
- Keine unnötigen Berechtigungen; nichts standardmäßig breit freigeben.

## Öffentliches Repository
Öffentlich geht es nur um das Produkt, seinen Nutzen und die Mitarbeit.
Keine persönlichen Informationen in Dateien, Commits, Issues, PRs oder Videos.
Keine erfundenen Nutzerzahlen, Benchmarks, Screenshots oder Testergebnisse.
Community nur organisch: keine Fake-Contributors oder Schein-Beiträge.

## Community
- Kritische Fehler, Sicherheit und Datenverlust selbst beheben, nie zurückhalten.
- Geeignete nicht kritische Bugs und optionale Verbesserungen für externe
  Mitwirkende offen lassen und gut beschreiben (`docs/community-tasks.md`).
- Keine absichtlichen Fehler, keine künstlichen Aufgaben.
- Neue Issues erst als lokale Entwürfe; Veröffentlichung nur nach Freigabe.
