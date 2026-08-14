# Appointment arrival pre-registration automation

Playwright TypeScript suite for the dashboard **Arrival** workflow:

1. Open a specific appointment from the dashboard.
2. Validate and click **Arrival** (opens the pre-registration slider).
3. Scroll to **Confirm demographics**.
   - **Kind / Kin affiliation**: options are hidden; **Edit** is visible.
   - **Identity**: multi-select dropdown with checkboxes. Keep **exactly two** selected (reduce extras or select two if none), **Save**, then assert those values on the form.
4. Scroll to **Upload identity** → add another identity → **Upload the document**.
   - Upload **front** and **back** from disk.
   - **Next** → choose identity owner (radio) → **Next** → choose a healthcare plan → **Save**.
   - Assert saved owner/plan on the slider form.
5. Questionnaires: click **Performed** / date and pick **today** on both blocks, answer Yes/No then the second choice block, **Save**.
6. Open the **consent** link in a new window, verify copy, return to the parent window.
7. If a **copay** amount is shown, assert it; otherwise continue.
8. **Submit**, then assert **Arrival** is **disabled**.

## Setup

```bash
cp .env.example .env
# set BASE_URL and APPOINTMENT_NAME
npm install
npx playwright install chromium
npm test
```

Run headed while mapping locators:

```bash
npm run test:headed
```

## Locator mapping

The app DOM is not in this repo. Page objects use accessible names and a few `data-testid` fallbacks. Update these files to match Inspect:

| Step | File |
| --- | --- |
| Dashboard appointment row | `tests/pages/dashboard.page.ts` |
| Arrival button | `tests/pages/appointment.page.ts` |
| Slider, demographics, identity, questionnaires, consent, copay, submit | `tests/pages/preregistration.page.ts` |
| Identity upload wizard | `tests/pages/identity-upload.page.ts` |

Explicit `waitForTimeout` pauses sit in `tests/helpers/waits.ts` and after each major action (`explicitWait`). Tune `testConfig.explicitWaitMs`, `sliderWaitMs`, and `overlayWaitMs` in `tests/config.ts`.

Sample ID images live in `tests/fixtures/files/` (`id-front.png`, `id-back.png`).
