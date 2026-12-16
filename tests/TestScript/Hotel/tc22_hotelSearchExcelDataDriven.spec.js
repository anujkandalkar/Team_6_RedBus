const { test } = require('@playwright/test');
const XLSX = require('xlsx');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { stdin, stdout } = require('node:process');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');

const workbookDirectory = path.resolve(__dirname, '../../../test-data/hotels');
const configuredPath = process.env.HOTEL_EXCEL_PATH;
const workbookPath = configuredPath
  ? path.resolve(configuredPath.replace(/^~(?=$|[\\/])/, os.homedir()))
  : selectWorkbookFromFolder();

function selectWorkbookFromFolder() {
  const workbooks = fs.readdirSync(workbookDirectory)
    .filter((file) => /\.(xlsx|xls|xlsm)$/i.test(file))
    .sort();

  if (!workbooks.length) {
    throw new Error(`No Excel workbooks were found in ${workbookDirectory}. Set HOTEL_EXCEL_PATH to choose a workbook elsewhere.`);
  }

  // Keep automated/non-interactive runs usable with the standard workbook.
  if (!stdin.isTTY) {
    const defaultWorkbook = workbooks.find((file) => file.toLowerCase() === 'hotelsearchdata.xlsx') || workbooks[0];
    return path.join(workbookDirectory, defaultWorkbook);
  }

  stdout.write(`\nSelect the Excel workbook to use for hotel test data (${workbookDirectory}):\n`);
  workbooks.forEach((file, index) => stdout.write(`  ${index + 1}. ${file}\n`));

  const defaultIndex = Math.max(0, workbooks.findIndex((file) => file.toLowerCase() === 'hotelsearchdata.xlsx'));
  stdout.write(`Enter a number [${defaultIndex + 1}]: `);

  const input = Buffer.alloc(1);
  let answer = '';
  while (true) {
    const bytesRead = fs.readSync(stdin.fd, input, 0, 1, null);
    if (!bytesRead || input[0] === 10 || input[0] === 13) break;
    answer += input.toString('utf8', 0, bytesRead);
  }

  const selection = answer.trim() ? Number(answer.trim()) : defaultIndex + 1;
  if (!Number.isInteger(selection) || selection < 1 || selection > workbooks.length) {
    throw new Error(`Invalid workbook selection: ${answer.trim()}`);
  }

  return path.join(workbookDirectory, workbooks[selection - 1]);
}

if (!fs.existsSync(workbookPath)) {
  throw new Error(
    `Hotel Excel workbook not found: ${workbookPath}. Set HOTEL_EXCEL_PATH to the workbook on your laptop.`
  );
}

const workbook = XLSX.readFile(workbookPath);
const configuredSheet = process.env.HOTEL_EXCEL_SHEET?.trim();
const configuredRef = process.env.HOTEL_EXCEL_REF?.trim();

if (configuredSheet && !workbook.SheetNames.includes(configuredSheet)) {
  throw new Error(`Worksheet "${configuredSheet}" was not found. Available worksheets: ${workbook.SheetNames.join(', ')}`);
}

const selectedSheetNames = configuredSheet ? [configuredSheet] : workbook.SheetNames;
let rows = selectedSheetNames.flatMap((sheetName) =>
  XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]).map((row) => ({ ...row, Sheet: sheetName }))
);

if (configuredRef) {
  rows = rows.filter((row) => String(row.Ref ?? '').trim() === configuredRef);
  if (!rows.length) {
    throw new Error(`Ref "${configuredRef}" was not found${configuredSheet ? ` in worksheet "${configuredSheet}"` : ''}.`);
  }
}

if (!rows.length || !('Ref' in rows[0]) || !('City' in rows[0]) || !('ExpectedCity' in rows[0])) {
  throw new Error('Every selected worksheet must contain Ref, City, and ExpectedCity column headers and at least one data row.');
}

test.describe('Hotel Search - Excel Data-Driven (TDD)', () => {
  for (const row of rows) {
    test(`TC_22_SearchHotels_ExcelDataDriven - ${row.Ref} - ${row.City}`, async ({ page }) => {
      const hotelsActions = new HotelsActions(page);
      await hotelsActions.navigateToHotels();
      await hotelsActions.selectLocation(row.City);
      await hotelsActions.searchHotels();
      await hotelsActions.verifyHotelSearchResults(row.ExpectedCity);
    });
  }
});
