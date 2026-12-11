# Changelog — Panalo Students

Releases of Panalo Students (`students/`), newest first. The version shown
in the app (the More sheet and the landing's footer) comes from
`students/js/version.js`; bump it together with an entry here, and tag the
merge commit `students-vX.Y.0`.

## v0.3 — the original look, a calm timetable

The owner asked (9 December 2026) for Panalo's original look back and a
timetable a student can actually follow.

- **A plan that answers back, a question bank, a world you can read**
  (11 December, the tenth round). The owner: the calendar ignored the
  plan, Now's little calendar was childish, the plan should react to what
  a student does, the question backend was weak, and the world "not that
  great". The Calendar now shows the plan's sessions and the chosen
  papers' dates in the day, week and month views. Now's month reads like
  a planner: dates, one thin line a day in its subjects' colours for time
  studied, dashed for what's planned, a mark for an exam, today ringed.
  Today's blocks each say why they're there, Today lists what's done,
  moved on and added since the morning, and a free focus session on a
  subject with work today can count toward that block. Every question now
  keeps its result: a status (not tried, needs review under 75%, strong,
  solved) and a retry ladder (missed, again in 3 days, a checkup a week
  later, mastered), with due retries asked first. That fixed a fault: a
  topic's list of asked questions could outgrow the 2,048 bytes its
  column allows (2,166 at 60 entries, measured), after which the topic
  couldn't be saved; it keeps 30 now, and no topic has more than 14
  questions. From that, after topiqal.in but only the essentials: a
  question bank for each subject (every question numbered by topic, one
  square each by how it went), a mistakes notebook, and sets made from
  chosen topics, 5, 10 or 15 questions, timed by a clock that counts up.
  No points, no ranking, no streak. In World, hovering a row of the legend
  shows that feature at full on the globe, turning it to night for the
  aurora and the lights; the globe fits the first screen and stays in
  view. The header is calmer (the level and the clock in one pill, the
  nav a quiet track), Study's pickers match, and the app has a footer.
  Pieces left out of a card no longer print as the word "null".
- **Calm motion, smoother pages, ready to launch** (11 December, the ninth
  round). Plan's motion was "too random": it now has one easing and two
  lengths, and moves only what changed (the tab pill, a part fading up
  once, a block ticked off, folding or gliding to its new place); the
  cascades, pops, hover lifts and pointer drift are gone. Pages were
  "clunky": Glass brought every page in out of a 14 px blur for 900 ms
  over glass that blurs what's behind it, the heaviest thing a browser
  can draw; it is now a 320 ms fade and a small lift. The entrance also
  started two frames after a page showed, so a page flashed whole, hid,
  then faded in; it starts at once now. The main pages' code is fetched
  while the app is idle (not on a data saver or 2G), so a first visit
  doesn't freeze, and World shows before its globe, which fades in a
  frame later (it blocked for half a second). The bar's moving colour
  line, the level bar's shine and today's candle pulse repainted all the
  time and moved on their own: lively effects only now. For launch:
  Lighthouse on a phone gives the landing and privacy pages 100 for
  accessibility, best practices and SEO; the landing's guardians overlap
  less on phones so each is a real tap target; text links have a 28 px
  tap area; the landing's main picture is preloaded and the guardians
  have 360 px copies (tools/art/thumbs.py) for small screens, which took
  the main picture from 4.1 s to 1.35 s on a mid-range phone over 4G.
- **Ticked off, and blocks that move** (11 December, the eighth round).
  When a block leaves today because it was done (in a quick check or a
  Study block: its topic moved on), its row stays a moment, a ring closes
  round a tick in the subject's colour, and the row folds away. A block
  that leaves today otherwise (skipped, moved, a day taken off) slides out;
  one new to today slides in with its subject's glow; and every block on
  screen before and after glides from where it was to where it is, its
  session card as one. A change made in a sheet waits for the sheet to
  close, so it is seen; a block finished in Study ticks off when you come
  back to Plan the same day. The week card's numbers count to their new
  values with lively effects, and give a small pulse otherwise. A redraw
  no longer replays Plan's arrival (rises, rings, dots); only what
  changed moves. The hero's breathing and Start's shine, which move on
  their own, now play only with lively effects (Settings, Display).
- **The quick check scrolls, no underlines, Plan in motion** (11
  December, the seventh round). The quick check's answer card was still
  cut off: the sheet's body is a grid with a fixed height, so its rows
  shrank to fit and the card slid under the Next button rather than
  overflowing into the scroll. Sheet rows are now as tall as what's in
  them, and answering scrolls to the explanation and Next. Links inside
  the app no longer have underlines: text actions are the sky colour and
  semibold, and Plan's subject links (Papers & dates, Exam-style
  questions, Past-paper marks, Redo check-in) and "The whole week" are
  quiet pills. Plan moves: one pill slides to the tab you pick, each part
  rises in order, the rest of the week's rings fill one after another, a
  subject's chapters light up in syllabus order, the hero figure drifts a
  little under the pointer and breathes at rest, and Start has a slow
  shine. Reduced motion and lite mode stop all of it.
