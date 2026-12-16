const { test, expect } = require('@playwright/test');
const { BusSearchActions } = require('../../PageAction/buses/BusSearchActions');
const { SeatBookingActions } = require('../../PageAction/buses/SeatBookingActions');
const { BoardingDroppingActions } = require('../../PageAction/buses/BoardingAndDroppingActions');
const { PassengerDetailsActions } = require('../../PageAction/buses/PassengerDetailsActions');
const { PaymentSummaryActions } = require('../../PageAction/buses/PaymentSummaryActions');

const giftCardCases = [
  { cardCode: '1234567890123456', pin: '123456', status: 'accepted' },
  { cardCode: 'INVALIDCARD', pin: '0000', status: 'rejected' },
  { cardCode: '', pin: '', status: 'rejected' },
];

async function navigateToPaymentSummary(page) {
  const busSearch = new BusSearchActions(page);
  const seatBooking = new SeatBookingActions(page);
  const boardingDropping = new BoardingDroppingActions(page);
  const passengerDetails = new PassengerDetailsActions(page);
  const paymentSummary = new PaymentSummaryActions(page);

  await busSearch.openHomePage();
  await busSearch.enterFromCity('Pune');
  await busSearch.enterToCity('Mumbai');
  await busSearch.selectJourneyDate('20');
  await busSearch.clickSearchBuses();
  await busSearch.verifySearchResults('Pune', 'Mumbai');

  await seatBooking.openSeatLayout();
  await seatBooking.obj.availableSeats.first().click();

  await boardingDropping.clickSelectBoardingAndDroppingPoints();
  await boardingDropping.verifyBoardingDroppingScreenDisplayed();
  await boardingDropping.selectFirstBoardingPoint();
  await boardingDropping.selectDroppingPoint();
  await boardingDropping.clickFillPassengerDetailsIfPresent();

  await expect(passengerDetails.obj.passengerNameInput(0)).toBeVisible();
  await passengerDetails.enterValidSinglePassengerDetails();
  await passengerDetails.clickContinue();
  await passengerDetails.verifyPassengerDetailsAccepted();

  await paymentSummary.verifyFareBreakupDetails();
  return paymentSummary;
}

test.describe('Booking Summary and Payment Validation', () => {
  test('@219 Verify Booking Summary and Fare Breakup details', async ({ page }) => {
    const paymentSummary = await navigateToPaymentSummary(page);
    await paymentSummary.verifyFareBreakupDetails();
  });

  test('@220 Apply an invalid coupon code on Payment page', async ({ page }) => {
    const paymentSummary = await navigateToPaymentSummary(page);
    await paymentSummary.expandAndEnterCoupon('INVALID99');
    await paymentSummary.clickApplyCoupon();
    await paymentSummary.verifyCouponValidationResult('invalid');
  });

  test('@221 Validate multiple coupon codes from Excel sheet', async ({ page }) => {
    const paymentSummary = await navigateToPaymentSummary(page);
    await paymentSummary.testCouponCodesFromExcel('TC_63');
    await paymentSummary.verifyExcelCouponResults();
  });

  for (const { cardCode, pin, status } of giftCardCases) {
    test(`@222 Validate Gift Card code and PIN inputs (${cardCode || 'blank'} -> ${status})`, async ({ page }) => {
      const paymentSummary = await navigateToPaymentSummary(page);
      await paymentSummary.openGiftCardModal();
      await paymentSummary.enterGiftCardDetails(cardCode, pin);
      await paymentSummary.clickRedeemGiftCard();
      await paymentSummary.verifyGiftCardRedemptionResult(status);
    });
  }

  test('@223 Validate Credit or Debit Card fields using Excel data', async ({ page }) => {
    const paymentSummary = await navigateToPaymentSummary(page);
    await paymentSummary.openCreditDebitCardForm();
    await paymentSummary.enterCardDetailsFromExcel('TC_65');
    await paymentSummary.validateCardFormWithoutSubmitting();
    await paymentSummary.verifyCardValidationAndPaymentNotSubmitted();
  });
});
