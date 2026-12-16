const { test } = require('@playwright/test');
const assert = require('node:assert/strict');
const { BasePage } = require('../../BaseClass/BasePage');
const HotelSearchAction = require('../../PageAction/hotels2/HotelSearchAction');

test.describe('RedBus Hotel Rooms and Guests Suite (HT)', () => {
  let base;
  let hotelAction;

  test.beforeEach(async ({ page }) => {
    base = new BasePage(page);
    hotelAction = new HotelSearchAction(base);
    await hotelAction.openHotelsHome();
  });

  test('HT_06 | Select 2 adults and 1 room (Static + Positive)', async () => {
    const selection = await hotelAction.setRoomAndAdultCount(1, 2);
    assert.equal(selection.adults, 2);
    assert.equal(selection.rooms, 1);
    assert.match(selection.summary, /2\s*Adults?/i);
    assert.match(selection.summary, /1\s*Rooms?/i);
  });

  for (const [adults, rooms] of [
    [2, 1],
    [4, 2],
    [3, 1],
  ]) {
    test(`HT_07 | Select ${adults} adults and ${rooms} room(s) (Parameterized)`, async () => {
      const selection = await hotelAction.setRoomAndAdultCount(rooms, adults);
      assert.equal(selection.adults, adults);
      assert.equal(selection.rooms, rooms);
    });
  }

  test('HT_08 | Add two children and select their ages (Positive)', async () => {
    const selection = await hotelAction.addChildrenWithAges([5, 8]);
    assert.equal(selection.adults, 2);
    assert.equal(selection.children, 2);
    assert.deepEqual(selection.ages, ['5 years', '8 years']);
  });

  test('HT_09 | Prompt for a child age when it is not selected (Negative)', async () => {
    const selection = await hotelAction.verifyChildAgePrompt();
    assert.equal(selection.children, 1);
    assert.deepEqual(selection.ages, ['Select age']);
  });
});
