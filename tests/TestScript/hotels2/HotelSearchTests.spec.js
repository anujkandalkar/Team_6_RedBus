const { test } = require('@playwright/test');
const assert = require('node:assert/strict');
const { BasePage } = require('../../BaseClass/BasePage');
const HotelSearchAction = require('../../PageAction/hotels2/HotelSearchAction');

test.describe('RedBus Hotel Search Suite (TC)', () => {
  let base;
  let hotelAction;

  test.beforeEach(async ({ page }) => {
    base = new BasePage(page);
    hotelAction = new HotelSearchAction(base);
  });

  test('TC_001 | Verify Hotels option on homepage (Static)', async () => {
    await hotelAction.openRedBusHome();
    await base.waitForVisible(hotelAction.hotelPO.hotelsNavigationLink, 15000);
    assert.equal(await hotelAction.hotelPO.hotelsNavigationLink.isEnabled(), true);
    await hotelAction.openHotelsFromHome();
  });

  for (const city of ['Pune', 'Mumbai', 'Delhi', 'Bangalore']) {
    test(`TC_002 | Search hotels in ${city} (Parameterized + Positive)`, async () => {
      const result = await hotelAction.searchHotelsForCity(city);
      assert.ok(result.cardCount > 0);
      assert.ok(result.hotelName);
    });
  }

  test('TC_003 | Search Pune hotels with valid dates and 2 adults (Positive)', async () => {
    const result = await hotelAction.searchHotelsForCity('Pune', {
      checkIn: '2026-12-20',
      checkOut: '2026-12-21',
      adults: 2,
    });
    assert.ok(result.cardCount > 0);
    assert.ok(result.cardText.includes('₹'));
  });

  test('TC_004 | Block a checkout date before check-in (Negative)', async () => {
    await hotelAction.verifyEarlierCheckoutDateIsBlocked('2026-12-20', '2026-12-19');
  });
});
