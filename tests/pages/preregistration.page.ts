import { Locator, Page, expect } from "@playwright/test";
import { testConfig } from "../config";
import {
  clickWhenReady,
  currentDayOfMonth,
  explicitWait,
  scrollIntoView,
  waitVisible,
} from "../helpers/waits";

export class PreRegistrationPage {
  constructor(private readonly page: Page) {}

  slider(): Locator {
    return this.page
      .locator('[role="dialog"], [data-testid="preregistration-slider"], .drawer, .slider, aside')
      .filter({ hasText: /pre-?registration|demographics|identity/i })
      .first()
      .or(this.page.locator('[data-testid="preregistration-form"]'))
      .first();
  }

  private scope(): Locator {
    const slider = this.slider();
    return slider;
  }

  demographicsSection(): Locator {
    return this.scope()
      .getByText(/confirm(ing)? demographics|demographics/i)
      .first();
  }

  kinAffiliationSection(): Locator {
    return this.scope()
      .locator("section, div, fieldset")
      .filter({ hasText: /kin(d)?\s*affiliation/i })
      .first();
  }

  kinAffiliationEdit(): Locator {
    return this.kinAffiliationSection()
      .getByRole("button", { name: /edit/i })
      .or(this.scope().getByRole("button", { name: /edit.*affiliation|affiliation.*edit/i }))
      .first();
  }

  identityField(): Locator {
    return this.scope()
      .locator("section, div, fieldset, label")
      .filter({ hasText: /^identity$|identity/i })
      .first();
  }

  identityDropdownTrigger(): Locator {
    return this.identityField()
      .getByRole("combobox")
      .or(this.identityField().getByRole("button"))
      .or(this.identityField().locator('[aria-haspopup="listbox"], [aria-expanded]'))
      .first();
  }

  identityOptions(): Locator {
    return this.page.locator(
      '[role="option"], [role="menuitemcheckbox"], [role="checkbox"], label:has(input[type="checkbox"])'
    );
  }

  identityCheckboxes(): Locator {
    return this.page.locator(
      '[role="listbox"] input[type="checkbox"], [role="menu"] input[type="checkbox"], [data-testid="identity-option"] input[type="checkbox"], .dropdown-menu input[type="checkbox"]'
    );
  }

  saveButton(): Locator {
    return this.scope()
      .getByRole("button", { name: /^save$/i })
      .or(this.page.getByRole("button", { name: /^save$/i }))
      .first();
  }

  submitButton(): Locator {
    return this.scope()
      .getByRole("button", { name: /submit/i })
      .or(this.page.getByRole("button", { name: /submit/i }))
      .first();
  }

  uploadIdentitySection(): Locator {
    return this.scope()
      .locator("section, div")
      .filter({ hasText: /upload.*identit|identit(y|ies).*upload|identity document/i })
      .first();
  }

  addIdentityButton(): Locator {
    return this.scope()
      .getByRole("button", { name: /add (one more |another )?identit|add new identit/i })
      .or(this.scope().getByText(/add (one more |another )?identit/i))
      .first();
  }

  questionnaireSection(): Locator {
    return this.scope()
      .locator("section, div, form")
      .filter({ hasText: /questionnaire|performed/i })
      .first();
  }

  performedDateTriggers(): Locator {
    return this.scope().locator(
      'button:has-text("Performed"), [data-testid*="performed"], [aria-label*="Performed" i], .date-picker, button[aria-label*="date" i]'
    );
  }

  yesNoQuestions(): Locator {
    return this.scope().locator(
      '[data-question-type="yes-no"], [data-testid*="yes-no"], fieldset:has(button:has-text("Yes"))'
    );
  }

  otherQuestions(): Locator {
    return this.scope().locator(
      '[data-question-type="choice"], [data-testid*="questionnaire-choice"]'
    );
  }

  consentLink(): Locator {
    return this.scope()
      .getByRole("link", { name: /consent/i })
      .or(this.scope().getByText(/consent form/i))
      .first();
  }

