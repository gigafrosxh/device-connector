# Community tasks

Tasks that are well suited for external contributors. Critical bugs, security
problems and anything that can lose data are fixed by the maintainer and are
not listed here.

Difficulty: **easy** (a few hours, one file), **medium** (a day, a few files),
**hard** (several days or needs both operating systems).

## Open issues

| Issue | Area | Difficulty | Needs hardware? |
|---|---|---|---|
| [#77](https://github.com/gigafrosxh/device-connector/issues/77) Translate the README to English | `README.md` | easy | no |
| [#78](https://github.com/gigafrosxh/device-connector/issues/78) Error-case tests for the local WebDAV server | `drives/dav.rs` tests | easy–medium | no |
| [#76](https://github.com/gigafrosxh/device-connector/issues/76) Translate the user interface to English | `ui.rs`, `service/`, `platform/` | medium | no |
| [#63](https://github.com/gigafrosxh/device-connector/issues/63) Report unreadable directory entries instead of hiding them | `dc-core/remotefs.rs`, protocol | medium | no |
| [#52](https://github.com/gigafrosxh/device-connector/issues/52) Return honest PROPPATCH statuses | `drives/dav.rs` | medium | Windows (Explorer sends PROPPATCH after uploads) |
| [#62](https://github.com/gigafrosxh/device-connector/issues/62) Reserve WebDAV connection slots atomically | `drives/dav.rs` | easy–medium | no |
| [#61](https://github.com/gigafrosxh/device-connector/issues/61) Graceful shutdown for the local WebDAV server | `drives/` | medium | no |
| [#64](https://github.com/gigafrosxh/device-connector/issues/64) Keep timestamps/permissions on cross-volume move/copy | `dc-core/remotefs.rs` | medium | partly |
| [#83](https://github.com/gigafrosxh/device-connector/issues/83) Let users rename this computer | `ui.rs`, `config.rs` | easy–medium | no |
| [#84](https://github.com/gigafrosxh/device-connector/issues/84) Export diagnostics for bug reports | `ui.rs`, `logging.rs` | easy–medium | no |
| [#82](https://github.com/gigafrosxh/device-connector/issues/82) Show connection latency in the menu | `link.rs`, `ui.rs` | medium | no |
| [#81](https://github.com/gigafrosxh/device-connector/issues/81) Shortcut to switch or lock the cursor | `engine/`, `platform/` | medium–hard | Windows + Mac |
| [#43](https://github.com/gigafrosxh/device-connector/issues/43) Start at login on macOS (menu toggle) | `platform/macos.rs`, `ui.rs` | medium | Mac |
| [#67](https://github.com/gigafrosxh/device-connector/issues/67) Mouse stutters on the second computer: reproduce and narrow down | `dc-core/engine`, `platform/` | hard | Windows + Mac |

Each issue describes the problem and proposed fix. Comment before you start.

## Kept by the maintainer
Security, data integrity and stability issues (P0/P1 such as #51, #53–#55,
#58–#60) are handled by the maintainer.

## How a contribution flows
Fork → branch → change + test → pull request → review → merge.
See [CONTRIBUTING.md](../CONTRIBUTING.md).
