export const testConfig = {
  appointmentName: process.env.APPOINTMENT_NAME ?? "",
  identitySelectionCount: Number(process.env.IDENTITY_SELECTION_COUNT ?? 2),
  explicitWaitMs: 1_000,
  sliderWaitMs: 2_000,
  overlayWaitMs: 3_000,
  consentTextSnippet:
    process.env.CONSENT_TEXT_SNIPPET ?? "consent",
} as const;

export const fixtureFiles = {
  idFront: "tests/fixtures/files/id-front.png",
  idBack: "tests/fixtures/files/id-back.png",
} as const;
