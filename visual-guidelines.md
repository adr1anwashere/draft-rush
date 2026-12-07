# visual-guidelines.md: Draft Rush (Neon arena)

> The look and feel rulebook. Read with `agent.md` and `blueprint.md`.
> Visual reference: the "Draft Rush: game UI mockup" canvas (5 boards: Attract, Draft, Round result, Series result, Elements): https://claude.ai/artifact/XzmTqj1u5JvZnzcVj9Bz6U
> The mockup is **illustrative**: slot states and some copy there may differ from the final rules in `blueprint.md`. Where they disagree, the blueprint wins and this file gets updated.

---

## 1. Personality

**Sleek, fast, and readable from across a booth.** A dark arena, a perspective grid floor, and a few neon accents. Original geometric heroes. It should feel competitive and exciting, never childish or cluttered.

| Is | Is not |
|---|---|
| High contrast, large, legible at a distance | Dense, tiny, or decorative |
| Neon glow used sparingly, as emphasis | Glow on everything |
| Shapes, color, and labels working together | Color-only signals |
| Original and abstract | Imitating any existing game |

---

## 2. Tokens

Define these once as CSS variables. Never hard-code colors in components.

### 2.1 Color

| Token | Hex | Use |
|---|---|---|
| `--ground` | `#0A0F24` | Page background |
| `--panel` | `#121A3A` | Cards and panels |
| `--panel-raised` | `#182248` | Selected, filled slots |
| `--panel-dim` | `#0F1633` | Locked and taken cards |
| `--line` | `#2A3768` | Borders and dividers |
| `--text` | `#F2F5FF` | Primary text |
| `--text-soft` | `#CFD8FF` | Secondary text |
| `--text-muted` | `#9FB0E0` | Hints and captions |
| `--cyan` | `#22E3FF` | Primary actions, "You," focus |
| `--magenta` | `#FF3CAC` | "AI coach," losses |
| `--lime` | `#B6FF3B` | Wins |
| `--amber` | `#FFB020` | Warnings and the timer's last seconds |

Hero colors are listed in section 4. Approximate contrast (verify with a checker): `--text` on `--ground` is above 15:1; `--text-muted` on `--panel` is about 8:1; each neon color on `--ground` is at least about 5:1. Dark text (`#04101F`) on `--cyan` is about 12:1.

### 2.2 Typography
- **Chakra Petch** (600 and 700) for the title, hero names, numbers, buttons, and banners. **Inter** (400 and 600) for body text and labels. Both self-hosted with `@fontsource`.
- Sizes at 1280x720: title 128, win banner 72-76, screen numbers 40-56, hero names 18-20, button labels 17-18 with letter-spacing about 0.08em, body 15-17, hints 12-14. **Never below 12 px.** For booth distance keep key text at least 16 px.
- Uppercase with wide letter-spacing for small headers (for example "ROUND RESULT"), sentence case for sentences.

### 2.3 Shape, spacing, elevation
- Radii: cards 14, panels 16-20, buttons 12, chips 8, pips and rings fully round.
- Spacing scale: 4, 8, 12, 14, 16, 20, 24, 32.
- **Touch targets at least 44 px** (hero cards are about 150 x 172; buttons 52-64 tall).
- Elevation is expressed by **glow and border**, not drop shadows: selected cards use a 2 px border in the hero color plus a soft glow (`0 0 22px <color>66`).

---

## 3. The stage (background)

- Base `--ground`, with two soft radial glows: cyan at the top center (about 16% opacity) and magenta at the bottom right (about 15%).
- A **perspective grid floor**: lines radiating from a vanishing point at about 60% of the height, plus receding horizontal lines, stroked in cyan at about 15% opacity. It is decoration: `aria-hidden`, never behind important text without enough contrast.
- No video, no image files. Everything is drawn in code (SVG and CSS).

---

## 4. Heroes

Every hero is defined by **shape + color + role label** (never color alone). Draw the shape as an SVG outline (1.6 px stroke, round joins, a 16% fill of the same color) with a glow (`drop-shadow`) of 8-12 px. Roster of 12 (the mockup shows the first eight):

| Hero | Role | Shape | Color |
|---|---|---|---|
| Prism | Striker | triangle | `#22E3FF` |
| Nova | Striker | star | `#FFF27A` |
| Comet | Striker | bolt | `#CFE8FF` |
| Bastion | Guard | hexagon | `#FFB020` |
| Monolith | Guard | square | `#FF6B3D` |
| Shard | Assassin | diamond | `#FF3CAC` |
| Fang | Assassin | crescent | `#FF4D5E` |
| Orbit | Control | circle | `#A98BFF` |
| Echo | Control | target | `#2EF2B0` |
| Weave | Control | cross | `#FFC9A3` |
| Vector | Scout | arrow | `#B6FF3B` |
| Pulse | Scout | pentagon | `#4D9BFF` |

