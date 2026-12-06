# Draft Rush

Draft Rush is a local, browser-based hero-drafting game. Pick from an original 12-hero roster, use the five-role counter cycle, and try to beat the deterministic Normal coach in a best-of-three series.

> **Development status:** the local working copy includes the Phase 4 booth features and Phase 5 polish. The public Vercel preview below is an older Phase 3 build and does not include the local Phase 4/5 changes. Those changes have not been pushed or deployed.

## Play

- Start from the preparation screen; the pick timer and coach begin only after **Start Game**.
- When it is your turn, choose an available hero and lock it in before the timer expires. The engine selects an available hero automatically on timeout.
- Role cycle: Guard beats Striker, Striker beats Assassin, Assassin beats Control, Control beats Scout, and Scout beats Guard.
- The No-Repeat rule locks heroes used in earlier rounds; a hero picked in the current round is unavailable to the other side.
- Sound is muted by default. Scores and the sound preference are stored locally in this browser; no account is needed.

## Run locally

Use a Node.js release compatible with Vite 8. The project was validated with Node.js `v26.12.1` and npm `12.2.2`.

```sh
npm ci
npm run dev
```

## Checks and simulation

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run test:coverage
npm run simulate -- --seed=20261206 --series-per-pairing=10000
```

The final balance report covers 90,000 simulated series and records the hero rates, starter advantage, settings, and limitations in [`docs/balance-report.md`](docs/balance-report.md). The simulator is deterministic for the same source, settings, and seed; its policy results are not a prediction of all human matches.

## Preview

The currently published Phase 3 preview is [draft-rush on Vercel](https://draft-rush-git-phase-3-playable-v0-random-team-name1.vercel.app/). It is not the current local Phase 4/5 build.

## Project documents

- [Phase 0 setup](DOCUMENTATION-Phase%200-.md)
- [Phase 1 engine](DOCUMENTATION-Phase%201-.md)
- [Phase 2 balance and AI](DOCUMENTATION-Phase%202-.md)
- [Phase 3 playable v0](DOCUMENTATION-Phase%203-.md)
- [Phase 4 booth features](DOCUMENTATION-Phase%204-.md)
- [Phase 5 polish](DOCUMENTATION-Phase%205-.md)
- [Draft Devpost description](docs/devpost-description.md)
- [Rules and balance methodology](docs/methodology.md)
- [JetBrains tool usage](docs/jetbrains-usage.md)

## License

This project is released under the [MIT License](LICENSE).