# Draft Rush notes

## Phase 0 setup status — 2026-12-06

Quality gate 0 is **not passed**. This is a partial record of what is confirmed so far; unknown details are left open rather than guessed. No personal location details or credentials are recorded here.

### Registration, rules, and eligibility

- Devpost: the user confirmed joining the hackathon; the registration date was not recorded.
- Official Rules: checked on 2026-12-06 at <https://cloud9.devpost.com/rules>.
- Eligibility: the user confirmed meeting the age-of-majority condition and supplied information for a country eligibility check. Based on that check, eligibility appears consistent with the published rules, subject to local law. The jurisdiction is intentionally not repeated in this public-project note.
- Prize terms: entrants outside the U.S. may be required to submit a W-8BEN. Winners are responsible for applicable taxes, prize-receipt or currency/banking fees, and any required reporting; withholding may apply.

### Tools and project setup

| Item | Confirmed status |
|---|---|
| JetBrains account | User confirmed access |
| WebStorm | User confirmed installed; version and install date not recorded |
| Air plugin | User confirmed enabled; version not recorded |
| Junie | User confirmed `Junie by JetBrains` appeared in the agent selector and displayed “free”; user reports the WebStorm test task completed without a trial/payment prompt; its output and screenshot are not recorded yet |
| Node.js / npm | Earlier workspace check reported Node.js `v26.12.1` and npm `12.2.2`; check date not recorded |
| GitHub | Public repository exists at <https://github.com/adr1anwashere/draft-rush> and was checked on 2026-12-06; it is empty, with no published `LICENSE`. This workspace is not a Git repository and has no configured remote; root `.gitignore` and a user-approved MIT `LICENSE` are prepared locally |
| Vercel | Project and deployed address not recorded or verified |
| Trial codes | Arrival date/status not recorded |

### Remaining Quality gate 0 evidence

- [x] Run the read-only Junie test task in WebStorm; the user confirmed it completed without a trial/payment prompt.
- [ ] Record Junie's exact summary and add IDE screenshot evidence to the workflow log.
- [ ] Publish the project files, including the MIT `LICENSE`, to the verified public repository at <https://github.com/adr1anwashere/draft-rush>.
- [x] Prepare the root MIT license with the user-approved holder label `Draft Rush` (not yet published).
- [x] Add the required root `.gitignore` entries (`node_modules`, `dist`, `.env*`, `.idea/workspace.xml`, `.idea/shelf/`, and local junk).
- [ ] Create/verify the Vercel project and record its address.
- [ ] Record WebStorm and Air versions, relevant dates, and the Vercel address once verified.
- [ ] Finish the Phase 0 workflow entry with actual tool use, an honest time estimate, and screenshot evidence.

The Devpost/rules/eligibility item is user-confirmed, but the blueprint gate and progress tracker remain unchecked until the full gate has been verified.