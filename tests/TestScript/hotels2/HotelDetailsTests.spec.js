const { test } = require('@playwright/test');
const assert = require('node:assert/strict');
const { BasePage } = require('../../BaseClass/BasePage');
const HotelAction = require('../../PageAction/hotels2/HotelAction');

test.describe('RedBus Hotel Details Suite (HT)', () => {
  let base;
  let hotelDetailsAction;

  test.beforeEach(async ({ page }) => {
    base = new BasePage(page);
    hotelDetailsAction = new HotelAction(base);
  });

  test('HT_11 | Display the selected hotel name and address (Static + Positive)', async () => {
    const hotelNames = await hotelDetailsAction.searchHotelsByName(
      'Courtyard by Marriott Pune'
    );
    const hotelName = hotelNames.find((name) => /Courtyard by Marriott Pune/i.test(name));
    assert.ok(hotelName, 'Expected Courtyard by Marriott Pune in Pune hotel results');

    const details = await hotelDetailsAction.openHotelDetails(hotelName);
    assert.equal(details.name, hotelName);
    assert.match(details.address, /^Address:\s*\S/i);
  });

  test('HT_12 | Display details for multiple hotels (Parameterized)', async () => {
    await hotelDetailsAction.searchHotels('Pune');
    const hotelNames = (await hotelDetailsAction.getHotelNames()).slice(0, 3);
    assert.equal(hotelNames.length, 3, 'Expected at least three Pune hotel results');

    for (const hotelName of hotelNames) {
      const details = await hotelDetailsAction.openHotelDetails(hotelName);
      assert.equal(details.name, hotelName);
      assert.match(details.address, /^Address:\s*\S/i);
      await hotelDetailsAction.closeHotelDetails();
    }
  });

  test('HT_13 | Display hotel images and amenities (Positive)', async () => {
    await hotelDetailsAction.searchHotels('Pune');
    const [hotelName] = await hotelDetailsAction.getHotelNames();
    assert.ok(hotelName, 'Expected a Pune hotel result');
    await hotelDetailsAction.openHotelDetails(hotelName);

    const result = await hotelDetailsAction.verifyHotelImagesAndAmenities(hotelName);
    assert.ok(result.visibleImages > 0);
    assert.equal(result.amenitiesVisible, true);
  });

  test('HT_14 | Handle an unavailable hotel without crashing (Negative)', async () => {
    await hotelDetailsAction.searchHotels('Pune');
    const result = await hotelDetailsAction.verifyUnavailableHotel('Unavailable hotel');
    assert.equal(result.unavailable, true);
  });
});
