const { test } = require('@playwright/test');
const assert = require('node:assert/strict');
const { BasePage } = require('../../BaseClass/BasePage');
const HotelAction = require('../../PageAction/hotels2/HotelAction');

test.describe('RedBus Hotel Search and Filters Suite (HT)', () => {
  let base;
  let filterAction;

  test.beforeEach(async ({ page }) => {
    base = new BasePage(page);
    filterAction = new HotelAction(base);
  });

  test('HT_21 | Apply the 4-star hotel filter (Static + Positive)', async () => {
    await filterAction.openHotelResults('Pune');
    const propertyCount = await filterAction.selectStarRatings([4]);
    const result = await filterAction.verifyStarRatingResults([4]);
    assert.ok(propertyCount > 0);
    assert.equal(result.starRatings[0], 4);
  });

  for (const stars of [3, 4, 5]) {
    test(`HT_22 | Filter Pune hotels by ${stars} stars (Parameterized)`, async () => {
      await filterAction.openHotelResults('Pune');
      const propertyCount = await filterAction.selectStarRatings([stars]);
      const result = await filterAction.verifyStarRatingResults([stars]);
      assert.ok(propertyCount > 0);
      assert.ok(result.displayedHotels > 1);
    });
  }

  test('HT_23 | Sort hotel results by lowest price (Positive)', async () => {
    await filterAction.openHotelResults('Pune');
    const result = await filterAction.sortHotelsByLowestPrice();
    assert.match(result.sortState, /ascending/i);
  });

  test('HT_24 | Indicate a zero-result filter combination (Negative)', async () => {
    await filterAction.openHotelResults('Pune');
    await filterAction.selectStarRatings([5]);
    const result = await filterAction.verifyUnavailablePriceRange('₹0 - ₹1,000');
    assert.equal(result.noMatches, true);
    assert.match(result.message, /,\s*0,/);
  });
});
