const { test } = require('@playwright/test');
const assert = require('node:assert/strict');
const { BasePage } = require('../../BaseClass/BasePage');
const HotelAction = require('../../PageAction/hotels2/HotelAction');

test.describe('RedBus Hotel Booking and Payment Suite (HT)', () => {
  let base;
  let bookingAction;

  test.beforeEach(async ({ page }) => {
    base = new BasePage(page);
    bookingAction = new HotelAction(base);
  });

  test('HT_16 | Accept valid guest details (Static + Positive)', async () => {
    await bookingAction.openGuestDetailsForm();
    const details = await bookingAction.enterGuestDetails({
      firstName: 'Rahul',
      lastName: 'Sharma',
      mobile: '9876543210',
    });
    assert.equal(details.firstName, 'Rahul');
    assert.equal(details.mobile, '9876543210');
  });

  for (const guest of [
    { firstName: 'Rahul', lastName: 'Sharma', mobile: '9876543210' },
    { firstName: 'Neha', lastName: 'Patel', mobile: '9123456780' },
    { firstName: 'Aarav', lastName: 'Mehta', mobile: '9988776655' },
  ]) {
    test(`HT_17 | Accept guest ${guest.firstName} with a valid mobile (Parameterized)`, async () => {
      await bookingAction.openGuestDetailsForm();
      const details = await bookingAction.enterGuestDetails(guest);
      assert.equal(details.firstName, guest.firstName);
      assert.equal(details.mobile, guest.mobile);
    });
  }

  test('HT_18 | Proceed to the payment page with valid details (Positive)', async () => {
    await bookingAction.openGuestDetailsForm();
    await bookingAction.enterGuestDetails({
      firstName: 'Rahul',
      lastName: 'Sharma',
      mobile: '9876543210',
    });
    await bookingAction.proceedToPayment();
    assert.match(base.page.url(), /funnelStep=payment/i);
  });

  test('HT_19 | Show validation for blank mandatory guest details (Negative)', async () => {
    await bookingAction.openGuestDetailsForm();
    const result = await bookingAction.verifyBlankGuestValidation();
    assert.ok(result.invalidFields.length > 0 || result.visibleMessages.length > 0);
  });
});
