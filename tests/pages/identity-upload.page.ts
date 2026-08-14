import { Locator, Page } from "@playwright/test";
import { fixtureFiles, testConfig } from "../config";
import { clickWhenReady, explicitWait, waitVisible } from "../helpers/waits";

export class IdentityUploadPage {
  constructor(private readonly page: Page) {}

  uploadDocumentButton(): Locator {
    return this.page
      .getByRole("button", { name: /upload (the )?document/i })
      .or(this.page.getByText(/upload (the )?document/i))
      .first();
  }

  frontCard(): Locator {
    return this.page
      .getByRole("button", { name: /front/i })
      .or(this.page.getByText(/front (of )?(the )?card/i))
      .or(this.page.locator('[data-testid="id-front"], [data-side="front"]'))
      .first();
  }

  backCard(): Locator {
    return this.page
      .getByRole("button", { name: /back/i })
      .or(this.page.getByText(/back (of )?(the )?card/i))
      .or(this.page.locator('[data-testid="id-back"], [data-side="back"]'))
      .first();
  }

  fileInput(): Locator {
    return this.page.locator('input[type="file"]').first();
  }

  nextButton(): Locator {
    return this.page.getByRole("button", { name: /^next$/i }).first();
  }

  saveButton(): Locator {
    return this.page.getByRole("button", { name: /^save$/i }).first();
  }

  ownerRadios(): Locator {
    return this.page.locator('input[type="radio"], [role="radio"]');
  }

  healthcarePlanOptions(): Locator {
    return this.page.locator(
      'input[type="radio"], [role="radio"], [data-testid*="healthcare-plan"] button, [data-testid*="plan"] button'
    );
  }

  async chooseUploadDocument(): Promise<void> {
    await waitVisible(this.uploadDocumentButton());
    await clickWhenReady(this.uploadDocumentButton());
    await this.page.waitForLoadState("domcontentloaded");
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  private async attachToCard(card: Locator, filePath: string): Promise<void> {
    await clickWhenReady(card);
    await explicitWait(this.page, testConfig.sliderWaitMs);

    const fileChooserPromise = this.page.waitForEvent("filechooser", { timeout: 8_000 }).catch(() => null);
    const chooser = await fileChooserPromise;
    if (chooser) {
      await chooser.setFiles(filePath);
    } else {
      await this.fileInput().setInputFiles(filePath);
    }
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  async uploadFrontAndBack(
    frontPath = fixtureFiles.idFront,
    backPath = fixtureFiles.idBack
  ): Promise<void> {
    await waitVisible(this.frontCard());
    await this.attachToCard(this.frontCard(), frontPath);
    await this.attachToCard(this.backCard(), backPath);
  }

  async clickNext(): Promise<void> {
    await clickWhenReady(this.nextButton());
    await this.page.waitForLoadState("domcontentloaded");
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }

  async selectIdentityOwner(): Promise<string> {
    await waitVisible(this.ownerRadios().first());
    const first = this.ownerRadios().first();
    const label =
      (await first.locator("xpath=ancestor::label[1]").textContent()) ??
      (await first.getAttribute("aria-label")) ??
      ((await first.evaluate((el) => el.parentElement?.textContent ?? "")) || "selected-owner");
    await first.click();
    await explicitWait(this.page);
    return label.replace(/\s+/g, " ").trim();
  }

  async selectHealthcarePlan(): Promise<string> {
    const options = this.healthcarePlanOptions();
    await waitVisible(options.first());
    const first = options.first();
    const label =
      (await first.locator("xpath=ancestor::label[1]").textContent()) ??
      (await first.innerText()) ??
      "selected-plan";
    await first.click();
    await explicitWait(this.page);
    return label.replace(/\s+/g, " ").trim();
  }

  async saveIdentity(): Promise<void> {
    await clickWhenReady(this.saveButton());
    await this.page.waitForLoadState("domcontentloaded");
    await explicitWait(this.page, testConfig.overlayWaitMs);
  }
}
