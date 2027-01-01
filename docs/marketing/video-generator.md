# Video generator – requirements (marketing phase)

Load only when working on marketing videos. Do not start before the marketing
phase (0.5.0-beta) or an explicit request ("Videopaket erstellen"). Then:
build the generator once and render **three different, fully rendered videos**
with all companion files.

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

## Honesty rules
- Only promote features that exist and were verified on real hardware.
- Label simulated product demos as simulated.
- No invented performance numbers, user counts or reviews.

## Environment limits
If the current environment cannot render fully, name the concrete limit and
prepare an as-automated-as-possible local run instead. A script alone does not
fulfil the task; the deliverable is finished, publishable videos.
