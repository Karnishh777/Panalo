I'm the owner of Panalo. I have chosen the design direction **Flat-lay** for the Panalo Students app, and I want it built properly and slowly. Quality matters more than speed. Work in phases, show me each phase, and wait for my go-ahead before starting the next one.

**First:** the design files live on the branch `claude/pensive-ptolemy-92ks6n` and may not be on `main` yet. If `design/world/` is missing, fetch that branch and merge it into your working branch.

## Context: read these first, in this order

1. `CLAUDE.md`: house rules, the reminder you give me at the start, and the checks you run before pushing.
2. `design/world/README.md`: what the design folder holds.
3. `design/world/showcase/index.html`, the section `#flatlay` (also published at https://claude.ai/artifact/Wu279zVGVfnypPXDHFFkyh).
   - This is the approved concept: its desktop mockup and phone mockup, in both modes, plus the "idea / philosophy / signature" notes under it.
   - Read the comparison (`#compare`) too. It names Flat-lay's weak points: scanning, focus order, responsiveness, and the amount of bespoke art. Your plan has to answer each one.
4. `design/world/baseline/`: the restored "Panalo World Remix" prototype. It is the source of the World palette and feel:
   - Bricolage Grotesque
   - cream paper
   - chunky ink outlines and heavy offset shadows
   - orange, butter, mint, blue and pink
   - It also has the 3D bedroom in `room3d.js`.
5. `STUDENTS.md`, `STUDENTS-ROADMAP.md` §5 (UI, section by section) and `DESIGN.md`.
6. The production app:
   - `students/index.html`
   - `students/js/looks.js`, which registers the looks
   - `students/js/boot.js`, which applies the look before first paint
   - `students/js/shell.js`, the hash router and dock
   - `students/js/surfaces/*.js`: now, plan, study, calendar, world, settings, safety
   - `students/css/*.css`: tokens, looks, phone, surfaces, and one file per look, such as night.css and day.css
   - `students/css/fonts.css`: fonts are self-hosted from `students/assets/fonts/`
   - `_headers`: the CSP

## What Flat-lay is

The dashboard is your desk seen from above. Each block of information is a real object on the desk:

| Object | What it holds |
| --- | --- |
| Planner, open across two pages | Left page: greeting, date and today's checklist. Right page: the month and upcoming events. It has index tabs for the pages: Today, Study, World, Plan, Files (map these to the real routes). |
| Round kitchen timer | The live focus block. |
| Printed receipt | The day's totals, plus "nothing in your room is ever taken away". |
| Shoebox diorama | The world or room preview. |
| Polaroids | Life beyond study: sport, music, reading, projects. |
| Material swatch fan | Progress, through the materials the room unlocks. |
| Sticky note | A note to yourself. |
| Pencil, washi tape, coffee ring | Decoration only. |

It comes in two modes, which are the same app with the same information and the same features:

**Panalo World (the "Desk" look)**
- A warm wooden desk.
- Objects lie slightly rotated and overlapping, with ink outlines and offset shadows.
- The baseline palette.
- A handwritten serif italic for the asides.

**Panalo / Black (the "Squared away" look)**
- The same objects on a black cutting mat with a grid and rulers.
- Everything straightened (rotation 0) and laid onto the grid.
- Monochrome, with a single orange accent.
- Geist, Geist Mono, and the wide display face. It should sit close to the current minimal app.
- Switching between the modes animates the desk tidying itself up. With reduced motion, the switch is instant.

## Hard rules

These are not negotiable.

**Do not break or replace what exists.**
- Add Flat-lay as **two new looks** in the existing looks system (`looks.js`, `boot.js`, prefs validation, theme-color, and the Settings and Look pickers).
- Do not remove or rewrite Glass, Signal, Verse, Night or Day.
- Do not change the default look until I say so.

**No changes to data or behaviour.**
- Do not change the data model, Supabase, the router, the timer logic or any feature behaviour.
- This is a presentation layer over the same DOM and data. Where a surface needs different markup, add it behind the look and keep one source of data.

**Accessibility.**
- Rotation, overlap and decoration are visual only.
- DOM order is reading order: greeting, plan, focus timer, events, life, room, progress.
- Every object is a normal focusable region with a heading.
- Text must not be rotated more than about 2 degrees, and text never sits on the wood grain without a paper backing.
- Contrast: WCAG AA in both modes.
- Respect reduced motion (`motion.js`), `device-tier.js` and `perf-guard.js`. Weak devices get a flat, unrotated layout with no textures.

**Users include minors (DPDP).**
- Calm by default.
- No streaks, no loss framing, no countdown pressure, no compulsion tricks.
- No mascot or characters of any kind.
- The receipt shows totals, never streaks or rankings.

**Fonts and assets.**
- Fonts are self-hosted woff2 under `students/assets/fonts/`, with their OFL licences, and are loaded only when a Flat-lay look is active.
- That covers Bricolage Grotesque and a handwritten italic serif (Newsreader italic or similar). Propose the files and the byte cost.
- Art is CSS or inline SVG, not large images.
- Stay within the CSP in `_headers`.

**Pages and phones.**
- Every route must work in both looks: Now, Plan (and Customize), Study, Calendar, World, Settings and Safety, plus the age, parent and setup steps if they sit inside the app.
- Phones get a **second composition**, not a squeezed desktop. The showcase phone mock is the starting point: the planner page fills the screen, the timer sits on its corner, the polaroids go below, and the dock is the tabs.
- Check desktop (1440 and 1280), tablet (820) and phone (390 and 360). No horizontal scroll.

**Git and checks.**
- Work on the branch you are given and commit often with clear messages.
- Before every push, run `node tools/qa/students.mjs`, every `tests/*.test.mjs`, and the lint command from `.github/workflows/tests.yml`.
- Add QA checks for the new looks: each route renders in both looks with no console errors, no horizontal overflow at 390, and focus order follows the DOM.
- Do not open a pull request until I ask.

## Phases

Stop after each phase, show me screenshots (both modes, desktop and phone) or a published artifact, and wait for my answer.

**Phase 0: Survey and questions (no code)**
- Read everything above.
- Report how looks are applied today: what `data-look` changes, which CSS files are per-look, and how Verse changes layout, since it is the closest precedent.
- Report how each surface builds its DOM.
- Ask me these decisions, each with your recommendation:
  1. **The shoebox.** Production World is the globe (`world-gl.js`); the showcase shoebox shows the 3D bedroom from the prototype. Should the shoebox show the existing globe, or should the bedroom (`room3d.js`) come into production? My default leaning: the globe, unless you show me a strong case.
  2. **Look names** for the two modes, for example "Desk" and "Desk · Black" or "Squared away". The two looks should be linked, so that a single switch moves between them.
  3. Whether the World and Black switch should also follow the light and dark setting.
  4. Which pieces of the showcase are not backed by real data today: book pages, material levels, sleep, the sticky note. For each, propose a real source or say drop it. **Never show fake numbers.**

**Phase 1: Design contract**
- Write `design/world/flatlay/SPEC.md` covering:
  - Tokens for both modes (colours, type scale, radii, shadows, rotations, textures, motion durations).
  - Every object as a component: anatomy, states, both modes, and its phone form.
  - The composition of **each route** in both modes at desktop, tablet and phone, with how its objects lay out on the desk.
  - The tidy-up transition.
  - The focus order.
  - The fallbacks for weak devices and reduced motion.
- Show me mockups for any route the showcase did not cover: Plan, Study, Calendar, World and Settings, as a published artifact.
- I approve it before any production code is written.

**Phase 2: Foundation**
- Register the two looks, with boot.js applying them before first paint, theme-color, and the pickers.
- Add the font files and loading.
- Add `students/css/flatlay.css` (plus a Black part), the tokens and the desk and mat backgrounds.
- The looks can be selected and the app is usable with plain styling everywhere.
- Add the QA checks.

**Phase 3: Now.** The full desk, both modes, desktop and phone.

**Phase 4: Plan (and Customize).**

**Phase 5: Study Room.** The timer object leads here.

**Phase 6: Calendar.** This is the planner's month page.

**Phase 7: World.** The shoebox or globe, as decided in Phase 0.

**Phase 8: Settings, Safety, and the in-app steps.**

**Phase 9: Motion and the tidy-up switch.**
- The switch animation, entrance motion and small hover lifts, all calm.
- A performance pass on a weak-device profile.

**Phase 10: Full review.**
- An accessibility pass: keyboard, screen-reader names and contrast in both modes.
- A visual pass against the showcase.
- A cross-browser check (Chromium; also WebKit if Playwright has it).
- Update the docs: `STUDENTS.md`, `DESIGN.md` if needed, the roadmap, and `CHANGELOG.md`.
- Give me a summary of anything you think is still weak.

For each route phase (3 to 8): build both modes, run the checks, screenshot desktop and phone in both modes, push, and stop for my review. If the scope of a phase grows, tell me before going on rather than squeezing it in.

## Start now

Start with Phase 0 only. Give me the CLAUDE.md reminder line, then your survey and the Phase 0 questions.
