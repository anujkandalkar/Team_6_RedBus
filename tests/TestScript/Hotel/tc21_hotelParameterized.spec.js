const { test } = require('@playwright/test');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');

const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Goa', 'Kolkata'];

test.describe('Hotels - Parameterized city selection', () => {
  for (const city of cities) {
    test(`TC_21_SelectLocation - ${city}`, async ({ page }) => {
      const actions = new HotelsActions(page);
      await actions.navigateToHotels();
      await actions.selectLocation(city);
      await actions.searchHotels();
      await actions.verifyHotelSearchResults(city);
    });
  }
});