Rules: no two heroes share a shape; colors that are close (`#FF3CAC` and `#FF4D5E`, `#22E3FF` and `#4D9BFF`) must differ clearly in shape and label. Check the set with a color-blindness simulation. Keep hero art original and abstract.

**Counter cycle (shown in the UI):** Guard beats Striker beats Assassin beats Control beats Scout beats Guard.

---

## 5. Components

- **Hero card (150 x 172):** shape (56 px), name, a role chip, and a "Beats X" line. States: *default* (`--panel`, 1 px `--line`), *selected* (`--panel-raised`, 2 px hero-color border, glow), *locked* (dimmed to 50%, a lock icon and "USED R1"), and *taken* (dimmed, tagged "YOU" or "AI"). Locked and taken cards are not interactive and are announced as unavailable.
- **Slot (100 px tall):** filled (hero shape, name, role) or empty (a dashed 2 px border and "Your pick"). The AI side shows "Thinking..." while it picks.
- **Timer ring (76 px):** a cyan ring with the seconds left in the center: 15 seconds per pick in Rounds 1–2 and 12 seconds in Round 3. In the last 3 seconds it turns amber and the number pulses once per second (not under reduced motion).
- **Round pips:** a small circle per round: filled lime (won), filled magenta (lost), outlined (not played).
- **Buttons:** *primary* (cyan fill, dark text, soft glow), *secondary* (2 px cyan outline), *disabled* (muted). Heights 48-64, radius 12, Chakra Petch 17-18.
- **Role chip:** 12 px text, 1 px `--line` border, radius 8.
- **Role-counter pentagon:** show the five-role cycle with arrows that identify which role beats the next; do not duplicate it with a linear text row.
- **Banner:** the win and result text (Chakra Petch 72+) with glow in lime (win) or magenta (loss).
- **Coach's note card:** `--panel`, a cyan "COACH'S NOTE" label, and one or two sentences at 17 px.
- **Leaderboard:** five rows (rank, initials, score); the new entry is highlighted with a cyan border and glow.

Glow is for the title, win states, and the selected card **only**.

---

## 6. Screens

| Screen | Contents |
|---|---|
| **Attract** | Small kicker line, the title (glow), the one-line promise, five floating heroes, a large "TAP TO START" button, and three quick facts (best of 3, no repeats, no account) |
| **How-to (overlay)** | One screen: the cycle, "pick before the timer," and the lockout rule. Skippable |
| **Draft** | Top bar (round, pips, timer, lock count); your panel (left), the hero grid (center, 4 x 3 for 12 heroes), the AI panel (right); the role-counter pentagon above the roster; a coach tip and the "LOCK IN" button |
| **Round result** | Round label, the win banner, pips, three duel rows (your hero, a verdict, the AI's hero, with the reason), the coach's note, and "NEXT ROUND" |
| **Series result** | The series banner, the score and stats, the rank name, and the leaderboard with an initials entry; "PLAY AGAIN" and "SAVE SCORE" |

Design at **1280x720**. At 768 px and on phones, stack the panels (your slots above the grid, the AI's below) and keep cards at least 44 px tall. No screen scrolls during play.

---

## 7. Motion

- Calm and quick: entrances 200-350 ms, transitions between screens about 250 ms, ease-out. A duel reveal takes about 600 ms per row.
- Animate `transform` and `opacity` only. No bounce or shake, except one gentle pulse on the timer.
- Under `prefers-reduced-motion`: no pulsing, floating, or reveal animation. Switch instantly.
- Never use animated or heavy noise textures.

---

## 8. Audio

All sounds are synthesized (WebAudio): a soft tick for picks, a lock-in blip, a short win chime, a gentle loss tone, and a timer warning in the last 3 seconds. Keep it quiet by default, add a clear mute button (remembered), and never rely on sound to explain anything.

---

## 9. Accessibility checklist

- [ ] Text meets contrast (4.5:1 for body, 3:1 for large text and UI), verified with a checker
- [ ] Every hero is distinct by shape, color, and role label; the set works under color-blindness simulation
- [ ] Playable by keyboard alone; focus is always visible (2 px cyan outline with a 2 px offset)
- [ ] 44 px minimum touch targets
- [ ] Locked and taken states are conveyed in text, not only dimming
- [ ] Screen-reader labels on heroes, slots, the timer, and results; `aria-live` for round results and timeouts
- [ ] Reduced motion respected; sound optional

---

## 10. Copy tone

Short, confident, friendly, and a little competitive. Examples: "Out-draft the AI coach in 90 seconds." "Pick before the timer ends." "Your Scout cracked their Guard." Avoid insider esports jargon that a first-time visitor would not understand, and never use Riot terms or names.

---

## 11. Do and don't

**Do:** keep contrast high; show "Beats X" on every card; use glow sparingly; make the next action obvious; keep every screen one idea.
**Don't:** add images or downloaded assets; imitate any existing game's UI; use color as the only signal; use more than two fonts; add effects that do not help the player understand the game.
