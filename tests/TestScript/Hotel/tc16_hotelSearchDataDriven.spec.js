const { test } = require('@playwright/test');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');
const hotelsData = require('../../../test-data/hotels/hotelsData.json');

test.describe('Hotel Search - JSON Data-Driven (TDD)', () => {
  for (const row of hotelsData.dataDrivenLocations) {
    test(`TC_16_SearchHotels_MultipleLocations_DataDriven - ${row.city}`, async ({ page }) => {
      const hotelsActions = new HotelsActions(page);

      await hotelsActions.navigateToHotels();
      await hotelsActions.selectLocation(row.city);
      await hotelsActions.searchHotels();
      await hotelsActions.verifyHotelSearchResults(row.expectedCity);
    });
  }
});