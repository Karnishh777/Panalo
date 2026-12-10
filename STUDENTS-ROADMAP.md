# Panalo Students — review, reflection and roadmap

*Written 22 October 2026, after PR #31 and the removal of the Odyssey
look; updated after the distraction-free round and, on 23 October, after
Students became private and solo. Live at https://panalo-5dk.pages.dev/students/. This document looks
back at what has been built, reflects honestly on how it was built, and
sets out what comes next. ROADMAP.md is the original engineering roadmap
for Panalo as a whole; LIMITATIONS.md lists what is known not to work.*

---

## 1. Where it stands

**What it is.** A student's whole day in one place, shaped around a world
that grows as you work: focus raises the real Earth from the sea, finished
tasks light its cities, reading lights its seas, talking to people
thickens its air. Encrypted chat (the same accounts and keys as Panalo
Chat), a calendar, an archive, Drift (things worth a few quiet minutes)
and a safety centre sit around it.

**Stack.** Static site on Cloudflare Pages (no build step, ES modules),
Supabase (Postgres with row-level security, Auth, Realtime, Storage),
Cloudflare R2 for large files through one Pages Function, a GitHub Action
for keep-alive and an encrypted weekly backup.

**Size.** About 70 JavaScript modules (≈16,600 lines) and ≈9,800 lines of
CSS in `students/`; 27 database phases, all recorded in Supabase's
migration history; 32 merged pull requests since 1 October 2026. Every
suite below runs on every pull request (`.github/workflows/tests.yml`).

**Tests.**

| Suite | What it covers | Count |
| --- | --- | --- |
| `tests/migrations.test.mjs` | Every SQL phase replayed on real Postgres (PGlite), acting as signed-in users through RLS | 220 |
| `tests/students-model.test.mjs` | Pure logic: world model, timeline, focus timer, daily, chronicle, quick-add, .ics, places, globe maths | 156 |
| `tools/qa/students.mjs` | The whole app in a browser against a mock Supabase, every look, phone and laptop | 225 |
| `tools/qa/smoke.mjs` | Panalo Chat end to end | all passing |
| other `tests/*.test.mjs` | crypto, attachments, passwords, breach check, util, … | all passing |

---

## 2. What has been built

### Foundations (PRs #9–#11, 1–3 Oct)
- Phase 16–17 schema: student profiles, tasks, focus sessions, events,
  activity log, goals, archive, blocks, reports, rooms with codes and a
  host at the door.
- The shell: landing page, sign-up with a bot check and a leaked-password
  check, the birth of your universe (a cinematic intro with a synthesized
  score and recorded narration, in three device tiers), and the surfaces:
  Now, Study Room, Signals, World, Calendar, Archive, Drift, Safety.
- Moderation (phase 20): a moderator role claimed with a passphrase, a
  reports queue, notes, message removal, suspensions and an audit log.
- Cross-device settings (phase 21): preferences, world lighting, Drift and
  a running focus timer follow you to other devices.

### Law and trust (PRs #12–#16)
- Full account deletion, including files on Supabase and R2 (phase 18).
- Age and parental consent (phase 22): month and year of birth, under-13s
  refused, 13–17 wait for a parent's approval, enforced by the database;
  registration details kept 180 days after deletion, then erased.
- Security logs kept 180 days for CERT-In (phase 23), export of all your
  data, a yearly rules notice, a grievance officer, INCIDENT.md and
  LEGAL.md (a comparison with the DPDP Act and the IT Rules).
- Sign in with your username (phase 25), 10 wrong tries an hour.

### The daily loop and the world (PRs #17–#26)
- The day as a ritual (phase 24): a dawn, an intention, closing the day
  (mood, energy, one thing learned, one good thing) and a journal.
- A weekly chronicle, milestone moments, 28-day seasons and a time-lapse of
  your world growing.
- A photoreal WebGL world with a 2D fallback, moons for goals, a ring for
  showing up, aurora, weather; motion controls; postcards.
- Looks: Glass (default), Signal (black, dot-matrix, one red) and Verse
  (your day in orbit, drawn like a comic torn between universes).

### Polish and features (PRs #27–#29, 21–22 Oct)
- Phone layout across every look; 44 px hit areas; one spacing rhythm.
- Living details in each look's language: the nav marker, presses, task
  completion, numbers that count up, panels that rise in as you scroll.
