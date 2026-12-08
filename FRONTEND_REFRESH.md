# Frontend refresh verification

## Scope and visual direction

Original Apple-inspired light design for the existing Arabic/RTL Next.js application: native system typography, neutral canvas, restrained blue controls, a focused calculator workspace, readable forms, a reference-price sidebar and responsive layouts. No portfolio, .NET backend, database, migration, secret, Git remote or hosting settings were changed.

## Repairs

- Added semantic keyboard-operable tabs, RTL arrow navigation, associated field labels, a main landmark, skip link, focus styling and reduced-motion CSS.
- Fixed the existing lint failures from effect-driven prop synchronization; live-price changes still fill the calculator, while manual edits and reset behavior remain covered by tests.
- Session history now uses a subscribed external-store snapshot, avoiding cascading effect state updates and updating mounted history after calculations or clearing.
- Reproduced and fixed a production hydration mismatch in the hidden PDF report. Report history and localized generation time are captured only on export, then the committed DOM is used for PDF capture.
- Kept the upstream `/api/prices` implementation and relative browser API path unchanged. Existing fixed FX reference rates are explicitly labeled as fixed, not live currency quotes.
- All four existing `calculate()` bodies were programmatically compared against Git HEAD and remain unchanged. This preserves existing behavior; it is not independent religious/financial validation of the formulas or rates.

## Executed verification

```sh
npm test
npm run lint
npm run build
git diff --check
```

Results: **5 test files, 8 tests passed**; ESLint **0 errors, 0 warnings**; Next.js production build passed with `/` prerendered and `/api/prices` retained as a dynamic route. Baseline lint failures were reproduced before repair. Accessibility/tab, history and PDF hydration regressions were run failing before their fixes; formula regression tests preserve existing outputs.

The test runner is Vitest 5.1.0 with jsdom/Testing Library. Its Node typings peer conflict was resolved by aligning `@types/node` with the installed Node 24 runtime, without `--force` or `--legacy-peer-deps`.

## Actual browser checks

The production build was exercised in real headless Chrome with Playwright and axe at widths **1440, 768, 390 and 320**. **28 checked states** passed with no detected WCAG A/AA axe findings, horizontal document overflow, or uncaught browser exceptions.

Checked: all calculator tabs, RTL keyboard navigation, price application, wealth/business/harvest/fitr results, session history, history clearing, failed-price fetch and recovery. The actual PDF download was saved and its PDF header verified. Desktop and mobile screenshots were inspected.

Browser price responses are explicit isolated QA fixtures, not current market prices. Browser tests did not contact the price upstream or use a database. Automated accessibility checks are not a complete manual accessibility certification.

## Repeat browser verification

```sh
npm run start -- --hostname 127.0.0.1 --port 4313
# From a separate shell, with Playwright + axe installed in QA_MODULES:
QA_BASE_URL=http://127.0.0.1:4313 node scripts/verify-refresh.mjs
```

The optional browser harness reuses the isolated QA installation by default. Set `QA_MODULES` to another tooling directory containing `playwright@1.56.1` and `@axe-core/playwright@4.11.0`. Generated `.refresh-qa/` evidence is ignored by Git.

## Not completed by this frontend pass

- Neon persistence or database migrations (no approval/credentials supplied).
- Netlify production deployment or Git commit/push.
- A dependency-security cleanup. A parent attempt to refresh all three npm audits timed out; do not interpret passing tests/builds as a clean security audit.
