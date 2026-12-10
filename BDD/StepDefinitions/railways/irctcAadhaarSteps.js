const path = require('path');
const { Given, When, Then } = require('@cucumber/cucumber');
const { IrctcAadhaarLinkActions } = require('../../../tests/PageAction/railways/IrctcAadhaarLinkActions');
const { readExcelSheet } = require('../../../tests/BaseClass/excelReader');

const excelPath = path.resolve(__dirname, '../../../test-data/railways/irctcAadhaarData.xlsx');
const [guideConfig] = readExcelSheet(excelPath, 'GuideConfig');
const outboundMatrix = readExcelSheet(excelPath, 'OutboundMatrix');

function getOutboundRow(testCase) {
  const row = outboundMatrix.find((item) => item.testCase === testCase);
  if (!row) {
    throw new Error(`Test case "${testCase}" not found in OutboundMatrix sheet of ${excelPath}`);
  }
  return row;
}

Given('the user is on the redRail IRCTC Aadhaar Link guide page', async function () {
  this.aadhaarActions = new IrctcAadhaarLinkActions(this.page);
  await this.aadhaarActions.navigateToAadhaarGuide();
});

When('the user clicks Continue to link Aadhar and selects English on IRCTC', async function () {
  await this.aadhaarActions.handoffToIrctcAndSelectEnglish();
});

When('the user submits the IRCTC BOOK TICKET form using Excel row {string}', async function (testCase) {
  const row = getOutboundRow(testCase);
  await this.aadhaarActions.fillAndSubmitIrctcBookTicket(row);
});

Then(
  'the IRCTC search outcome should match the expected result for Excel row {string}',
  async function (testCase) {
    const row = getOutboundRow(testCase);
    await this.aadhaarActions.verifyIrctcSearchOutcome(row);
  }
);

When('the user opens the IRCTC Aadhaar link guide and verifies the heading from Excel', async function () {
  this.aadhaarActions = new IrctcAadhaarLinkActions(this.page);
  await this.aadhaarActions.openAadhaarLinkGuide(guideConfig.expectedHeading);
});

Then('the embedded YouTube video iframe should be visible', async function () {
  await this.aadhaarActions.verifyYouTubeIframeVisible();
});

When('the user plays the embedded video for the configured duration and pauses it', async function () {
  await this.aadhaarActions.playAndPauseEmbeddedVideo(Number(guideConfig.playDurationMs));
});

Then(
  'the user opens the video Share modal and verifies the WhatsApp share option is visible',
  async function () {
    await this.aadhaarActions.openShareAndVerifyWhatsApp();
  }
);
