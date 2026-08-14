import { Locator, Page } from "@playwright/test";
import { clickWhenReady, explicitWait, waitVisible } from "../helpers/waits";

export class DashboardPage {
  constructor(private readonly page: Page) {}

  private appointmentRow(name?: string): Locator {
    if (name) {
      return this.page
        .getByRole("row")
        .filter({ hasText: name })
        .or(this.page.getByRole("link", { name, exact: false }))
        .or(this.page.getByText(name, { exact: false }))
        .first();
    }

    return this.page
      .locator(
        '[data-testid="appointment-row"], [data-testid="appointment-card"], tr[data-appointment], .appointment-row, .appointment-card'
      )
      .first()
      .or(this.page.getByRole("row").nth(1));
  }

  async waitForDashboard(): Promise<void> {
    await waitVisible(
      this.page
        .getByRole("heading", { name: /dashboard|appointments|schedule/i })
        .or(this.page.locator('[data-testid="dashboard"]'))
        .first()
    );
    await explicitWait(this.page);
  }

  async openAppointment(appointmentName?: string): Promise<void> {
    await this.waitForDashboard();
    const target = this.appointmentRow(appointmentName);
    await clickWhenReady(target);
    await this.page.waitForLoadState("domcontentloaded");
    await explicitWait(this.page, 2000);
  }
}
