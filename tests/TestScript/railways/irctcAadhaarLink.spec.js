const path = require('path');
const { test } = require('@playwright/test');
const { IrctcAadhaarLinkActions } = require('../../PageAction/railways/IrctcAadhaarLinkActions');
const { readExcelSheet } = require('../../BaseClass/excelReader');

const excelPath = path.resolve(__dirname, '../../../test-data/railways/irctcAadhaarData.xlsx');
let guideConfig = { expectedHeading: 'Steps to link your IRCTC id with Aadhaar' };
try {
  const [sheetGuideConfig] = readExcelSheet(excelPath, 'GuideConfig');
  if (sheetGuideConfig) guideConfig = sheetGuideConfig;
} catch {
  // Fallback when GuideConfig sheet is not present in irctcAadhaarData.xlsx
}
const outboundMatrix = readExcelSheet(excelPath, 'OutboundMatrix');

test.describe('IRCTC Aadhaar Linking Guide and Outbound Booking', () => {
  test('Watch the Aadhaar linking guide video for 2 seconds and pause it', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);

    await aadhaarActions.navigateToRailways();
    await aadhaarActions.openAadhaarLinkGuide(guideConfig.expectedHeading);
    await aadhaarActions.verifyYouTubeIframeVisible();
    await aadhaarActions.playAndPauseEmbeddedVideo(2000);
  });

  for (const row of outboundMatrix) {
    test(`Validate IRCTC ticket search (${row.from} to ${row.to}) - ${row.expectedResult} (${row.date})`, async ({ page }) => {
      const aadhaarActions = new IrctcAadhaarLinkActions(page);

      await aadhaarActions.navigateToAadhaarGuide();
      await aadhaarActions.handoffToIrctcAndSelectEnglish();
      await aadhaarActions.fillAndSubmitIrctcBookTicket(row);
      await aadhaarActions.verifyIrctcSearchOutcome(row);
    });
  }

  test('TC_02_6 Validate IRCTC search error when destination is left blank', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);

    await aadhaarActions.navigateToAadhaarGuide();
    await aadhaarActions.handoffToIrctcAndSelectEnglish();
    await aadhaarActions.enterFromAndLeaveToBlank('PUNE');
    await aadhaarActions.clickIrctcSearchTrains();
    await aadhaarActions.verifyAndCloseValidationPopup('Please submit correct input');
  });

  test('TC_02_7 Validate IRCTC search error when source and destination are identical', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);

    await aadhaarActions.navigateToAadhaarGuide();
    await aadhaarActions.handoffToIrctcAndSelectEnglish();
    await aadhaarActions.enterSameFromAndTo('PUNE');
    await aadhaarActions.clickIrctcSearchTrains();
    await aadhaarActions.verifyAndCloseValidationPopup("Origin and destination can't be same.");
  });

  test('TC_02_8 Validate IRCTC search error when both source and destination are blank', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);

    await aadhaarActions.navigateToAadhaarGuide();
    await aadhaarActions.handoffToIrctcAndSelectEnglish();
    await aadhaarActions.leaveFromAndToBlank();
    await aadhaarActions.clickIrctcSearchTrains();
    await aadhaarActions.verifyAndCloseValidationPopup('Please submit correct input');
  });
});
