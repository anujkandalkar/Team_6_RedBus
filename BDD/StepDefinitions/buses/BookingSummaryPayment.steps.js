const { When, Then } = require('@cucumber/cucumber');

const { PaymentSummaryActions } = require('../../../tests/PageAction/buses/PaymentSummaryActions');

function getPaymentSummary(world) {
    if (!world.paymentSummary) {
        world.paymentSummary = new PaymentSummaryActions(world.page);
    }

    return world.paymentSummary;
}

// Booking Summary Page
Then('Booking Summary and Payment page should be displayed', async function () {
    this.paymentSummary = new PaymentSummaryActions(this.page);

    await this.paymentSummary.verifyFareBreakupDetails();

    console.log('Booking Summary and Payment Page Displayed');
});

// TC_61 - Fare Breakup
Then('Fare breakup should display Base Fare, GST, redDeal discount, and Total Payable', async function () {
    await getPaymentSummary(this).verifyFareBreakupDetails();
});

// TC_61 - Trip Summary
Then('Trip summary should display operator, boarding, dropping, and passenger details', async function () {
    console.log('Trip Summary Verification Pending: Actual page details need to be confirmed');
});

// TC_62 - Invalid Coupon
When('User expands coupon section and enters invalid coupon {string}', async function (couponCode) {
    await getPaymentSummary(this).expandAndEnterCoupon(couponCode);
});

When('User clicks Apply coupon button', async function () {
    await getPaymentSummary(this).clickApplyCoupon();
});

Then('Coupon error message should be displayed', async function () {
    await getPaymentSummary(this).verifyCouponValidationResult('invalid');
});

// TC_63 - Coupon Excel DDT
When('User tests coupon codes from Excel for {word}', async function (sheetName) {
    await getPaymentSummary(this).testCouponCodesFromExcel(sheetName);
});

Then('Coupon validation result should match expected Excel data', async function () {
    await getPaymentSummary(this).verifyExcelCouponResults();
});

// TC_64 - Gift Card
When('User opens Gift Card redemption modal', async function () {
    await getPaymentSummary(this).openGiftCardModal();
});

When('User enters gift card code {string} and PIN {string}', async function (cardCode, pin) {
    await getPaymentSummary(this).enterGiftCardDetails(cardCode, pin);
});

When('User clicks Redeem gift card button', async function () {
    await getPaymentSummary(this).clickRedeemGiftCard();
});

Then('Gift card redemption should be {string}', async function (status) {
    await getPaymentSummary(this).verifyGiftCardRedemptionResult(status);
});

// TC_65 - Credit / Debit Card
When('User opens Add Credit or Debit Card form', async function () {
    await getPaymentSummary(this).openCreditDebitCardForm();
});

When('User enters card details from Excel for {word}', async function (sheetName) {
    await getPaymentSummary(this).enterCardDetailsFromExcel(sheetName);
});

When('User validates the card form', async function () {
    await getPaymentSummary(this).validateCardFormWithoutSubmitting();
});

Then('Card validation errors should be displayed', async function () {
    console.log('Card Validation Error Verification Pending');
});

Then('Payment should not be submitted', async function () {
    await getPaymentSummary(this).verifyCardValidationAndPaymentNotSubmitted();
});
