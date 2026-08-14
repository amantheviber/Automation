import { Locator, Page, expect } from "@playwright/test";
import { testConfig } from "../config";

/** Pause after a user-visible action so the UI can settle. */
export async function explicitWait(
  page: Page,
  ms: number = testConfig.explicitWaitMs
): Promise<void> {
  await page.waitForTimeout(ms);
}

export async function waitVisible(
  locator: Locator,
  timeout = 15_000
): Promise<void> {
  await expect(locator).toBeVisible({ timeout });
}

export async function waitEnabled(locator: Locator, timeout = 15_000): Promise<void> {
  await expect(locator).toBeEnabled({ timeout });
}

export async function waitDisabled(locator: Locator, timeout = 15_000): Promise<void> {
  await expect(locator).toBeDisabled({ timeout });
}

export async function scrollIntoView(locator: Locator): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  await locator.page().waitForTimeout(testConfig.explicitWaitMs);
}

export async function clickWhenReady(locator: Locator): Promise<void> {
  await waitVisible(locator);
  await waitEnabled(locator);
  await locator.click();
  await locator.page().waitForTimeout(testConfig.explicitWaitMs);
}

/** Today's calendar day as a digit string (e.g. "14"). */
export function currentDayOfMonth(): string {
  return String(new Date().getDate());
}