- **One grid on Now, Other days beside Results, sheets that scroll**
  (11 December, the sixth round). Now's first screen (head, game card,
  four tiles) sits on one four-column grid: the head ends where Results
  ends, the game card spans Best time and Subjects, and the plan and Today
  below sit on the same columns. Together they fill the window, larger,
  so today's plan starts just below the fold rather than peeking in. Pan
  has a row along the bottom of the game card. Card links are small pills
  with a chevron rather than underlines, and "Set today's one thing" is a
  field to tap. Plan's rest of the week moved from the side card to a
  fourth tab, Other days, beside Results. Sheets now scroll: the form
  inside a sheet wasn't a column, so a long sheet grew past the window and
  its buttons were cut off. Now the body scrolls between a fixed head and
  foot, Check-in's and the quick check's own button rows stay at the
  bottom, and phones size sheets to the visible height. The sign-in panel
  scrolls from the top: centring had pushed a tall form's top out of
  reach.
- **Now's first screen, a game and a sky of your subjects** (11 December,
  the fifth round). Without scrolling, Now shows the greeting, the next
  step (its subject's mark, how soon it starts, Start in its colour), the
  game card, four tiles, then today's plan and the Today card whole. The
  globe, which the fold used to cut in half, moves to a row of its own
  below. The "Your world" card is gone. The game card
  (`model/progress-game.js`, tested) shows your level: points earned only
  by learning (focus minutes, chapters covered, reviews, results), titles
  from Spark to Galaxy, never lost. Beside the rings are three quests for
  the day, each ticked when done; clearing them all, or reaching a new
  level, makes Pan cheer and stars burst. No streaks, nothing lost by a
  day away. The level also sits in the bar (`level-chip.js`) as a ring
  that fills towards the next one, and Glass draws a slow line of the
  subjects' colours along the bar's edge. The first tile is a study index
  in candlesticks (`studyCandles`, tested): your last seven days of minutes
  each day, green when a day beat the one leaving the week, red when it
  fell, the wick showing the dip. The other tiles each take their own
  colour. Today's plan reads along a line, each session a card with its
  mark, the running one lit and past ones dimmed. How you've worked has
  depth: bevelled cells, glossy fills, today in gold. Now's sky is every
  subject at once (`setGallery` in `nebula.js`): a nebula or spiral galaxy
  each in its own colours, around the calendar's nebula, which is also
  Calendar's own sky now.
- **Room to think, each look its own, a fuller dashboard** (11 December,
  the fourth round). Sheets have room and a system (`css/sheets.css`):
  wider, ruled section labels, labelled fields, a progress bar in
  Check-in, each question its own block, the chosen answer tinted in the
  subject's colour instead of a white pill; Papers are cards with a tick.
  A quick-check question follows the shape of a good past-paper tool: a
  pip for each question, the question on its own card, lettered answers,
  and a card that names the answer and says why. Signal and Verse have
  their own art and sky (`look-art.js`, `css/look-art.css`): in Signal the
  guardians are white LED dots and Pan is red, over a black dot grid with a
  slow red scan; in Verse they are inked like a comic, over two torn
  universes with speed lines. The week's day tiles lay out name, ring and
  minutes in every look (the minutes had slipped behind the ring and showed
  as a stray glyph by the date). Now gains four tiles (this week against
  last, results, your best time of day, subjects touched), "When you study"
  (a heat map of the last four weeks by weekday and part of day) and
  "Where the time goes" (a ring by subject), each with one plain line of
  insight (`dash-cards.js`, `model/dash-stats.js`; no streaks, no ranks).
  The Today card no longer counts days ("5 of the last 7 days", "today's
  star is still unlit"): a tally of days is a streak by another name.
  The Earth looks sharper on every device: the shader sharpens the map it
  has against its own softer copy and adds a fine grain of ground seen
  close, and the 2D globe gets crisper colour and an atmosphere, with no
  bigger download.
- **Rewarding, and Now as a dashboard** (10 December, the third round:
  "the app is not rewarding except the globe"). A result gets a word: full
  marks "Full marks. Nice one, bud.", a low mark "No problem, dude. Let's
  crack the next one." (`cheer.js`, `model/verdict.js`), as a card after
  adding a result and inside a quick check's summary; never a telling-off,
  no counts. Today's plan finished shows a full ring and what the day held,
  not a line of text. Every button press strikes a little star: a streak
  of light and a few sparks in the subject's colour (`stars.js`; off under
  reduced motion). Rings have depth: a gradient arc, a bright cap, a glow
  when full. The subjects on the Plan card are drawn marks, an atom, a
  flask, a helix, and so on, in place of cropped faces (`subject-icons.js`).
  Now is a dashboard: three rings (today, the week, blocks) with Pan beside
  them saying where the day stands (he left the headline, where he looked
  stuck on), the day orbit, and "How you've worked", a calendar of the last
  five weeks whose days fill with their subjects' colours (`work-grid.js`;
  a picture, no streak). The nebula has more character: bright filaments,
  dark dust pillars lit at the edges, a few spiked stars, a slow drift and
  the odd shooting star. The account menu no longer links to Panalo Chat.
