const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');

Given('the user is on the hotel guest details form', async function () {
  await this.hotelAction.openGuestDetailsForm('Pune');
});

When('the user enters valid hotel guest details', async function () {
  this.hotelGuestDetails = await this.hotelAction.enterGuestDetails({
    firstName: 'Rahul',
    lastName: 'Sharma',
    email: 'rahul.sharma@example.com',
    mobile: '9876543210',
  });
});

When('the user proceeds to the hotel payment page', async function () {
  this.hotelPaymentUrl = await this.hotelAction.proceedToPayment();
});

When('the user selects UPI as the payment method', async function () {
  this.selectedHotelPayment = await this.hotelAction.selectUpiPayment();
});

Then('UPI should be displayed as the selected payment option', function () {
  assert.match(this.hotelPaymentUrl, /funnelStep=payment/i);
  assert.match(this.base.page.url(), /funnelStep=payment#INSTRUMENT/i);
  assert.deepEqual(this.selectedHotelPayment, { paymentMethod: 'UPI', selected: true });
});
