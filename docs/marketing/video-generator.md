# Video generator – requirements (marketing phase)

Load only when working on marketing videos. Do not start before the marketing
phase (0.5.0-beta) or an explicit request ("Videopaket erstellen"). Then:
build the generator once and render **three different, fully rendered videos**
with all companion files.

## Implementation
The generator exists in `tools/social/` (see its README for setup and
commands). It uses HyperFrames, GSAP and Three.js instead of Remotion, renders
five videos in German and English, and writes them to `dist/social/<video>/`
as `DE.mp4`, `EN.mp4`, `cover-<LANG>.png` and `captions-<LANG>.txt`. Where this
document and the README differ on technology or file names, the README
describes what is built.

## Goal
Fully programmatic promo videos for Device Connector. No manual footage or
screenshots, no external editing. The maintainer only publishes the results.
Never publish anything to social media automatically.

## Scope of the generator
Idea, story, script, graphics, animation, camera moves, transitions, text,
subtle sound effects, optional local TTS voice-over, editing, rendering,
quality control, thumbnail, captions, hashtags, final MP4.

## Technology
- Location: `tools/social/`. Must not become a dependency of the app or the Cargo workspace.
- Preferred: Remotion + React + TypeScript, Three.js for 3D, GSAP or similar,
  FFmpeg, SVG/Canvas, local TTS if useful. Check licences (Remotion has a
  company licence clause; individuals are free – verify at the time).
- No paid AI APIs, no subscriptions, no servers. Local rendering on macOS and Windows.
- Scenes, texts and videos driven by config files; reusable components/models;
  cache rendered parts; quick previews before the final render.
- No per-frame AI calls; no rendering in CI or on every commit.

Commands:
```
npm run video:generate   npm run video:preview
npm run video:render     npm run video:batch
```

## Output format
- 9:16, at least 1080×1920, 60 fps (30 fps if rendering is too heavy).
- MP4 H.264 + AAC, 12–25 s, optimised size, platform safe areas, no watermark.
- Understandable without sound. English text by default.

Per video a folder with: `video.mp4`, `thumbnail.png`, `instagram-caption.txt`,
`tiktok-caption.txt`, `youtube-caption.txt`, `hashtags.txt`.

## Automatic quality control
Resolution, frame rate, corrupt frames, black frames, text overlap, clipped
content, loudness, duration, export errors. Also inspect rendered key frames
and fix visible issues.

## Visual style
High-end, minimal, modern tech-ad look (original designs, no copied branding):
realistic 3D laptops/monitors, good materials and lighting, soft shadows,
smooth camera moves, motion blur where useful, dynamic typography, precise
cursor animation, animated OS-like UIs and file transfers, spatial transitions
between devices, smooth zooms, match cuts, seamless loops.
Avoid: slideshow/PowerPoint look, cheap stock animations, heavy neon, generic
AI-ad aesthetics, long intros, text walls, repetitive templates.

## Content ideas
1. One Mouse. Two Computers. – cursor glides from a Windows PC to a MacBook.
2. Copy on Windows. Paste on Mac.
3. Windows and macOS finally working together – 3D product showcase.
4. Stop switching keyboards – problem-first short.
5. I built this in Rust – animated snippets of real project code.
6. Built by the community – how to contribute, CTA to the GitHub repo.
7. Drag files across operating systems.
More original concepts welcome.

Each video: hook within 1.5 s, instantly clear benefit, visual demo, short CTA,
per-platform caption, hashtags, cover.

## Open source and community
Videos also communicate that the project is open source and welcomes contributors.

Target groups: Windows and Mac users, CS students, Rust developers, open-source
developers, programming beginners, tech enthusiasts.

Mix per batch: 50 % product demos, 25 % development/technical insights,
25 % community, bug fixes and contributing.

Example hooks:
- "I built a free app that connects Windows and macOS."
- "Found a bug? Fork it. Fix it. Ship it."
- "Your first open-source contribution could start here."
- "Can you fix this bug?"
- "Help me build the ultimate Windows and Mac experience."
- "Looking for a Rust project to contribute to?"
- "This project is open source. Make it better."

### Contributor video (about 20 s)
| Time | Content |
|---|---|
| 0–3 s | Eye-catching product demo |
| 3–6 s | A real, non-critical open issue (from `docs/community-tasks.md`) |
| 6–9 s | Animated repository page and fork button |
| 9–12 s | Code editor showing a possible improvement |
| 12–16 s | Pull request flow explained visually |
| 16–20 s | Call to action with the GitHub address: "Fork it. Improve it. Open a PR." |

Use only issues that really exist and are still open. Label simulated flows
as demonstrations. Never invent successful contributions or contributors.

## Public content
Videos, captions, thumbnails and descriptions talk only about the product, its
benefits, transparency and real ways to contribute. No personal information
about the maintainer.

## Honesty rules
- Only promote features that exist and were verified on real hardware.
- Label simulated product demos as simulated.
- No invented performance numbers, user counts or reviews.

## Environment limits
If the current environment cannot render fully, name the concrete limit and
prepare an as-automated-as-possible local run instead. A script alone does not
fulfil the task; the deliverable is finished, publishable videos.
