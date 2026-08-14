import { test, expect } from "@playwright/test";
import { testConfig } from "../config";
import { loginIfConfigured } from "../helpers/auth";
import { explicitWait } from "../helpers/waits";
import { AppointmentPage } from "../pages/appointment.page";
import { DashboardPage } from "../pages/dashboard.page";
import { IdentityUploadPage } from "../pages/identity-upload.page";
import { PreRegistrationPage } from "../pages/preregistration.page";

/**
 * End-to-end arrival → pre-registration workflow.
 *
 * Map locators in the page objects to your app (data-testid preferred).
 * Copy `.env.example` to `.env` and set BASE_URL / APPOINTMENT_NAME.
 */
test.describe("Appointment arrival pre-registration", () => {
  test("complete arrival, demographics, identity upload, questionnaires, consent, and submit", async ({
    page,
  }) => {
    test.setTimeout(240_000);

    const dashboard = new DashboardPage(page);
    const appointment = new AppointmentPage(page);
    const preReg = new PreRegistrationPage(page);
    const identityUpload = new IdentityUploadPage(page);

    await loginIfConfigured(page);
    await page.goto("/");
    await explicitWait(page, testConfig.sliderWaitMs);

    await test.step("Open the required appointment from the dashboard", async () => {
      await dashboard.openAppointment(testConfig.appointmentName || undefined);
    });

    await test.step("Validate Arrival is available and open the pre-registration slider", async () => {
      await appointment.validateArrivalEnabled();
      await appointment.clickArrival();
      await preReg.waitForSlider();
    });

    await test.step("Confirm demographics: Kind/Kin affiliation has no options, Edit is visible", async () => {
      await preReg.scrollToDemographics();
      await preReg.validateKinAffiliationViewMode();
    });

    let selectedIdentities: string[] = [];
    await test.step("Identity multi-select keeps exactly two options, then save and verify", async () => {
      selectedIdentities = await preReg.ensureIdentitySelectionCount(2);
      expect(selectedIdentities).toHaveLength(2);
      await preReg.saveForm();
      await preReg.validateIdentityShownOnForm(selectedIdentities);
    });

    let identityOwner = "";
    let healthcarePlan = "";
    await test.step("Add another identity: upload front and back, owner, plan, save", async () => {
      await preReg.startAddIdentity();
      await identityUpload.chooseUploadDocument();
      await identityUpload.uploadFrontAndBack();
      await identityUpload.clickNext();
      identityOwner = await identityUpload.selectIdentityOwner();
      await identityUpload.clickNext();
      healthcarePlan = await identityUpload.selectHealthcarePlan();
      await identityUpload.saveIdentity();
      await preReg.waitForSlider();
      await preReg.validateSavedIdentityDetails({
        owner: identityOwner,
        plan: healthcarePlan,
      });
    });

    await test.step("Questionnaires: set Performed dates to today, answer both question blocks, save", async () => {
      await preReg.setPerformedDatesToToday();
      await preReg.answerYesNoQuestions("Yes");
      await preReg.answerChoiceQuestions();
      await preReg.saveForm();
    });

    await test.step("Open consent in a new window, verify text, return to parent", async () => {
      await preReg.openConsentAndReturn(testConfig.consentTextSnippet);
    });

    await test.step("Verify copay when present, then submit", async () => {
      await preReg.validateCopayIfPresent();
      await preReg.submitPreRegistration();
    });

    await test.step("Arrival is disabled after the workflow is submitted", async () => {
      await appointment.validateArrivalDisabled();
    });
  });
});
