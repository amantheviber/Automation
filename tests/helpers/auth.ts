import { Page } from "@playwright/test";
import { explicitWait } from "./waits";

/** Optional login. Wire selectors to your app if the dashboard is behind auth. */
export async function loginIfConfigured(page: Page): Promise<void> {
  const username = process.env.USERNAME;
  const password = process.env.PASSWORD;
  if (!username || !password) {
    return;
  }

  await page.goto("/login");
  await page.getByLabel(/user(name)?|email/i).fill(username);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole("button", { name: /sign in|log in|login/i }).click();
  await page.waitForLoadState("networkidle");
  await explicitWait(page, 2000);
}
