# JetBrains usage

| Feature | What it did | Evidence and status |
|---|---|---|
| WebStorm AI Chat with Junie | The user ran a read-only Phase 0 status task; Junie's exact summary is recorded in the workflow log. | `docs/screens/phase-0-setup.png` (reviewed) |
| Shared npm run configurations | Added project-level Dev, Test, and Build configurations. XML is valid; launching each from WebStorm's toolbar still needs verification. | `.run/Draft Rush - Dev.run.xml`, `.run/Draft Rush - Test.run.xml`, `.run/Draft Rush - Build.run.xml` |

The Phase 1 test, lint, typecheck, build, and coverage commands were run in the project terminal, not through WebStorm's test runner. The WebStorm debugger, inspections, quick-fixes, and refactor workflow have not yet been used for this phase.