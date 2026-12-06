# Phase 3 — Playable v0

## Goal

Deliver the responsive, playable best-of-three loop online, reusing the existing series engine and Normal coach without changing game rules.

## Implemented

- Added the Draft, round-result, and series-result screens, with original SVG hero art, role/counter details, pick status, coach notes, and the existing No-Repeat rule.
- Added a preparation screen with `Start Game`; the pick timer and coach turns begin only after the player starts. `New Series` returns to preparation.
- Kept the role/counter cycle visible above the roster on short phone screens and made the Lock In action sticky in short portrait and landscape layouts.
- Preserved engine-driven legal picks, lockouts, seeded timeout auto-picks, scoring, and `rotating-counter` order.

## Deployment and live checks

- Live branch preview: <https://draft-rush-git-phase-3-playable-v0-random-team-name1.vercel.app/>. The page was publicly accessible and rendered the game when checked on 2026-12-06.
- The deployed implementation is commit `44b3e26` (`Keep lock-in action visible in landscape`) on `phase-3-playable-v0`.
- Browser checks covered the complete best-of-three flow, preparation and restart, keyboard/touch interactions, pick legality, results, and responsive layouts. The user also reports playing matches on an iPhone XS in Chrome and Safari; no important content is clipped and the game remains playable.
- Safari was reported to have no issues. In Chrome landscape, a white gap remains along the left side (and a bottom gap may appear until refresh); this is a visual limitation only and did not prevent play. The user confirmed the portrait Lock In action stays available.

## Verification

- `npm test`: 50 tests passed.
- `npm run lint`, `npm run typecheck`, and `npm run build`: passed.
- Browser emulation verified the flow and responsive behavior at desktop, tablet, portrait-phone, and short-landscape sizes. The physical-device observations above are user-reported.

## Quality gate 3 status

- [x] A complete best-of-three is playable at the live preview.
- [x] Locked/taken picks are unavailable; timeouts auto-pick and announce the choice.
- [x] Hero cards show role/counter information and remain visually distinct.
- [x] Desktop, tablet, and phone layouts are usable; the reported Chrome landscape white gap is documented and does not clip important content.
- [x] Tests, lint, typecheck, and production build pass.

Phase 3 passed on 2026-12-06 with the Chrome landscape white gap retained as a known, non-blocking visual limitation. No new public commit or deployment was made for this documentation update.