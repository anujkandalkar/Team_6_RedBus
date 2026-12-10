const path = require('path');
const { test } = require('@playwright/test');
const { IrctcAadhaarLinkActions } = require('../../PageAction/railways/IrctcAadhaarLinkActions');
const { readExcelSheet } = require('../../BaseClass/excelReader');

const excelPath = path.resolve(__dirname, '../../../test-data/railways/irctcAadhaarData.xlsx');
const [guideConfig] = readExcelSheet(excelPath, 'GuideConfig');
const outboundMatrix = readExcelSheet(excelPath, 'OutboundMatrix');

test.describe('IRCTC Aadhaar Linking Guide and Outbound Booking', () => {
  test('Watch the Aadhaar linking guide video and check the WhatsApp share option', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);

    await aadhaarActions.navigateToRailways();
    await aadhaarActions.openAadhaarLinkGuide(guideConfig.expectedHeading);
    await aadhaarActions.verifyYouTubeIframeVisible();
    await aadhaarActions.playAndPauseEmbeddedVideo(Number(guideConfig.playDurationMs));
    await aadhaarActions.openShareAndVerifyWhatsApp();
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
});
