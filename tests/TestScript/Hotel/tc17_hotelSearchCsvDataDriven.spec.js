const { test } = require('@playwright/test');
const XLSX = require('xlsx');
const fs = require('node:fs');
const path = require('node:path');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');

const csvPath = path.join(__dirname, '../../../test-data/hotels/hotelSearchData.csv');
const workbook = XLSX.read(fs.readFileSync(csvPath, 'utf8'), { type: 'string' });
const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

test.describe('Hotel Search - CSV Data-Driven (TDD)', () => {
  for (const row of rows) {
    test(`TC_17_SearchHotels_CSVDataDriven - ${row.City}`, async ({ page }) => {
      const hotelsActions = new HotelsActions(page);
      await hotelsActions.navigateToHotels();
      await hotelsActions.selectLocation(row.City);
      await hotelsActions.searchHotels();
      await hotelsActions.verifyHotelSearchResults(row.ExpectedCity);
    });
  }
});