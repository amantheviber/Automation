import { Locator, Page, expect } from "@playwright/test";
import { testConfig } from "../config";
import {
  clickWhenReady,
  explicitWait,
  waitDisabled,
  waitEnabled,
  waitVisible,
} from "../helpers/waits";

export class AppointmentPage {
  constructor(private readonly page: Page) {}

  arrivalButton(): Locator {
    return this.page
      .getByRole("button", { name: /arrival/i })
      .or(this.page.locator('[data-testid="arrival-button"]'))
      .or(this.page.locator("button", { hasText: /^arrival$/i }))
      .first();
  }

  async waitForAppointmentScreen(): Promise<void> {
    await waitVisible(this.arrivalButton());
    await explicitWait(this.page);
  }

  async validateArrivalEnabled(): Promise<void> {
    await this.waitForAppointmentScreen();
    await waitEnabled(this.arrivalButton());
  }

  async clickArrival(): Promise<void> {
    await clickWhenReady(this.arrivalButton());
    await explicitWait(this.page, testConfig.sliderWaitMs);
  }

  async validateArrivalDisabled(): Promise<void> {
    await waitVisible(this.arrivalButton());
    await waitDisabled(this.arrivalButton());
    await expect(this.arrivalButton()).toBeDisabled();
  }
}