- **A nebula, subject colours and shapes by role** (10 December, the
  second round: "change the backdrop and the indigo colour", squircles
  "not that great for some areas", "the characters cutout is too off and
  the glow is too ai ish"). Violet is gone again (Maths' colour is coral
  now). Behind the app in Glass is a nebula drawn on the device's GPU
  (students/js/nebula.js): one of its own for each subject, painted once
  at the screen's resolution and cross-faded with a slow push when you
  choose a subject on the Next card or Now's next step points at one;
  without WebGL the painted wallpaper stays. Colour answers what you do:
  the main button is white and takes the subject's colour on hover, every
  button presses in when clicked, and links, rings, the nav underline and
  the Study ring glide to the chosen subject's colour. Shapes follow
  their role: scene cards large and rounded, numbers in small square
  tiles, sessions and subjects as flat rows with a colour edge, tabs and
  chips as pills, squircles for buttons only. Type follows its role:
  Oxanium for numbers, times and page titles; Geist for reading and
  headings (the chapter title is no longer shouted in capitals); Geist
  Mono for small labels; Instrument Serif for Plan's one quiet line. The
  Next card shows one guardian at a time, framed like a poster and fading
  into its scene, with no lightning or coloured halo laid over it; the
  others are round portraits to choose from.
- **Orbit, a redesign of Glass inside the app** (10 December: "the
  chapter dialog should go up right to THIS WEEK", "something is feeling
  off, redesign the ui"; references from Panalo World, Apple Fitness and
  the owner's space videos). The owner allowed violet accents for it, an
  exception to the no-violet rule, and chose a techno display face
  (Oxanium, self-hosted, SIL OFL) and Fitness-style rings. Plan opens on
  the Next card with the week beside it: the week, today and the
  sessions in big numbers, the rest of the week as rings, and the
  check-in while it is owed; the tabs follow. A subject's readiness is a
  ring in its colour. Cards are glass squircles with no cut corners; titles
  are Oxanium, buttons and nav sentence case; the main button is violet.
  On a phone the Next card comes first, then today's sessions, then the
  week. Now's next step keeps Start beside it; Study takes the same type.
  Pan, the asteroid wallpaper, the embers and the guardians stay. Ideas
  only from Panalo World (its Up next card and week-in-numbers band);
  nothing in students/ loads from it.
- **Calmer finish** (10 December: "make study minimalistic", squircle
  buttons, "a softer less contrast more premium" glow). Study is the ring,
  what you're working on and Begin; Tasks, Length & sound and Sessions sit
  behind one quiet row. Buttons, chips and tabs are squircles in every
  look (a true squircle where the browser can draw one). The ember is a
  paler amber with a soft lit button; the embers are fewer and dimmer. The
  rest of the week on Plan is a strip of day tiles: date, a dot per
  subject, a bar for how full the day is.
- **Shorter pages** (10 December: "the users only want what they want to
  see"). Plan is in three tabs (Today, Subjects, Results), one at a time,
  remembered on the device; each subject is one row that opens on tap.
  Now leaves out empty panels; World's legend is one line a feature, its
  explanation on tap. On a phone, Plan went from about 3,700 px to 1,800,
  World from 3,650 to 2,870 and Now from 2,100 to 1,830.
- **The original look is back** (as at 58a3b94, 29 Oct): Pan, the small
  star of molten light with a blue scarf (beside the greeting, asleep by
  your world, in the setup, the block check, Customize, the Plan hero and
  the landing's cast), the painted asteroid wallpaper, rising embers and
  the subject guardians. The ember-accent rework of PR #91 is reverted.
- **Three looks: Glass, Signal, Verse.** Night and Day are removed; a
  saved Night or Day opens as Glass.
- **A calm timetable that adapts** (model/sessions.js). A day is two
  subject sessions on a school day, three on a day off (four on a crash
  day; one more in exam season), each 20 to 60 minutes of one subject's
  tasks back to back, on the quarter hour, ten minutes apart. Subjects
  rotate across the week, the weakest goes first, session length follows
  how long the student really focuses, and a day eases towards what they
  really do when it's far below the plan. No schema change.
- **Sessions on Now and Plan:** one card per session, its tasks as single
  lines. Layout adapted from Panalo World's Plan screen
  (panalo-world/art/parts/plan.body).
- **Show what you did:** a focus block is logged with proof, by answering
  a question on what was studied or adding a photo taken during it. The
  photo stays on the device (IndexedDB), shrunk to 1280 px. Minutes are
  recorded either way; an unproven session only shows "Add proof".
- **Kind words after a missed day,** adapted from Panalo World's
  motivation lines (the LINES object in panalo-world/mockup-3d/adapt.js).
- **A livelier, smoother background:** the wallpaper drifts slowly, embers
  rise and now and then a small asteroid passes, by default (still with
  reduced motion or on a struggling device). The WebGL globe keeps its
  frame rate on slower devices by drawing fewer pixels instead of fewer
  frames.
- **Fixes:** no "45%" readiness before a subject is checked; Plan's
  subject strip keeps whole names; Plan rows no longer wrap to four lines
  on a phone.

## v0.2 — in progress

Panalo Students becomes a second brain: it asks once, plans for the
student, and shows results. The plan is in STUDENTS-ROADMAP.md; Pan, the
AI, runs as "Pan Lite" (our own planner code does the planning; the AI
only where nothing else can).

**0.2.0 (in progress)**
- **Checks stop re-asking the same questions.** Each topic remembers the
  questions it asked and when; a check asks unseen ones first, then the
  ones asked longest ago, and asks fewer at a time where a topic has few.
  A right answer to a question seen in the last two weeks counts for a
  third, and all-right on repeats is "Good", not "Easy", so mastery and
  the next review aren't overstated. Questions may carry a difficulty.
- **The planner, corrected (from the review).**
  - **Exam days:** a subject rests on its exam day; the sitting is kept
    busy; study that day starts after the exam; the evening before is two
    short reviews at most; no timed past paper the day before, of or after
    a real one; and nothing is planned for a subject after its last exam.
  - **Homework counts:** school days keep time for homework (about 45
    minutes in grade 9, an hour after, or the student's own answer, asked
    in the setup); a boarder's prep keeps time for it too.
  - **Weak topics get practice:** a due topic that's still weak is
    practised (or learned) instead of another short review.
  - **Calendar exams match whole words:** "Physics test" no longer counts
    as a Computer Science exam; "Maths" counts for Mathematics.
  - **Sleep:** study ends eight hours before *tomorrow's* wake-up (a Sunday
    before school ends earlier than a Saturday).
  - **Crash days stay humane:** at most the usual cap plus an hour on a
    school day, the weekend cap otherwise.
  - **Coursework isn't a timed paper:** Global Perspectives' report,
    project and essay, and speaking tests, get no past-paper blocks; an
    exam series can be chosen until eight weeks in.
  - **Sentences understood better without Pan:** "1.5 hours" is 90
    minutes; "skip maths tomorrow" skips Maths that day only; "after 9 on
    Saturday" no longer moves every day to 21:00; "no study before 6 am"
    and "maths is hard" are understood.
- **Safety fixes from the review.** Nothing is stored for an account until
  a date of birth is on record, and an error checking it keeps the door
  shut instead of open. A parent's "no" stands: only that parent can change
  it. Pan checks consent and has a daily cap for the whole service.
  Deleting an account (or a parent withdrawing consent) now removes the
  person's uploaded files too. A failed load (a weak connection) can no
  longer save over a student's progress or rerun the setup over their
  answers; the app keeps trying quietly and says when everything's back.
  The privacy page, the parent's consent screen, Contact and sign-up now
  say only what's true (no chat in Students, no Archive, Pan is the only
  AI and only when asked, usernames are private).
- **IGCSE Business is now 0264.** Cambridge replaces Business Studies 0450
  with Business 0264 from March 2027 (the same two papers, 1 h 30 and 80
  marks each). **Accounting 0452** has its 2027 papers: Multiple Choice
  1 h 30 (40 marks) and Structured Written 1 h 45 (100 marks).
- **Glass, Signal and Verse are back** (the owner preferred them to the
  newer look). Glass is the default again; Night and Day stay as choices.
  The Look button is back in the bar and on the welcome page. Their fonts
  are now served from the site itself (no font service), like the rest.
- **The world opens fast.** Every globe shows the real Earth as soon as
  the small maps are in (about 200 KB), then adds relief and clouds, then
  sharper maps in the background, only as sharp as the world on screen
  needs; before, a strong laptop waited for about 2.7 MB of 4096 maps.
- **The home page, rewritten.** Plain, calm words for what Panalo does
  now: "A study plan that fits your life"; how it works (built around
  your day, knows your syllabus, bends without breaking); the world demo
  follows all of life (study, people, sport, reading, days away); who
  it's for; the letter; safety; questions about exams, missed days,
  tuition and boarding. Gone: the climbing lines, the decorative
  Japanese numerals, the Archive and the old world rules.
- **A more detailed setup, for a timetable that fits the day.** The setup
  asks more, all of it optional: wake and sleep times **on days without
  school**; **when dinner is** and how long it takes (kept free); **when
  you study best** on days without school (morning, afternoon, evening);
  **how long you can focus** before a break (25, 40 or 50 minutes, with a
  10-minute break after 50); and **time for the rest of your life**: a
  rough weekly wish for time with people, sport, reading, rest, making
  things, outdoors and helping (sport at set times counts). The plan
  keeps that time free, spreads it over the week, and shows it on each
  day ("Also today: 30 min reading") on Plan and Now. Phase 39 adds
  `student_profiles.routine`; a journey download brings it back.
- **All of life grows the world** (the owner's updated idea). Study still
  raises the land, covers it in forest, lights the seas and the aurora;
  now the rest of a student's life shows too, from what they log in the
  last 30 days: **time with people** lights Earth's real cities at night
  and joins them with arcs of light; **sport** greens the valleys and
  livens the sea; **reading** brightens the stars; **rest** lays moonlight
  on the night side; **making things** colours the edge of the air;
  **time outside** parts the clouds; **helping** brings on the small towns
  between the cities. Any of them counts toward the ring. Logged in one
  tap each when closing the day, or from **Log your day** on World (today
  or yesterday); all optional, never a streak. World's legend lists each
  area with its minutes. Phase 38 adds the `outdoors` and `help` kinds.
- **The welcome, in real photographs.** The opening page's world now
  turns in front of real imagery instead of the AI-painted wall: the sky
  is Webb's "Cosmic Cliffs" in the Carina Nebula (NASA, ESA, CSA, STScI;
  CC BY 4.0, credited in the footer) and the ground is the Moon's far side
  photographed by Artemis II (NASA, public domain), cut along its horizon.
  4K on sharp screens, a tall crop on phones. Sources in
  students/assets/photos/README.md.
- **Clean-up: the AI-made pictures are gone.** At the owner's request the
  AI-generated art is removed from the repository (a copy was handed to
  the owner first): `art-source/` (169 MB of originals), the app's
  guardians, scenes and wallpapers (`students/assets/art/`) and the art
  script. Every place that showed them uses its plain fallback. Panalo
  Chat loses its doodle and its three illustrated backgrounds and its
  stickers folder; its default background is now Dots, and anyone who had
  chosen a removed one gets Dots. The built-in stickers stay.
- **Sign-in and a globe that shows.** A page opened before the bot check
  was switched on kept signing in without a check token, and Supabase
  refused it ("captcha protection: request disallowed"); a missing site
  key is now asked for again, the key is never cached, and that error
  reads as a plain sentence. The GPU globe now checks its first frames:
  if a GPU took the context but drew nothing, the world switches to the
  2D globe (same layers) instead of staying blank. Add `?globe=debug` to
  the address to see under each globe how it is drawn and on what GPU.
- **The globe at night, and on more laptops.** City lights were sparse
  specks on a small globe (the map's fine detail averaged away); they are
  now lifted to match and given the soft glow cities have from orbit, so
  Europe, the Nile, the Gulf and India read clearly at night. A faint
  earthshine shows the continents on the night side, and mountain slopes
  no longer catch sun past the terminator. The GPU globe is used on more
  laptops: when a browser flags a real GPU with a "performance caveat"
  (a blocklisted driver feature), Panalo now asks again and uses it,
  falling back to the flat 2D globe only for a software renderer.
- **The Observatory redesign is withdrawn; no mascot.** The owner chose
  to keep the earlier interface and improve it instead, so the redesign
  merged on 2 November (pull requests 67 to 71: the new front page, Today
  on autopilot, the week at a glance, the Sunday card, the fox and the
  comet) is reverted. The earlier interface also loses its mascot: Pan
  the molten star is gone from the front page, Now, Plan, the setup, the
  block check and Customize, with its pictures, its coded version
  (motion-art.js) and its prompts. The setup keeps its one line per step,
  in plain words. "Pan" stays only as the name of the optional AI (Tell
  Pan, Other subject, photo marking). Kept from that work: **a more
  detailed Earth** (NASA GEBCO relief so mountains catch the sun, real
  cloud cover, 4096 maps on strong laptops; tools/earth/build_earth_hd.py)
  and the **Contact page** (contact.html: help, your data, parents, the
  Grievance Officer, security, accessibility), now linked from the
  landing's footer.
- **Archive removed**: Panalo is a study planner, so the file archive is
  gone (its page, menu entries, Warp commands and the landing card). Old
  links to it open Now. Files kept there before still appear in Export
  my data and are deleted with the account.
- **Panalo Day, and the redesign finished (stage 3)**: Settings → Look
  offers Night or Day. Day is paper-white and ink with the same violet
  for the one thing to press; the Today banner, Plan's next-step scene
  and the Study Room stay night, as windows onto the climb. Day is for
  the app: the welcome and sign-in pages are always Night. The fonts
  (Inter Tight, Plus Jakarta Sans, Instrument Serif) are now served from
  Panalo itself (assets/fonts, OFL), so no request goes to a font
  service and nothing is blocked on school networks. The retired looks'
  styles are gone (about 60 KB of CSS, and forge.css).
- **Panalo Night, stage 2**: the welcome page is the climber photo and
  one line, "Every topic is a step up." (on wide screens the words sit
  beside the whole climb; the hero globe is no longer built, so the page
  opens faster). The Study Room sits under a dimmed, blurred desk lamp
  with a thick glowing ring. Close the day is a page of a night journal:
  the summit photo on top, your two lines in serif ink. Plan opens your
  subjects with a shelf, one spine per subject filled as far as you're
  ready; a spine takes you to its subject. World's "What shapes it" is a
  grid of tiles; Settings has clearer switches. Space words ("universe",
  "orbit", "Launch") give way to the climb.
- **Panalo Night, the new look (redesign stage 1)**: near-black with one
  violet glow, frosted rounded cards, heavy display type (Inter Tight)
  over Plus Jakarta Sans, and big pill buttons; the bottom bar floats on
  phones. Today opens on "Today's climb": a real photo of a climber on a
  mountain at night (Unsplash, credited in assets/photos/README.md) with a
  ring for how much of today's plan is done and the next exam, and the
  next step as the one card that glows. Night is the only look for now:
  Glass, Signal and Verse are retired (a saved one opens as Night) and
  the ember wallpaper is gone; Day, the light version, comes next. The
  version before the redesign stays at students-old.panalo-5dk.pages.dev.
- **Removed**: the intro film (with its score, voice-over and finale),
  the 0-to-100 gate on the landing, Drift, the weekly chronicle film,
  seasons, the time-lapse, and the link to Panalo Chat.
- **The setup**: about 90 seconds, one question a screen: board
  (Cambridge, CBSE, other), year (Grade 9, Grade 10, AS, A2; CBSE 9-12),
  subjects with their syllabus codes, how each is going, the aim, the
  school day, boarder or day scholar, sleep, tuition and exams coming up.
- **Phase 29**: the study profile in the database; Drift's saved state
  erased.
- **Question bank**: 689 checked multiple-choice questions over 18
  Cambridge syllabuses (IGCSE 0625, 0620, 0610, 0580, 0478, 0455, 0450,
  0452; AS & A Level 9702, 9701, 9700, 9709, 9708, 9609, 9618, 9706,
  9990, 9699), each with a one-line explanation (`students/assets/syllabus/`).
- **The plan**: a new Plan page and today's plan on Now. Panalo plans
  the week in blocks (quick check, learn, practice, review) that fit each
  day, mixes subjects, eases off before exams, and re-plans by itself.
  Every block ends with a short check whose answers are explained straight
  away; results can be added and pull the plan towards what they show.
  "Not sure? Pick from three" for when choosing is the hard part.
- **Phase 30**: progress per topic, pace per subject, results.
- **Boarders** (phase 31): the setup asks for the evening prep time, and
  school-day blocks are planned inside it.
- **Customize the plan** (phase 32): tell Pan ("Sundays off, only an hour
  on Saturday, more maths") and see what will change before it applies,
  or set it yourself: each day off or capped, nothing before a time, each
  subject paused, less, normal or more. Any block can be skipped or pulled
  into today. Your changes are listed, each undoable, with Reset all.
  Pan is `functions/api/pan.js` (Claude Haiku, `ANTHROPIC_API_KEY`
  secret); without it, simple sentences are understood in the app.
  Each student can ask Pan 30 times a day (phase 33), so the AI bill
  can't run away.
- **Guardians step forward**: the chosen one grows into colour with its
  subject's live effect (circuits and data for computing, arcs for
  physics, bubbles for chemistry, a helix for biology ...), the others
  wait small, grey and faint. The landing gets the cast too.
- **The rest of the week** (phase 34): the setup asks for sport, art,
  music and coaching at set times (days, from, to). The plan keeps those
  times clear, with a little time to get there and back, and so does any
  calendar entry with times (a class, a function, a trip): the day holds
  less, nothing is placed over it, and something long gets a rest after
  it. "Busy today? Take it off" on the Plan page; a crash day (up to six
  hours, sleep still protected) for any date, by hand or by telling Pan;
  and when yesterday didn't happen, the plan says it has re-planned.
- **Lighter and steadier**: the painted art is re-exported at the size it
  is shown (guardians 720 px, Pan 512, scenes 1600, walls 1920): about
  88 MB of decoded images instead of 227, 4.9 MB to download instead of
  13. The landing's two WebGL worlds exist only while the landing is on
  screen; sign-up, the setup and the app stop them and free the GPU
  memory (a low-memory laptop hung making an account). The guardian
  effect is now one quiet circuit trace in the subject's colour that
  plays a few seconds after a choice and then holds still, with a
  smaller zoom.
- **Every Cambridge subject**: question banks, papers and exam-style
  questions for the 17 subjects that had none: IGCSE Additional
  Mathematics 0606, English First Language 0500, English as a Second
  Language 0510, ICT 0417, Sociology 0495, Global Perspectives 0457, Art
  and Design 0400, Design and Technology 0445, Hindi 0549, French 0520;
  AS & A Level Further Mathematics 9231, English Language 9093, General
  Paper 8021, Information Technology 9626, Global Perspectives and
  Research 9239, Art and Design 9479, Design and Technology 9705. Papers
  can now be coursework (no timed past papers are planned for coursework
  or day-long assignments). A Level (A2) exam-style questions for 9709
  (Pure 3, Statistics 2), 9702, 9701, 9700, 9708, 9609, 9706, 9618, 9990
  and 9699.
- **What the examiners say**: advice from the June 2023 Cambridge
  Principal Examiner Reports for 34 syllabuses, in our own words, per
  paper (`students/js/model/examiner.js`), shown beside exam-style
  questions and on past-paper blocks. 141 new practice questions whose
  wrong options are the mistakes the reports say candidates made, each
  explained with the examiners' advice. Design and Technology 0445's
  papers corrected (1 Product Design, 2 project, 3 Resistant Materials,
  4 Systems and Control, 5 Graphic Products).
- **At least three practice questions in every topic** of every
  Cambridge bank: 358 new questions (A Level Chemistry, Computer
  Science, Further Mathematics, IT, Psychology, Sociology, English
  Language, General Paper, Global Perspectives, Art, Design and
  Technology; IGCSE ICT, Additional Mathematics, English, French, Hindi
  and more), many built on the examiner reports' common errors. Correct
  answers are now spread evenly across A to D.
- **Mark a photo of my answer**: on any exam-style question, take a photo
  of your written answer and Pan (`functions/api/mark.js`, Claude Sonnet)
  marks it against the scheme, ticks the points earned with a note on
  each, and writes an examiner-style comment and what to practise next.
  You can change any tick before saving. The photo is never stored; it
  shares the 30 asks a day. Without `ANTHROPIC_API_KEY` you mark
  yourself as before.
- **Only studying grows the world (phase 37)**: land is study time (focus
  sessions and exam-style questions); forests spread as chapters are
  covered and stay; the seas glow with the chapters known to your aim;
  the aurora is the marks earned in the last 30 days (exam-style
  questions you marked and past papers); the atmosphere thickens with
  each past paper in the last 60 days; the ring needs five study days of
  seven; and mist gathers over chapters due for review, clearing as they
  are reviewed (weather, never loss). Reading, making, moving, resting
  and time with people no longer shape it: "Log an activity" is gone from
  World and from closing the day, which keeps mood, energy and what you
  learned. Each exam-style question marked is kept (`activity_log` kind
  `questions`, with its marks).
- **Timetable (phase 36)**: Plan shows today in full, with times; other
  days come up by tapping them (or "The whole week"), and the choice is
  remembered on the device. Boarders give every study time the school
  keeps (evening prep, morning prep, night study, weekend prep, each on
  its days) and the plan uses all of it, with no buffer taken off: an
  evening prep of 90 minutes was planned as 70 before. Short blocks run
  together, with a break after each 25 minutes or more. Boarders say how
  weekends go (in the hostel, at home, or it changes); going home, the
  evening of leaving is the journey, and the last day ends early for the
  journey back; staying, the weekend is study time with any weekend prep
  in full. When weekends change, Plan asks about each coming weekend, and
  Pan understands "I'm going home this weekend".
- **Your journey (phase 36)**: Settings → Your journey downloads
  everything done here as one file, starts again from nothing (after a
  last chance to download, and typing "start again"), or brings a
  download back. The database seals each download to its account
  (`journey_export`), so a journey can only come back into the account it
  came from, and only as it was downloaded; "Download my data" carries the
  same sealed journey.
- **Other subjects (phase 35)**: the subject list (at sign-up and in
  Settings → Change my answers) has "+ Other subject": a name and its
  syllabus code ("Marine Science 9693"). Pan works out the syllabus
  (`functions/api/pan-subject.js`: board, name, code and its topics in
  order, marked AS or A Level; when Pan isn't sure it says so and gives
  its best guess) and the plan works through those topics like any other
  subject. Plan's subject card shows what Pan found, and its topics can be
  checked, renamed, removed or added (each keeps its progress). Without
  Pan (no key, offline, the day's asks used) the subject is still added,
  as blocks of your own work. A subject that's already listed points back
  to the list. Up to six; kept in `student_profiles.custom_syllabi`. Blocks
  on a topic with no questions now ask how it went.
- **Papers and exam series**: each subject knows its papers (every
  IGCSE and AS & A Level syllabus in the app: 9709 Paper 1 Pure
  Mathematics 1 … Paper 5 Probability & Statistics 1; 9702 Paper 1
  Multiple Choice, Paper 2 AS Structured, Paper 3 Practical; with each
  paper's kind, length and marks, `js/model/papers.js`). The setup asks
  which papers and which series (February/March, May/June,
  October/November), with the usual route chosen; Plan's subject cards
  change them and take each paper's date. The plan studies only what the
  chosen papers examine, counts each topic down to its own paper, and in
  the last six weeks fits in timed past papers (the paper's full time in
  the Study Room, then its marks, saved on the paper's topics).
- **Exam-style questions**: original written questions with their marks
  [n], a mark scheme to tick yourself against (M1/A1/B1, C1/A1), and
  diagrams (tree diagrams, the normal curve, a sector, v–t graphs, a
  circuit…), by paper, by marks (1–2, 3–4, 5+) and by topic: 9709 Pure 1,
  Probability & Statistics 1 and Mechanics, 9702 AS, 0580; and (138 in
  all) every other subject's theory papers: 9701, 9700, 9708, 9609, 9618,
  9706, 9990, 9699 (AS), and 0625, 0620, 0610, 0455, 0450, 0478, 0452. Each mark
  moves its topic. 9709's Mechanics and Probability & Statistics 1 are
  now split into their syllabus sections, with new checked questions.
- **Subject check-in**: Plan offers, for each subject, a two-minute
  check-in (straight after the setup, and any time after to redo it):
  past exams first (what it was, got, out of), then either a quick
  check-over (how much school has taught, and how it's going) or, if the
  student wants, chapter by chapter (not taught yet / weak / okay /
  strong), each with an optional quick check of three questions that
  corrects the rating. Untaught chapters get learn blocks, weak ones
  practice and early reviews, strong ones later reviews, staggered so
  they don't all fall due on one day (`js/model/diagnose.js`,
  `js/check-in.js`). A result now saves all its topics in one request.
- **Faster**: the starfield behind the app holds still inside it (it was
  repainting the whole page every frame); hidden pages no longer redraw on
  every change, and visible ones at most once a frame; the world turns at
  half the frames when effects are calm; the browser fetches every module
  at once (`modulepreload`, kept in sync by `tools/preload.mjs`) and
  doesn't wait on scripts to draw the page; a machine that drops frames
  gets a lighter finish (no backdrop blur, looping animations play once).
- **UI audit fixes** (a full pass over every page, phone and laptop):
  - **Phones:** Settings and World no longer scroll sideways, and every page fits a 320 px screen.
  - **Landing:** all eight guardians load on phones (art images now know their size before they load). The chapter label no longer reads "The cast" over the hero. Phones get the tall wallpaper, and scenes load only when near.
  - **Lite mode:** bars and docks turn solid when the blur is off.
  - **Plan's heading** sits together.
  - **The setup's step count** no longer jumps from "1 of 9" to "2 of 10".
  - **Now and Calendar** say the study blocks are on the Plan instead of "nothing scheduled". Quick-add asks for a time instead of guessing 9 am.
  - **The landing** no longer claims "no AI": Pan uses it when asked.
  - **Older browsers:** `:has()` is gone, and color-mix, backdrop blur, dvh and randomUUID have fallbacks.
  - **Arrow keys** move through every chip and segment group.
  - **Touch targets** are at least 24 px.
  - **Reduced motion:** the button glint no longer loops when motion is reduced.
  - **Globes:** the turning worlds draw about 30 frames a second when calm and 10 on a slow machine, and the landing checks for a slow machine too.
- **Forge**: the app's default look gets a finish of its own: poster
  type, cut-corner plates with an ember notch, slanted ember buttons,
  segmented meters, diamonds for topics, a film grain.
- **The painted art is in**: the eight subject guardians, Pan's four
  poses, eight scenes and both wallpapers (originals in `art-source/`,
  web versions made by `tools/art/process.py`: green cut out, corner mark
  removed, near-lossless WebP). The Plan stage is a lineup of the cast;
  the wallpaper's ember river sits behind Now and Plan.
- **Coded motion art** (`js/motion-art.js`, live canvas, no files): Pan
  the mascot (a molten star with a flame crown; waves, blinks, cheers in a
  burst of sparks after a good check, thinks, dozes in idle mode), eight
  animated subject emblems on the Plan page (the chosen one plays large in
  its colour above a strip of still black-and-white ones), and embers
  rising behind Now and Plan (moving with Lively effects only). Only what
  is on screen animates; reduced motion gets still frames.
- **The painted art** (slots ready, images coming): Pan the mascot, eight
  subject guardians in a lineup on the Plan page (black and white until
  chosen, then colour, glow and their scene behind), wallpapers behind Now
  and Plan. Prompts in `students/assets/art/PROMPTS.md`; drop images in
  with `python3 -I tools/art/process.py <folder>`. Each subject's colour is
  now its guardian's.
- **Now, around the plan**: the next block leads, in its subject's colour;
  today's focus folds into today's plan; left alone for two minutes, Now
  fades to just your world and its day (any touch brings it back).
- **12-hour clock everywhere**: the setting now also covers the plan, the
  day orbit, the calendar's hours, the study profile, the setup's wake and
  sleep times and moderation dates, and redraws the open page at once.
- **The planner's core**: per-topic mastery (Elo),
  memory (FSRS-6) and per-subject pace, and how much study each day really
  has room for (sleep as a hard limit, caps, one lighter day, a 20%
  buffer). Defaults come from the research behind the planner.

## v0.1 — 23 October 2026 · first release

The first release of Panalo Students: a calm, private study space where a
student's work grows a world of their own. Live at
https://panalo-5dk.pages.dev/students/.

**What is in it**
- **Now**: the day at a glance — the next thing to do, an intention for the
  morning, closing the day, a forgiving rhythm (never streaks), and the
  weekly chronicle.
- **Study**: a quiet focus room with a timer that keeps running across
  devices, and a focus shield that holds everything else back.
- **Calendar**: timetable, deadlines and exams; quick-add in plain words;
  `.ics` import and export.
- **World**: a real Earth that rises from the sea as you focus, lights its
  cities as you finish tasks and its seas as you read; seasons, milestone
  moments and a time-lapse.
- **Archive**: your own files (stored in Cloudflare R2); nobody else sees them.
- **Drift**: three things worth a few quiet minutes.
- **Privacy & data**: what is stored, a check-up, help lines, export your
  data, ask a question or make a request, delete your account.
- **Three looks**: Glass, Signal and Verse, with calm effects by default
  and Lively effects on request; reduced motion respected everywhere.
- **Private by design**: no chat, rooms, friends, presence or public
  profile; nothing anyone does is shown to anyone else (phase 28).
- **Safety and law**: birth date at sign-up, parental consent for under-18s
  (DPDP Act), 13+ only, a grievance officer, yearly rules notice, leaked-
  password check, captcha, full account deletion.
- **The logo, Ascent**: a p whose bowl is a small world and whose stem is a
  beam of focus rising into it, with a bead of light in orbit. One shape in
  three materials that follow the look — light and glass in Glass, red LEDs
  in Signal, ink and halftone in Verse — plus a simpler cut for browser
  tabs, home-screen icons (including a maskable one) and a new sharing
  image.

**Behind it**: 28 database phases with row-level security, every suite run
on every pull request (`.github/workflows/tests.yml`), an encrypted weekly
backup. Known gaps are in LIMITATIONS.md.
