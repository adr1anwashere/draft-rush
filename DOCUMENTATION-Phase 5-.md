# Phase 5 — Polish and submission drafts

## Goal

Add calm motion, reduced-motion support, optional synthesized audio, an accessible skippable how-to guide, and draft project documents without changing game rules or adding runtime services.

## Implemented

- Added short screen entrances and staggered duel reveals; these animations are enabled only when the system has not requested reduced motion. The existing reduced-motion rules continue to disable motion effects.
- Added quiet Web Audio cues for hero selection, lock-in, the last-three-second warning, and series win/loss. Audio is muted by default, can be toggled, and fails safely when Web Audio is unavailable or blocked.
- Added a skippable how-to dialog with the role cycle, pick timer, and No-Repeat rules. It starts the timer and coach only after an explicit `Start Game`; native dialog behavior supports keyboard focus containment and Escape dismissal.
- Added a descriptive page metadata tag; hero controls expose their visible name, role, counter, and state as their accessible names.
- Created draft `README.md`, `docs/devpost-description.md`, `docs/methodology.md`, and this phase record. Updated `docs/jetbrains-usage.md` and the Phase 4 record to identify its implementation commit and the Phase 5 branch preview.

## Verification

- `npm test`: 66 tests passed; `npm run lint`, `npm run typecheck`, `npm run build`, and `git diff --check` passed.
- Lighthouse snapshot on the active draft at `375×812`: Accessibility `100`, Best Practices `100`. The keyboard-only browser walkthrough completed a full best-of-three, reached the series result and score form, and returned to preparation; the countdown was paused only in that browser tab to avoid automation latency.
- Reduced-motion emulation reported `prefers-reduced-motion: reduce`; computed animations for the draft screen, duel rows, and timer were all `none`. With motion preference set to `no-preference`, the new entrance, duel reveal, and one-second timer pulse are enabled.
- Contrast calculation for guideline token pairs measured `5.26:1` to `17.42:1` for the tested text/accent colors on ground/panel backgrounds, and `12.28:1` for dark primary-button text on cyan. Hero cards expose shape, role, counter, and state text in addition to color.
- Audio tests verify muted playback creates no audio context, a win cue schedules its notes, and unavailable/throwing Web Audio fails harmlessly. The app snapshot shows sound muted by default.
- Screenshot evidence: `docs/screens/phase-5-how-to.png`. Lighthouse's non-gating SEO score was `80` because the Vite development route did not serve a valid `robots.txt`; Agentic Browsing checks also reported missing optional discovery files. These are not Phase 5 acceptance criteria.
- The `phase-5-polish` branch preview at <https://draft-rush-git-phase-5-polish-random-team-name1.vercel.app/> serves commit `9a3f2a4`. GitHub reports the Vercel deployment as `success` (“Deployment has completed”). Live browser verification confirmed the preparation screen, how-to dialog, transition into drafting, and no console errors. The separate production domain remains unchanged.

## Quality gate 5 status

- [x] Lighthouse accessibility score is at least 90 and a full game can be completed using keyboard input alone.
- [x] Color is not the only signal; text contrast meets the visual guideline.
- [x] Reduced motion is respected and sound is muted by default or easy to mute.
- [x] The required README, Devpost description, methodology, and JetBrains usage drafts exist.

Phase 5 passed its quality gate on 2026-12-06. The implementation is committed as `9a3f2a4` and pushed to the public `phase-5-polish` branch; its preview is reachable at <https://draft-rush-git-phase-5-polish-random-team-name1.vercel.app/>. GitHub reports the Vercel deployment succeeded, and the live page was browser-verified. This is not a production-domain promotion.