# Contributing to Device Connector

Thanks for your interest! Device Connector shares one mouse, keyboard and
clipboard (plus files, drives and audio) between a Windows 11 PC and a Mac.
It is written in Rust and licensed under MIT.

*Deutsch: Beiträge, Issues und Reviews sind auf Deutsch oder Englisch willkommen.*

## Where to start
- **Good first issues:** [`good first issue`](https://github.com/gigafrosxh/device-connector/labels/good%20first%20issue)
- **Bigger tasks:** [`help wanted`](https://github.com/gigafrosxh/device-connector/labels/help%20wanted)
- Overview of suitable tasks: [docs/community-tasks.md](docs/community-tasks.md)
- Plans: [ROADMAP.md](ROADMAP.md)

Before starting on something larger, comment on the issue so nobody does the
same work twice. Security problems: please do **not** open a public issue,
see the "Security" section below.

## Build and test

Requirements: [Rust](https://rustup.rs) 1.80 or newer (stable).

```sh
git clone https://github.com/<your-name>/device-connector   # your fork
cd device-connector
cargo test --all                  # runs on Linux, Windows and macOS
cargo run -p device-connector     # debug build with log output
```

- **Windows:** Visual Studio Build Tools with "Desktop development with C++".
  Installer: Inno Setup 6, see `packaging/windows/DeviceConnector.iss`.
- **macOS:** Xcode command line tools. `packaging/macos/build-dmg.sh` builds the
  app bundle and DMG. Test input features with the built `.app`, not
  `cargo run`, otherwise macOS grants the permissions to your terminal.
- **Linux:** the core library (`crates/dc-core`) and most tests run here; the
  app itself targets Windows and macOS only.

Before opening a pull request, run what CI runs:

```sh
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test --all
```

Fuzzing (optional, nightly): see [fuzz/README.md](fuzz/README.md).

## Repository layout

| Path | What it is |
|---|---|
| `crates/dc-core/` | Platform-independent core: protocol, encrypted link, engine, files, remote drives, audio codec. Most logic and tests live here. |
| `crates/device-connector/` | The tray app: `platform/` (Windows/macOS input), `drives/` (local WebDAV server), `service/`, `ui.rs`. |
| `crates/dc-core/tests/` | Two-peer simulation and property tests. |
| `fuzz/` | cargo-fuzz targets. |
| `packaging/` | Windows installer, macOS bundle and DMG. |
| `docs/hardware-testplan.md` | Manual checklist for real Windows ↔ macOS tests. |

## Conventions
- Small, focused pull requests: one fix or feature per PR.
- Add or update tests for behaviour changes. Bug fixes should come with a
  regression test where possible.
- Follow `rustfmt` and keep `clippy` clean. Avoid new dependencies unless they
  clearly pay off.
- Code comments and user-facing texts are currently German; English is fine
  for new comments. Keep UI texts short and clear.
- Branch names: `type/issue-short-description`, e.g. `fix/63-unreadable-entries`,
  `feature/43-macos-autostart`, `docs/english-build-guide`.
- Commit messages: short summary line, reference the issue (`#63`).
- Protocol changes (`crates/dc-core/src/protocol.rs`) need a protocol version
  bump and a CHANGELOG note, because both computers must update together.

## Your first pull request
1. Fork the repository and create a branch.
2. Make the change, run the checks above.
3. Add a line to `CHANGELOG.md` under the unreleased version.
4. Open the PR and fill in the template. Say what you tested and on which OS.
5. Be patient with review; small follow-up changes are normal.

If you could not test on real hardware, say so. That is fine: the
maintainer tests on a Windows PC and a Mac before each release.

## Use of AI tools
AI assistants are welcome as tools. You are responsible for every line you
submit: understand it, test it and make sure it fits the project. Do not
submit generated changes you have not reviewed, and do not split trivial
changes into many PRs.

## Security
Report vulnerabilities privately via GitHub's
[security advisory form](https://github.com/gigafrosxh/device-connector/security/advisories/new).

## License
By contributing you agree that your contribution is licensed under the MIT license.
