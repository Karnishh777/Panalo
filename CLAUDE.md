# Notes for Claude sessions on this repo

## Remind the owner, at the start of every session

Pan (the AI: "Tell Pan what to change", "Other subject", and "Mark a photo
of my answer") can't answer yet. The key is in Cloudflare (since 12 Dec
2026, `/api/pan` and `/api/mark` pass the key check and stop at
`sign-in-required`), but the Anthropic account has no credit, so every
call fails and the app carries on without Pan. In your first reply of each
session, remind them in one line:

> Reminder: Pan and photo marking stay off until you add credit to the
> Anthropic account (console.anthropic.com → Billing, pay as you go; a
> monthly spend limit there caps the cost). The key is already in
> Cloudflare.

Never ask for the key in chat. Remove this section once the owner says
credit is added and Pan has answered on the live site (a photo of an
answer comes back marked, not "Pan couldn't mark that photo").

## Order of work (set by the owner)

1. Finish the Cambridge curriculum. 2. Improve the existing UI section by
section (no full redesign). Pan, the painted mascot, is back: the owner
asked for the original look on 9 Dec 2026 (Pan, the asteroid wallpaper,
embers, the guardians; looks Glass, Signal and Verse only). On 10 Dec
it chose, for Glass inside the app, a nebula a subject (students/js/nebula.js)
in place of the asteroid wallpaper, subject colours with no violet, and
card shapes and fonts by role (CHANGELOG v0.3). 3. ICSE/ISC grades
9-12. 4. CBSE (on hold until ICSE is done). See STUDENTS-ROADMAP.md §5.

## Working here

- Users include minors (India's DPDP Act): calm by default, no streaks or
  compulsion tricks, no personal data repeated unnecessarily.
- Questions are original. Don't copy Cambridge past papers; paraphrase
  examiner reports (`students/js/model/examiner.js`).
- Before pushing: `node tools/qa/students.mjs`, the unit tests in
  `tests/*.test.mjs`, and the lint command in `.github/workflows/tests.yml`.
