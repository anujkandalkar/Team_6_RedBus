const path = require('path');
const { Given, When, Then } = require('@cucumber/cucumber');
const { IrctcAadhaarLinkActions } = require('../../../tests/PageAction/railways/IrctcAadhaarLinkActions');
const { readExcelSheet } = require('../../../tests/BaseClass/excelReader');

const excelPath = path.resolve(__dirname, '../../../test-data/railways/irctcAadhaarData.xlsx');
let guideConfig = { expectedHeading: 'Steps to link your IRCTC id with Aadhaar' };
try {
  const [sheetGuideConfig] = readExcelSheet(excelPath, 'GuideConfig');
  if (sheetGuideConfig) guideConfig = sheetGuideConfig;
} catch {
  // Fallback when GuideConfig sheet is not present in irctcAadhaarData.xlsx
}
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

When(
  'the user submits and verifies the IRCTC BOOK TICKET form using Excel rows:',
  { timeout: 180 * 1000 },
  async function (dataTable) {
    const rows = dataTable.hashes();
    const irctcHomeUrl = this.aadhaarActions.irctcPage.url();
    this.irctcDataTableVerified = false;

    for (let i = 0; i < rows.length; i++) {
      const { testCase } = rows[i];
      const row = getOutboundRow(testCase);

      await this.aadhaarActions.fillAndSubmitIrctcBookTicket(row);
      await this.aadhaarActions.verifyIrctcSearchOutcome(row);

      if (i < rows.length - 1) {
        await this.aadhaarActions.irctcPage.goto(irctcHomeUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 30000,
        });
        await this.aadhaarActions.dismissLoginPopupIfVisible();
        const irctc = this.aadhaarActions.aadhaarPage.getIrctcLocators(
          this.aadhaarActions.irctcPage
        );
        await irctc.fromInput.waitFor({ state: 'visible', timeout: 15000 });
      }
    }

    this.irctcDataTableVerified = true;
  }
);

Then('all IRCTC Excel DataTable search outcomes should pass', async function () {
  if (!this.irctcDataTableVerified) {
    throw new Error('IRCTC Excel DataTable search outcomes did not complete.');
  }
});

When('the user opens the IRCTC Aadhaar link guide and verifies the heading from Excel', async function () {
  this.aadhaarActions = new IrctcAadhaarLinkActions(this.page);
  await this.aadhaarActions.openAadhaarLinkGuide(guideConfig.expectedHeading);
});

Then('the embedded YouTube video iframe should be visible', async function () {
  await this.aadhaarActions.verifyYouTubeIframeVisible();
});

When('the user plays the embedded video for 2 seconds and pauses it', async function () {
  await this.aadhaarActions.playAndPauseEmbeddedVideo(2000);
});

When(
  'the user enters {string} in the From station field and leaves the To station field blank',
  async function (stationCode) {
    await this.aadhaarActions.enterFromAndLeaveToBlank(stationCode);
  }
);

When(
  'the user enters {string} in both the From and To station fields',
  async function (stationCode) {
    await this.aadhaarActions.enterSameFromAndTo(stationCode);
  }
);

When('the user leaves both the From and To station fields blank', async function () {
  await this.aadhaarActions.leaveFromAndToBlank();
});

When('the user clicks the IRCTC Search Trains button', async function () {
  await this.aadhaarActions.clickIrctcSearchTrains();
});

Then(
  'the IRCTC validation popup should display {string} and close',
  async function (expectedMessage) {
    await this.aadhaarActions.verifyAndCloseValidationPopup(expectedMessage);
  }
);
