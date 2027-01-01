# Roadmap

Realistic plan for Device Connector. Versions ship when they are ready, not on
a fixed schedule. Dates are intentionally omitted.

*Deutsch: Die Roadmap ist auf Englisch, damit externe Mitwirkende sie lesen
können. Fragen gern auf Deutsch oder Englisch in den Issues.*

## Core features (priority order)
1. Move the mouse between Windows and macOS.
2. Use one keyboard on both.
3. Sync the clipboard.
4. Transfer files between both computers.

Experimental features (remote drives, audio, window hand-off) must never
reduce the stability of these four.

## 0.1.0-alpha.12 – finish existing fixes (done, not yet released)
- macOS drive mounting, audio capture on macOS, Windows error 10013.
- Data safety of remote drives (symlink escapes, atomic uploads, safe overwrite).
- Drive sharing off by default with explicit consent (#57); private config file (#56).

## 0.2.0-alpha – security and data integrity
- Per-volume read-only and deny-list policies (#58).
- Pairing secrets in the OS keychain / Credential Manager once builds are signed (#56, #41).
- Server-side limits and bounded pending requests (#49, #50), parser limits (#53, #55).
- Honest WebDAV locking and conditional requests (#51, #59, #60).

## 0.3.0-alpha – performance and connection stability
- Smooth mouse movement on the second device (#67).
- Reliable return of mouse/keyboard control after a disconnect.
- Automatic peer discovery and reconnect, also with VPN (#42).

## 0.4.0-alpha – ease of use
- Simple first-run setup and understandable pairing.
- Clear connection status and error messages, diagnostics export.
- Signed installers and firewall rule (#41), macOS autostart (#43).

## 0.5.0-beta – first public beta
- English-first documentation, contributor guide, issue templates.
- Project website on GitHub Pages.
- Programmatically generated short promo videos (`tools/social/`, details in
  `docs/marketing/video-generator.md`).

## 0.6.0-beta – community feedback
- Improvements based on user reports and external contributions.

## 1.0.0 – stable
- Reliable, hardware-tested release on Windows 11 and macOS.

## How to help
See [CONTRIBUTING.md](CONTRIBUTING.md) and the list of
[community tasks](docs/community-tasks.md). Issues labelled `good first issue`
and `help wanted` are good starting points. Areas that suit first
contributions: English UI, documentation, tests and WebDAV robustness.
