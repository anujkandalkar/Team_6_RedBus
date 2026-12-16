const assert = require('node:assert/strict');
const path = require('node:path');
const XLSX = require('xlsx');
const { When, Then } = require('@cucumber/cucumber');

const EXCEL_FILE_PATH = path.resolve(
  __dirname,
  '../../../test-data/hotels2/RedBus_TestData.xlsx'
);

function readExcelCell({ sheet, cell, filePath = EXCEL_FILE_PATH }) {
  const workbook = XLSX.readFile(filePath);
  const worksheet = workbook.Sheets[sheet];
  if (!worksheet) {
    throw new Error(`Sheet "${sheet}" not found in Excel file: ${filePath}`);
  }
  const cellObj = worksheet[cell];
  if (!cellObj || cellObj.v === undefined || cellObj.v === null) {
    throw new Error(`Cell "${cell}" is empty or not found in sheet "${sheet}"`);
  }
  return String(cellObj.v).trim();
}

async function readCellFromDataTable(dataTable) {
  const rows = dataTable.hashes();
  if (rows.length !== 1) {
    throw new Error(
      `Expected one Excel cell reference for this scenario, received ${rows.length}`
    );
  }
  const [reference] = rows;
  return readExcelCell(reference);
}

When(
  'the user searches hotels using this Excel data:',
  async function (dataTable) {
    const city = await readCellFromDataTable(dataTable);
    this.excelSearchCity = city;
    this.hotelSearchResult = await this.hotelAction.searchHotelsForCity(city, {
      adults: 2,
    });
  }
);

Then(
  'hotel results with names and prices should be displayed for the city loaded from Excel',
  async function () {
    const result = this.hotelSearchResult;
    assert.ok(result, 'Expected hotel search results for the Excel city');
    assert.ok(result.cardCount > 0, `Expected hotels in ${this.excelSearchCity}`);
    assert.ok(result.hotelName, 'Expected a hotel name in the first result');
    assert.match(result.cardText, /₹\s*[\d,]+/);
  }
);

When(
  'the user selects the star rating loaded from Excel:',
  async function (dataTable) {
    const ratingText = await readCellFromDataTable(dataTable);
    const rating = Number(ratingText);
    if (!Number.isInteger(rating) || ![3, 4, 5].includes(rating)) {
      throw new Error(`Excel star rating must be 3, 4, or 5; received "${ratingText}"`);
    }

    this.excelStarRating = rating;
    await this.hotelAction.selectStarRatings([rating]);
  }
);

Then(
  'the displayed hotel results should match the Excel star rating',
  async function () {
    assert.ok(
      Number.isInteger(this.excelStarRating),
      'Expected a hotel star rating to be loaded from Excel'
    );
    const result = await this.hotelAction.verifyStarRatingResults([
      this.excelStarRating,
    ]);
    assert.equal(result.starRatings[0], this.excelStarRating);
  }
);
