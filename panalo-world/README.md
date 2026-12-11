# Panalo World

Panalo World is its own project now. This folder keeps everything made for it
so far, in one place, until it moves to a repository of its own.

**It is not part of Panalo Students.** Nothing in `students/`, `src/`, the tests,
the lint step or the service worker reads from this folder, and the live site
does not serve it:

- `../.assetsignore` keeps it out of a Worker deploy (`wrangler.toml` serves the
  repo root).
- `../functions/panalo-world/[[path]].js` answers every `/panalo-world` URL with
  a 404 on Cloudflare Pages.

To move World out later, copy this folder into its new repository, then delete
the folder and those two files here.

## What is here

| Folder | What it is |
|---|---|
| `plan/` | The Panalo World plan page. |
| `UPDATE.md` | Ideas agreed for after version 1 and deliberately left out. |
| `mockup-3d/` | The latest mockup: a real-time 3D room (three.js) with a cinematic camera, a practice block, a motivation pop-up when a block is missed, and a page that adapts to the student, their growth, their life mode and the time of day. Open `world-remix.html` through a local web server (it loads `room3d.js`, `ui.js` and `adapt.js`, plus three.js and GSAP from public CDNs). `screens/` has screenshots of the earlier flat version. |
| `mockup-v1/` | The first flat World remix, before the 3D room. |
| `designs/` | Design canvases: the first cream design (`cream-first`), the Sanctuary, Today, Arena, Hub, Plan and Practice screens (`canvas-a`, `canvas-b`) and the Today canvas. |
| `art/` | Sources for the room art: the generator scripts in `gen/`, parts, the cream palette, `room-art.json` and `room_art_to_js.py`, which turns it into `room-art.js`. |
| `logo/` | The room-corner mark and its icon checks. |
| `in-app-room/` | The room as it was built into the Students app (the Comfy Zone). `files/` has the room's own source files and its test; `students-room.patch` is the whole change against Students `main` at that time (commit `0535ff8`, the Paper look plus the room). `screens/` shows it running. None of this is applied to Students. |

All example data in the mockups (students, plans, practice questions) is
Panalo's own; no exam board's papers are copied here.
