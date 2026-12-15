const path = require('path');
const XLSX = require('xlsx');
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

function resolveExcelPath(excelFile) {
  if (path.isAbsolute(excelFile)) return excelFile;
  if (excelFile.includes('/') || excelFile.includes('\\')) {
    return path.resolve(process.cwd(), excelFile);
  }
  return path.resolve(__dirname, '../../../test-data/railways', excelFile);
}

function getExcelRowByCellRef({ excelFile, sheetName, cellRef }) {
  const filePath = resolveExcelPath(excelFile);
  const sheetRows = readExcelSheet(filePath, sheetName);
  const normalizedRef = String(cellRef || '').trim().toUpperCase();
  const { r } = XLSX.utils.decode_cell(normalizedRef);
  const rowIndex = r - 1;

  if (Number.isNaN(rowIndex) || rowIndex < 0 || rowIndex >= sheetRows.length) {
    throw new Error(
      `Cell "${cellRef}" maps to row ${rowIndex + 1} which is out of bounds for sheet "${sheetName}" in ${filePath}`
    );
  }

  return sheetRows[rowIndex];
}

Given('the user is on the redRail IRCTC Aadhaar Link guide page', async function () {
  this.aadhaarActions = new IrctcAadhaarLinkActions(this.page);
  await this.aadhaarActions.navigateToAadhaarGuide();
});

When('the user clicks Continue to link Aadhar and selects English on IRCTC', async function () {
  await this.aadhaarActions.handoffToIrctcAndSelectEnglish();
});

When(
  'the user submits and verifies the IRCTC BOOK TICKET form using dynamic Excel DataTable:',
  { timeout: 180 * 1000 },
  async function (dataTable) {
    const entries = dataTable.hashes();
    this.dynamicExcelVerified = false;

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const row = getExcelRowByCellRef(entry);
      console.log(
        `[DynamicExcel] File="${entry.excelFile}" Sheet="${entry.sheetName}" Cell=${entry.cellRef} -> ${row.testCase} (${row.from} -> ${row.to}, ${row.date})`
      );

      await this.aadhaarActions.fillAndSubmitIrctcBookTicket(row);
      await this.aadhaarActions.verifyIrctcSearchOutcome(row);

      if (i < entries.length - 1) {
        const currentUrl = this.aadhaarActions.irctcPage.url();
        if (!currentUrl.includes('train-search')) {
          await this.aadhaarActions.irctcPage.goBack({
            waitUntil: 'domcontentloaded',
            timeout: 30000,
          });
        }
        await this.aadhaarActions.dismissLoginPopupIfVisible();
        const irctc = this.aadhaarActions.aadhaarPage.getIrctcLocators(
          this.aadhaarActions.irctcPage
        );
        await irctc.fromInput.waitFor({ state: 'visible', timeout: 15000 });
      }
    }

    this.dynamicExcelVerified = true;
  }
);

Then('all dynamic Excel IRCTC search outcomes should pass', async function () {
  if (!this.dynamicExcelVerified) {
    throw new Error('Dynamic Excel IRCTC search outcomes did not complete.');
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
