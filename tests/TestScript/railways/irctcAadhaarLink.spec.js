const path = require('path');
const XLSX = require('xlsx');
const { test } = require('@playwright/test');
const { IrctcAadhaarLinkActions } = require('../../PageAction/railways/IrctcAadhaarLinkActions');
const { readExcelSheet } = require('../../BaseClass/excelReader');

const dataDir = path.resolve(__dirname, '../../../test-data/railways');
const excelPath = path.join(dataDir, 'irctcAadhaarData.xlsx');
let guideConfig = { expectedHeading: 'Steps to link your IRCTC id with Aadhaar' };
try {
  const [sheetGuideConfig] = readExcelSheet(excelPath, 'GuideConfig');
  if (sheetGuideConfig) guideConfig = sheetGuideConfig;
} catch {
  // Fallback when GuideConfig sheet is not present in irctcAadhaarData.xlsx
}

function readRowByCellRef(excelFile, sheetName, cellRef) {
  const filePath = path.join(dataDir, excelFile);
  const rows = readExcelSheet(filePath, sheetName);
  const normalizedRef = String(cellRef || '').trim().toUpperCase();
  const { r } = XLSX.utils.decode_cell(normalizedRef);
  const row = rows[r - 1];
  if (!row) {
    throw new Error(`Cell "${cellRef}" row not found in ${excelFile} [${sheetName}]`);
  }
  return row;
}

const dynamicCases = [
  { excelFile: 'irctcAadhaarData.xlsx', sheetName: 'OutboundMatrix', cellRef: 'A2' },
  { excelFile: 'irctcAadhaarData.xlsx', sheetName: 'Sheet1', cellRef: 'A3' },
  { excelFile: 'irctcDynamicSearchData.xlsx', sheetName: 'MorningRoutes', cellRef: 'A4' },
  { excelFile: 'irctcDynamicSearchData.xlsx', sheetName: 'EveningRoutes', cellRef: 'A5' },
];

test.describe('IRCTC Aadhaar Linking Guide and Outbound Booking', () => {
  test('Watch the Aadhaar linking guide video for 2 seconds and pause it', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);

    await aadhaarActions.navigateToRailways();
    await aadhaarActions.openAadhaarLinkGuide(guideConfig.expectedHeading);
    await aadhaarActions.verifyYouTubeIframeVisible();
    await aadhaarActions.playAndPauseEmbeddedVideo(2000);
  });

  for (const cfg of dynamicCases) {
    const row = readRowByCellRef(cfg.excelFile, cfg.sheetName, cfg.cellRef);
    test(`${cfg.excelFile} [${cfg.sheetName}] (${cfg.cellRef}): ${row.from} to ${row.to} (${row.date})`, async ({ page }) => {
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