  copayAmount(): Locator {
    return this.scope()
      .locator('[data-testid="copay"], [data-testid="copay-amount"]')
      .or(this.scope().getByText(/co-?pay/i))
      .first();
  }

  async waitForSlider(): Promise<void> {
    await waitVisible(this.slider());
    await explicitWait(this.page, testConfig.sliderWaitMs);
  }

  async scrollToDemographics(): Promise<void> {
    await scrollIntoView(this.demographicsSection());
  }

  /**
   * Kind/Kin affiliation should not expose selectable options in view mode;
   * an Edit control should be present instead.
   */
  async validateKinAffiliationViewMode(): Promise<void> {
    await scrollIntoView(this.kinAffiliationSection());
    await waitVisible(this.kinAffiliationEdit());

    const optionCount = await this.kinAffiliationSection()
      .locator('[role="option"], input[type="checkbox"], input[type="radio"]')
      .count();
    expect(
      optionCount,
      "Kind/Kin affiliation options should not be shown until Edit is used"
    ).toBe(0);
    await explicitWait(this.page);
  }

  async openIdentityDropdown(): Promise<void> {
    await scrollIntoView(this.identityField());
    await clickWhenReady(this.identityDropdownTrigger());
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  /**
   * Identity is a multi-select dropdown. Keep exactly `requiredCount` boxes checked:
   * uncheck extras when too many are selected; check the first available ones when none/fewer.
   */
  async ensureIdentitySelectionCount(requiredCount = testConfig.identitySelectionCount): Promise<string[]> {
    await this.openIdentityDropdown();

    const checkboxes = this.identityCheckboxes();
    await waitVisible(checkboxes.first());
    const total = await checkboxes.count();
    expect(total).toBeGreaterThanOrEqual(requiredCount);

    const checkedIndexes: number[] = [];
    for (let i = 0; i < total; i++) {
      if (await checkboxes.nth(i).isChecked()) {
        checkedIndexes.push(i);
      }
    }

    if (checkedIndexes.length > requiredCount) {
      for (const index of checkedIndexes.slice(requiredCount)) {
        await checkboxes.nth(index).uncheck();
        await explicitWait(this.page, 400);
      }
    } else if (checkedIndexes.length < requiredCount) {
      for (let i = 0; i < total && checkedIndexes.length < requiredCount; i++) {
        if (!(await checkboxes.nth(i).isChecked())) {
          await checkboxes.nth(i).check();
          checkedIndexes.push(i);
          await explicitWait(this.page, 400);
        }
      }
    }

    const selectedLabels: string[] = [];
    for (let i = 0; i < total; i++) {
      if (await checkboxes.nth(i).isChecked()) {
        const label =
          (await checkboxes.nth(i).locator("xpath=ancestor::label[1]").textContent()) ??
          (await checkboxes.nth(i).getAttribute("aria-label")) ??
          (await checkboxes.nth(i).evaluate((el) => el.parentElement?.textContent ?? "")) ??
          "";
        selectedLabels.push(label.replace(/\s+/g, " ").trim());
      }
    }

    expect(selectedLabels.length).toBe(requiredCount);
    await this.page.keyboard.press("Escape");
    await explicitWait(this.page);
    return selectedLabels;
  }

  async saveForm(): Promise<void> {
    await clickWhenReady(this.saveButton());
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  async validateIdentityShownOnForm(expectedLabels: string[]): Promise<void> {
    await scrollIntoView(this.identityField());
    const formText = ((await this.identityField().innerText()) ?? "").toLowerCase();
    for (const label of expectedLabels) {
      const token = label.toLowerCase().trim();
      if (token.length > 0) {
        expect(formText, `Expected identity "${label}" to appear on the form`).toContain(
          token
        );
      }
    }
    await explicitWait(this.page);
  }

  async scrollToUploadIdentity(): Promise<void> {
    await scrollIntoView(this.uploadIdentitySection());
  }

  async startAddIdentity(): Promise<void> {
    await this.scrollToUploadIdentity();
    await clickWhenReady(this.addIdentityButton());
    await this.page.waitForLoadState("domcontentloaded");
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  async setPerformedDatesToToday(): Promise<void> {
    await scrollIntoView(this.questionnaireSection());
    const triggers = this.performedDateTriggers();
    const count = await triggers.count();
    const day = currentDayOfMonth();

    for (let i = 0; i < count; i++) {
      const trigger = triggers.nth(i);
      if (!(await trigger.isVisible())) {
        continue;
      }
      await clickWhenReady(trigger);
      await explicitWait(this.page, testConfig.sliderWaitMs);

      const todayCell = this.page
        .locator('[role="gridcell"], td, button, .react-datepicker__day')
        .filter({ hasText: new RegExp(`^${day}$`) })
        .filter({ hasNot: this.page.locator('[aria-disabled="true"], .disabled, .outside-month') })
        .first();

      await waitVisible(todayCell);
      await todayCell.click();
      await explicitWait(this.page, testConfig.sliderWaitMs);
    }
  }

  async answerYesNoQuestions(answer: "Yes" | "No" = "Yes"): Promise<void> {
    const yesNoButtons = this.scope().getByRole("button", { name: new RegExp(`^${answer}$`, "i") });
    const count = await yesNoButtons.count();
    for (let i = 0; i < count; i++) {
      const button = yesNoButtons.nth(i);
      if (await button.isVisible()) {
        await button.click();
        await explicitWait(this.page, 400);
      }
    }
    await explicitWait(this.page);
  }

  /**
   * Second questionnaire block: radio-style answers that are not Yes/No.
   * Selects the first enabled option in each remaining radio group.
   */
  async answerChoiceQuestions(): Promise<void> {
    const groups = this.scope().locator(
      'fieldset:has(input[type="radio"]), [role="radiogroup"], [data-testid*="question"]'
    );
    const groupCount = await groups.count();

    for (let i = 0; i < groupCount; i++) {
      const group = groups.nth(i);
      const groupText = (await group.innerText()).toLowerCase();
      if (/\byes\b/.test(groupText) && /\bno\b/.test(groupText)) {
        continue;
      }

      const radios = group.locator('input[type="radio"], [role="radio"], button[role="radio"]');
      if ((await radios.count()) === 0) {
        continue;
      }
      const first = radios.first();
      if (await first.isVisible()) {
        await first.click();
        await explicitWait(this.page, 400);
      }
    }
    await explicitWait(this.page);
  }

  async openConsentAndReturn(expectedSnippet: string): Promise<void> {
    const popupPromise = this.page.context().waitForEvent("page");
    await clickWhenReady(this.consentLink());
    const consentPage = await popupPromise;
    await consentPage.waitForLoadState("domcontentloaded");
    await explicitWait(consentPage, testConfig.overlayWaitMs);

    const bodyText = (await consentPage.locator("body").innerText()).toLowerCase();
    expect(bodyText, "Consent window should contain expected consent copy").toContain(
      expectedSnippet.toLowerCase()
    );

    await consentPage.close();
    await this.page.bringToFront();
    await explicitWait(this.page, testConfig.sliderWaitMs);
  }

  async validateCopayIfPresent(): Promise<void> {
    const copay = this.copayAmount();
    if (await copay.isVisible().catch(() => false)) {
      const text = ((await copay.innerText()) ?? "").trim();
      expect(text.length, "Copay amount should be visible when present").toBeGreaterThan(0);
      await explicitWait(this.page);
      return;
    }
    await explicitWait(this.page);
  }

  async submitPreRegistration(): Promise<void> {
    await clickWhenReady(this.submitButton());
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  async validateSavedIdentityDetails(expected: {
    owner?: string;
    plan?: string;
  }): Promise<void> {
    await this.scrollToUploadIdentity();
    const sectionText = ((await this.uploadIdentitySection().innerText()) ?? "").toLowerCase();
    if (expected.owner) {
      expect(sectionText).toContain(expected.owner.toLowerCase());
    }
    if (expected.plan) {
      expect(sectionText).toContain(expected.plan.toLowerCase());
    }
    await explicitWait(this.page);
  }
}