- Every section gained features: quick capture on Now ("chemistry
  worksheet fri"), a numbered, reorderable checklist with a choice of
  bullets, focus a task straight from its row, a month view and .ics
  export in Calendar, World in numbers and postcards, starred and sorted
  Archive, pinned Signals, Drift interests, a safety check-up, text size
  and a 12-hour clock, keyboard shortcuts.

### The real Earth and friends (PRs #30–#31, 22 Oct)
- Your world is the real Earth: all ocean at first, the real continents
  rising from India outward as you focus (NASA Blue Marble, Black Marble,
  Natural Earth, all public domain), real city lights at night with the
  moonlit ice and desert removed.
- Sign-up codes: an address that already has an account is now told so
  (Supabase sends no code then); pasted codes with spaces work; wrong or
  expired codes are explained.
- Friends on the globe (phase 27): your city, picked by hand from 7,341
  places, shown only to friends you choose from your one-to-one chats,
  until you turn it off, for 7 days or for 24 hours; names on the globe,
  Find turns the world to face them; enforced by the database.

### Verse universes, Odyssey removed (PR #32)
- Verse now slips through every universe in turn: Glass's filmed world,
  Signal's LEDs, gilded, noir and 8-bit, each once before any repeats.
- The constellation map in Signals takes each look's own colours.
- **Odyssey removed** at the owner's request, with the whole cinema engine
  behind it (`js/cinema/`, `css/cinema.css`, the film grade in the world
  renderer). A device that had Odyssey saved opens in Glass.

### Distraction-free, and the clean-up (this round)
- **Back to the main idea.** Panalo exists to help a student get their work
  done, with the world as a quiet reflection of it. Over a month of
  features that idea had been crowded out — see §3, item 8. This round:
  - **Calm by default.** Nothing moves on its own unless you turn on
    Settings → Display → *Lively effects*: no drifting petals, press
    bursts, counting numbers, Verse spray, glitches, slips, twitching
    titles, pulsing stars or blinking clock colon. Reduced motion still
    wins over everything.
  - **Now leads with the next step**: the running block, else the task due
    soonest, else "Begin a 25-minute focus" — one button from focusing.
    The unread count left the headline; "Due soon" now comes before
    Signals.
  - **The focus shield**: during a running block, anywhere in the app,
    unread counts hide, nothing celebrates, the dawn and the weekly story
    wait, and one quiet line under the bar says what you're on and how
    long is left, linking back to the Study Room.
- **CI**: lint, every unit and model test, the migration replay on real
  Postgres, the `supabase-all.sql` check and both browser suites run on
  every pull request.
- **Migration history fixed**: phases 22–26 recorded in Supabase.
- **Offline start, tried and withdrawn.** Registering the service worker
  for Students broke every reload: the site's CSP applies to the worker,
  so its fetch of the Supabase library from the CDN was refused and the
  page started with nothing (no globe, no stars, scroll counter stuck at
  000 %). The worker is back to Panalo's own files only and Students no
  longer registers it; a browser reload test now runs in CI with the
  worker on. The landing's ribbons and petals now follow *Lively effects*.
- **Leaked-password protection**: Supabase's switch needs the Pro plan, so
  it stays off; the app's own check (Have I Been Pwned, k-anonymity) covers
  sign-up and every password change. Only direct API calls skip it.

### Private and academic (23 October)
At the owner's direction, Panalo Students is now wholly a tool for a
student's own studies. Nothing anyone does in it is shown to anyone else.
- **Removed**: Signals (all chat, circles, classes, rooms, the sky map),
  join codes and invite links, friends on the globe, presence ("online"),
  files shared into chats, blocking and reporting people, the postcard's
  share button. About 2,800 lines of JavaScript and the CSS behind them.
- **Phase 28** erases the cities people chose for friends on the globe
  (tables, functions and the hourly purge go too) and every room join
  code. Panalo Chat's conversations are untouched.
- **Privacy & data** replaces Safety & privacy: who can see you (nobody),
  help lines, a check-up, your data to download, questions and requests
  about it, and deleting your account. The privacy notes and the rules
  say the same.
- The dock is Now · Study · Calendar · World · More; the landing says
  *Focus. Plan. Keep.*

### The logo, and v0.1 (23 October)
The logo is **Ascent** (chosen from four premium concepts on a design
canvas): a p whose bowl is a small world and whose stem is a beam of focus,
with a bead of light in orbit. One shape, three materials that follow the
look. With it, Panalo Students is released as **v0.1** (CHANGELOG.md, tag
`students-v0.1.0`). **v0.2** is next and large; its scope is set here when
work begins.


### v0.2.0, first part: clean-up and the setup (23 October)
The cut list, done: the intro film and its score, the landing's 0-to-100
gate, Drift, the weekly chronicle film, seasons, the time-lapse and the
link to Panalo Chat are gone. In their place, **the setup**: about 90
seconds that ask board, year, subjects (Cambridge IGCSE, AS and A Level
with syllabus codes, the subjects of a real school timetable; CBSE 9 to
12), how each subject is going, the aim, the school day, boarding or
travel, sleep, tuition and exams coming up. Phase 29 stores it. Next: the
planner, Today's next step and guided sessions, built on it.

### v0.2.0, second part: the planner (23 October)
Built on a research report (learning science, student models, wellbeing,
exams, Indian context, products): a question bank of 689 checked
questions over 18 Cambridge syllabuses; per-topic mastery, memory and
per-subject pace; each day's real room; and the weekly plan of quick
checks, learn, practice and review blocks. The Plan page, today's plan
on Now, a check with explained answers after every block, results that
re-plan. Phase 30 stores the progress. Next: the setup and the rest of the
UI revisited around the plan, then Pan (the AI) where only it can help.
---

## 3. Reflection: how it was built

An honest look at the process, by the agent that did most of the work.

### What went well
- **The database is tested as a database.** Every phase is replayed on real
  Postgres and probed as real users. That caught, before production, a
  `now()` inside a CHECK, per-row `auth.uid()` calls, a missing foreign-key
  index and a consent trigger reading a column a table doesn't have.
- **Privacy decisions were made by the database, not the UI.** Who can see
  a place, a report, a minor's data or a message is enforced in RLS and
  definer functions, so a bug in the app can't widen it.
- **Visual work was checked by looking at it.** Screenshots of every look,
  phone and laptop, before each merge, found real problems: Greenland
  rising before India, moonlit deserts glowing like cities, a seam along
  the date line, a stray "null" under the tasks.
- **Small, reviewable pull requests**, each with tests and a clear body.

### What went badly, and what to do differently
1. **Odyssey was built three times and then removed.** First a camera
   through space, then a ship's console, then a sky-god — none matched
   what was wanted, and each was a few thousand lines. *Next time:* for a
   whole new look, agree on two or three still mock-ups first (one
   screenshot each, an hour's work), and build only the chosen one.
2. **Asking too late.** "Make it a fictional god" was clarified only after
   a rebuild was already done. A design direction is the owner's call;
   ask before building, not after.
3. **The test browser misleads about visuals in motion.** Headless Chromium
   renders WebGL in software, slowly; a blank frame in a screenshot cost
   an hour of debugging that turned out to be the test machine, not the
   app. *Next time:* check animations on a real device (the live site on a
   phone) before chasing them in screenshots.
4. **Live verification is blocked.** The test browser can't reach the live
   site (certificate error); deploys were verified by comparing files
   instead. A real-device check by a person is still needed after each
   deploy.
5. **Migrations were applied outside Supabase's migration history.**
   Phases 22–26 were live but missing from `list_migrations`. *Fixed:*
   recorded this round; apply future phases with `apply_migration`.
6. **Documentation drifts.** LIMITATIONS.md §9 still said there was no
   moderation UI and no age check after both shipped (corrected in this
   round). *Fix:* update the limitations file in the same PR as the
   feature.
7. **No CI.** Every suite ran by hand, so a broken test could merge.
   *Fixed:* `.github/workflows/tests.yml` runs them all on every PR.
8. **The main idea got buried.** Each feature was reasonable on its own,
   but together they pulled attention away from the work: Now opened on a
   greeting, a dial and an unread count, with "Begin focus" in its third
   panel; decorative motion ran everywhere by default; unread badges,
   celebrations and the weekly story could interrupt a focus block; and a
   block was protected only inside the Study Room. *Fixed* this round (see
   §2). *Next time:* ask of every feature "does this help a student start
   or finish their work?" — and make anything that doesn't opt-in.

---

## 4. Known issues and risks (by real risk)

| # | Risk | Why it matters | Fix |
| --- | --- | --- | --- |
| 2 | Storage ceiling | 1 GB on Supabase (10 GB with R2) and files are the most used feature | Bind R2 everywhere, per-file size and type limits already exist; add a usage view for the operator |
| 3 | Data requests need someone looking | A moderator sees an open-request count only while the app is open | Email or push the moderator when a request arrives (needs custom SMTP or Web Push) |
| 4 | Students has no push | No reminders when the app is closed | Web Push for focus end and deadlines (needs VAPID keys and a sender) |
| 5 | Supabase leaked-password protection is off | Its switch needs the Pro plan; direct API calls skip the app's own check | Keep the app's check; turn the switch on if the project moves to Pro |
| 6 | Fonts from a CDN | A CDN failure degrades the look | Self-host the fonts the default look uses |
| 7 | Accessibility not audited by a person | Screen-reader and keyboard paths were tested by script only | One session with NVDA/VoiceOver; fix what it finds |
| 8 | Tests run against a mock | CI can't prove the live project's RLS or realtime | A nightly sign-in check against a staging project |
| 9 | English only | Many students in India learn in Hindi, Tamil and others | Extract strings; Hindi first |

---

## 5. Planned next (the committed backlog)

**Order set by the owner (29 October 2026), ahead of everything below:**

1. **Finish the Cambridge curriculum** (IGCSE, AS and A Level): every
   subject has papers, a question bank with at least three questions a
   topic, exam-style questions, examiner-report advice and photo marking.
2. **UI: improve the existing interface** (the owner's decision, 2
   November 2026). A full redesign ("Observatory") was built and then
   withdrawn; the earlier interface is kept and enhanced instead. Kept
   from the redesign: the more detailed Earth and the Contact page.
   **Updated 9 December 2026 (the owner):** the original look comes back
   (v0.3): Pan the mascot, the asteroid wallpaper, rising embers and the
   subject guardians; the ember-accent rework (PR #91) and the Night and
   Day looks are removed, leaving Glass, Signal and Verse. The timetable
   is a few calm subject sessions that adapt to the student, and a
   session is logged with proof (a question or a photo).
3. **ICSE and ISC, grades 9 to 12** (CISCE): syllabuses, papers, question
   banks and exam-style questions, as for Cambridge.
4. **CBSE, classes 9 to 12**: on hold until ICSE/ISC is done.

### The idea, updated (the owner, 2 November 2026): all of life grows the world

**Approved by the owner (2 November 2026); built in phase 38 and v0.3.** The longer setup that plans these areas into a more detailed timetable is built too (phase 39).

Panalo is not only for academics. The world grows from every area of a
student's life: study, and also sport, reading, rest, time with people,
making things and more. This fuses the current world (study only, since
phase 37) with the earlier one (reading, making, moving, resting and
people), and adds new things to the globe. **Proposed mapping, for the
owner to approve or change:**

| Area | What you log | What it does to the globe |
| --- | --- | --- |
| Study | focus sessions, questions, papers (as now) | land rises (all time); forests = chapters covered; seas glow = chapters known; aurora = marks |
| Time with people | minutes with family and friends | **city lights** spread on the night side, and thin arcs of light join cities |
| Sport and movement | minutes of sport, walking, dance, yoga | rivers and green valleys brighten; the sea's waves come alive |
| Reading (not for school) | minutes or books | the **sky**: stars and constellations brighten around the world |
| Rest and sleep | a good night's sleep, a calm break | **moonlight** on the night side, and a calm, clear night sky |
| Making things | art, music, writing, code | the **atmosphere** glows with colour at the edge of the world |
| Outdoors and nature | time outside | clouds part over the land; a brighter, bluer day side |
| Helping | chores, volunteering, helping at home | towns appear between the cities |
| Showing up | any of the above on 5 days of 7 | the **ring** (as now) |
| Time away | days with nothing logged | clouds gather, and clear when you're back (as now) |

How it is logged, kept calm: one sheet when closing the day ("What else
did you do today?"), one tap per area with a rough time, all optional,
nothing counted against you, never a streak. Private, like everything
else. More areas can be added from Settings later (music practice,
faith, a club, a part-time job).

Also on the globe (from the owner's notes): the city lights and the night
side are being improved (done in part: real cities now show at night, a
faint earthshine shows the continents), and the GPU globe should work on
more laptops (a blocklisted driver no longer forces the flat 2D globe).

### UI, section by section (set by the owner, 2 November 2026)

The existing interface is improved one part at a time, in this order.
For each: review what is there, list ideas (edit, add, remove), the owner
picks, then it is built, tested and merged before the next part starts.

1. **The opening page** (landing) ← now
2. Sign in and sign up (the crossing), the age and parent steps
3. The setup (the first questions)
4. Now
5. Plan (and Customize, the block check)
6. Study Room
7. Calendar
8. World
9. Settings, Privacy & data
10. The parent page and the legal pages

**The opening page: ideas to choose from** (revised 2 November 2026,
after the world was put back at the top of the page, and with web
research on landing pages; sources at the end). Its sections today:
Arrival (the words, and the world with its controls), The cast (subject
guardians), 01 The idea, 02 Inside (world demo, the five spaces),
03 In numbers, 04 Is this for you?, 05 A letter, 06 Safety and privacy,
07 Questions, Launch, footer.

*What the research says, in short:* a visitor should understand what
the app is within about five seconds (headline, one line, one visual,
one main button); a hands-on demo right under the first screen, with no
sign-up, works better than describing features; the page must load
fast, because each second of delay loses people; for an audience of
teenagers, safety and privacy belong in the main page, not only the
footer, written for parents too, and framed as trust, not surveillance.

*Edit:*
- E1. Headline for the new idea. "Every topic is a step up" speaks only
  of study. Suggested: "A world made of what you actually do." with the
  line "Study, sport, reading, rest, friends: a calm plan for all of it,
  and a world that grows from every part."
- E2. One main button in the first screen ("Start"), and "I already
  have an account" as a plain link, so the choice is clear.
- E3. The world demo's sliders follow the real world, all of life:
  study hours → land, time with people → city lights, sport → rivers and
  green, reading → stars, rest → moonlight, making things → the glowing
  air, days away → clouds.
- E4. Remove the Archive left-overs ("files" in The idea, Safety and
  the questions; the letter's "shelf"; the marquee's notes lines) and
  correct "06 spaces" to five.
- E5. Speed: show a still picture of the world at once, and start the
  live GPU world when the page is idle; lighter on weak phones (no
  ribbons and embers there).
- E6. One image throughout: the world. Retire the climb words ("Start
  the climb", "the mountain will wait").
- E7. Questions to add: "Is it only for studying?", "What does Pan (the
  AI) do, and is it on?", "Does it work on a school laptop?". The
  footer version shows the real one.

*Add:*
- A1. Try a day, no account: tap what you did today (an hour of study,
  football, a chapter of a book, a good sleep, time with friends) and
  watch the world change, on the real model. Right under the first
  screen.
- A2. Day and night on the first screen: one tap turns the world to
  night, where the city lights (time with people) show.
- A3. How it works, in three steps: tell it your subjects and your week;
  it plans around school, prep and sleep; you live your life and the
  world grows from all of it.
- A4. For parents, in the page itself: consent for under-18s, what is
  kept and what never is, no chat or feed, the Grievance Officer.
- A5. What's covered: every Cambridge syllabus with its code, searchable;
  ICSE and ISC next, then CBSE.
- A6. A sample exam-style question with its mark scheme and the
  examiner's advice.
- A7. Install it on a school or boarding laptop (Edge or Chrome), with
  the keyboard shortcuts.
- A8 (later, needs a partner and money). Something real: a milestone of
  the whole community funds something in the real world, the way the
  Forest app plants real trees.

*Remove:*
- R1. The kanji numerals on the section labels.
- R2. Is this for you? (the scrolling lines).
- R3. In numbers, or replace it with honest facts (syllabuses covered,
  questions, "0 ads").
- R4. The letter, or shorten it to three lines.
- R5. The cast (the subject guardians), if there are to be no
  characters at all.

*Sources:* [Zoho landing page checklist 2026](https://www.zoho.com/landingpage/landing-page-checklist.html),
[Framer: landing page best practices](https://www.framer.com/ja/blog/landing-page-best-practices/),
[SaaSHero: landing page trends](https://www.saashero.net/uncategorized/top-landing-page-design-trends/),
[Guideflow: embedding demos](https://www.guideflow.com/blog/embed-demos-landing-pages),
[Userpilot: SaaS landing pages](https://userpilot.com/blog/saas-landing-pages/),
[Apexure: children's course landing page teardown](https://www.apexure.com/landing-page-examples/master-hobbies-landing-page),
[Circle of Trust (teen and parent app study)](https://htirlab.github.io/papers/circle_of_trust.pdf),
[Forest app](https://forestapp.cc). Most landing-page sources are
vendor blogs; their numbers are not independently checked.

Done: CI, migrations 22–26 recorded, LIMITATIONS refreshed, calm by
default and the focus shield, Students made private (phase 28), and **the
logo** — Ascent, adaptive to each look, as favicon, home-screen icons, in
the bar and in a new sharing image — and the **v0.1 release**.

1. **Web Push for Students** — a notification when a focus block ends or a
   deadline nears (each opt-in, quiet hours respected,
   silent during a focus block, never streak pressure). Needs VAPID keys
   and a small sender (a Supabase Edge Function or Pages Function).
2. **A real-device check** of calm mode and the focus shield on a phone.

The old task "Cinema 2–8" (seven more cinematic looks) is **dropped**: it
depended on the Odyssey engine, which is gone. If a fourth look is wanted
later, start from mock-ups (see §3).

---

## 6. Ideas that would make the app better

Grouped by what they do for a student. Each keeps the house rules: a
forgiving rhythm, never streaks or guilt; private by default; minors
protected; the Study Room quiet.

### Learning, not just tracking
- **Flashcards with spaced repetition**, made from a topic or pasted
  notes; due cards appear on Now; reviewing them counts as focus.
- **Exam planner**: pick an exam on the calendar, list its topics, and get
  a gentle plan of sessions back to today that adapts when you miss one.
- **Focus insights**: your best hours and days, deep vs. scattered blocks
  (phase 26 already records it), what helps — shown monthly, not daily.
- **Notes in the Archive** (rich text, linked to a subject and a task).

### Wellbeing
- **Break suggestions** after long sessions (a walk, water, eyes off the
  screen), tied to the existing Move and Rest logs.
- **Sleep window**: the app dims and goes quiet after a time you choose.
- **Mood over a season**, from closing the day — private, shown to you only.

### Reach
- **Hindi, then Tamil and other languages**; dates and numbers per locale.
- **Installable app**: a proper PWA (icons, offline start), then a
  Trusted Web Activity for the Play Store.
- **Lighter mode for weak phones**: the 2D world, no film, fewer effects,
  chosen automatically and switchable.

### For schools (later, and carefully)
- **Verified class spaces** with a teacher role, assignments that land on
  students' calendars, no access to students' private data.
- **A parent view** for under-18s that shows only what the student chooses
  to share — never their journal, never their files.

---

## 7. The complete roadmap

| When | Theme | Items | Done when |
| --- | --- | --- | --- |
| **Done** (this week) | Clean up and focus | CI; migrations 22–26 recorded; LIMITATIONS refreshed; calm by default; next step on Now; focus shield | Every PR runs all suites automatically; nothing moves or interrupts unless asked |
| **Next** (2–4 weeks) | Identity and reach | Web Push (opt-in); installable PWA (logo and icons are done) | A focus-end notification arrives with the tab closed |
| **Next** | Learning | Flashcards with spaced repetition; exam planner | A student can plan an exam and review cards from Now |
| **Then** (1–2 months) | Deeper study | Focus insights (monthly); notes in the Archive, linked to subjects and tasks | A student can see their best hours and keep notes next to their tasks |
| **Then** | Wellbeing | Break suggestions; sleep window; season mood view | Long sessions offer a break; the app goes quiet at night if asked |
| **Then** | Reliability | R2 everywhere; moderator alerts; self-hosted fonts | A data request pings a moderator within a minute |
| **Later** (quarter) | Languages and stores | Hindi, then Tamil; Play Store via TWA | The app runs in Hindi end to end and installs from the Play Store |
| **Later** | Schools | Verified classes, teacher role, assignments; parent view for under-18s | A teacher can set work that lands on students' calendars, with no access to their private data |

---

## 8. Working with agents on this roadmap

Claude Code's `/agents` command creates reusable sub-agents; these four
would fit this project (each a file under `.claude/agents/`):

- **qa-runner** — runs every suite (lint, unit, model, migrations, Students
  QA, smoke), reports failures with the failing check and its output, and
  never edits code.
- **migration-reviewer** — reads a new `supabase-phaseNN.sql`, checks RLS on
  every table, `(select auth.uid())` in policies, indexes on foreign keys,
  definer functions with `search_path = ''`, consent triggers, and that
  `tests/migrations.test.mjs` covers it.
- **look-auditor** — screenshots every page in every look on phone and
  laptop and lists what's broken (overflow, overlap, contrast, a stray
  "null"), with the screenshot path for each.
- **docs-keeper** — after a feature PR, updates STUDENTS.md, LIMITATIONS.md
  and this roadmap so they match the code.

A design direction for anything visual starts with mock-ups for the owner
to choose from, before any agent builds it.
