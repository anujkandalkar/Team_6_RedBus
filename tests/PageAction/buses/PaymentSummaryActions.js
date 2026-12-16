
const path = require('node:path');
const { expect } = require('@playwright/test');

const { PaymentSummaryObjects } = require('../../PageObject/buses/PaymentSummaryObjects');
const { readExcelSheet } = require('../../BaseClass/excelReader');

const PAYMENT_EXCEL_PATH = path.resolve(
    __dirname,
    '../../../test-data/buses/BookingSummaryPayment.xlsx'
);

/**
 * Reads payment or coupon test rows from BookingSummaryPayment.xlsx.
 * @param {string} sheetName
 * @returns {Array<Record<string, any>>}
 */
function getPaymentExcelData(sheetName) {
    return readExcelSheet(PAYMENT_EXCEL_PATH, sheetName);
}

class PaymentSummaryActions {

    constructor(page) {
        this.page = page;
        this.obj = new PaymentSummaryObjects(page);
        this.excelCouponResults = [];
    }

    // TC_61 - Fare Breakup Details

    async verifyFareBreakupDetails() {

        await expect(this.page).toHaveURL(/paymentDetails/i, {
            timeout: 15000
        });

        await expect(this.obj.fareBreakupHeading).toBeVisible();
        await expect(this.obj.baseFareLabel).toBeVisible();
        await expect(this.obj.gstLabel).toBeVisible();
        await expect(this.obj.redDealLabel).toBeVisible();

        await expect(this.obj.totalPayableValue).toContainText(/₹[\d,]+/);

        console.log('Fare Breakup Details Verified');
    }

    // TC_61 - Trip Summary Details

    async verifyTripSummaryDetails() {

        await expect(this.obj.operatorDetails).toBeVisible();
        await expect(this.obj.boardingDetails).toBeVisible();
        await expect(this.obj.droppingDetails).toBeVisible();

        await expect(this.obj.passengersHeading).toBeVisible();
        await expect(this.obj.seatNumber).toBeVisible();
        await expect(this.obj.ticketSentText).toBeVisible();

        console.log('Trip Summary Details Verified');
    }

    // TC_62 - Invalid Coupon

    async expandAndEnterCoupon(couponCode) {

        if (!(await this.obj.couponCodeInput.isVisible().catch(() => false))) {
            await this.obj.haveCouponToggle.click();
        }

        await this.obj.couponCodeInput.fill(couponCode);

        console.log(`Coupon Code Entered: ${couponCode}`);
    }

    async clickApplyCoupon() {

        await this.obj.applyCouponBtn.click();

        console.log('Apply Coupon Button Clicked');
    }

    async verifyCouponValidationResult(expectedOutcome) {

        if (expectedOutcome === 'invalid') {

            await expect(this.obj.invalidCouponError).toBeVisible({
                timeout: 5000
            });

        } else {

            const loginModalVisible = await this.obj.loginModalHeading
                .isVisible()
                .catch(() => false);

            const loginMessageVisible = await this.obj.loginRequiredMsg
                .isVisible()
                .catch(() => false);

            expect(loginModalVisible || loginMessageVisible).toBeTruthy();
        }

        console.log(`Coupon Validation Result: ${expectedOutcome}`);
    }

    // TC_63 - Coupon Excel DDT

    async testCouponCodesFromExcel(sheetName) {

        const couponData = getPaymentExcelData(sheetName);

        this.excelCouponResults = [];

        for (const coupon of couponData) {

            await this.expandAndEnterCoupon(coupon.CouponCode);

            await this.clickApplyCoupon();

            const invalidMessageVisible = await this.obj.invalidCouponError
                .waitFor({ state: 'visible', timeout: 3000 })
                .then(() => true)
                .catch(() => false);

            const actualResult = invalidMessageVisible
                ? 'invalid'
                : 'not_invalid';

            this.excelCouponResults.push({
                couponCode: coupon.CouponCode,
                expected: coupon.ExpectedOutcome,
                actual: actualResult
            });

            console.log(
                `Coupon: ${coupon.CouponCode} | Expected: ${coupon.ExpectedOutcome} | Actual: ${actualResult}`
            );
        }
    }

    async verifyExcelCouponResults() {

        expect(this.excelCouponResults.length).toBeGreaterThan(0);

        for (const result of this.excelCouponResults) {

            expect(result.actual).toBe(result.expected);
        }

        console.log('Excel Coupon DDT Results Verified');
    }

    // TC_64 - Gift Card

    async openGiftCardModal() {

        await this.obj.giftCardOption.click();

        await expect(this.obj.giftCardCodeInput).toBeVisible({
            timeout: 5000
        });

        console.log('Gift Card Modal Opened');
    }

    async enterGiftCardDetails(cardCode, pin) {

        await this.obj.giftCardCodeInput.fill(cardCode || '');
        await this.obj.giftCardPinInput.fill(pin || '');

        console.log('Gift Card Details Entered');
    }

    async clickRedeemGiftCard() {

        if (await this.obj.redeemGiftCardBtn.isEnabled().catch(() => false)) {
            await this.obj.redeemGiftCardBtn.click();
        }

        console.log('Redeem Gift Card Button Checked');
    }

    async verifyGiftCardRedemptionResult(expectedStatus) {

        const loginTriggered = await this.obj.loginModalHeading
            .isVisible()
            .catch(() => false);

        if (expectedStatus === 'accepted') {

            expect(loginTriggered).toBeTruthy();

        } else {

            await expect(this.page).toHaveURL(/paymentDetails/i);
        }

        if (await this.obj.closeModalBtn.isVisible().catch(() => false)) {
            await this.obj.closeModalBtn.click();
        }

        console.log(`Gift Card Validation Result: ${expectedStatus}`);
    }

    // TC_65 - Credit / Debit Card

    async openCreditDebitCardForm() {

        await this.obj.addCardOption.click();

        await expect(this.obj.cardNumberInput).toBeVisible({
            timeout: 5000
        });

        console.log('Credit / Debit Card Form Opened');
    }

    async enterCardDetails({ cardNumber, nameOnCard, expiry, cvv }) {

        await this.obj.cardNumberInput.fill(String(cardNumber || ''));
        await this.obj.cardHolderNameInput.fill(String(nameOnCard || ''));
        await this.obj.cardExpiryInput.fill(String(expiry || ''));
        await this.obj.cardCvvInput.fill(String(cvv || ''));

        console.log('Card Details Entered');
    }

    async enterCardDetailsFromExcel(sheetName) {

        const cardData = getPaymentExcelData(sheetName);

        for (const card of cardData) {

            await this.obj.cardNumberInput.fill('');
            await this.obj.cardHolderNameInput.fill('');
            await this.obj.cardExpiryInput.fill('');
            await this.obj.cardCvvInput.fill('');

            await this.enterCardDetails({
                cardNumber: card.CardNumber,
                nameOnCard: card.NameOnCard,
                expiry: card.Expiry,
                cvv: card.CVV
            });

            console.log(
                `Card Data Entered: ${card.CardNumber || 'Blank'}`
            );
        }
    }

    async validateCardFormWithoutSubmitting() {

        await expect(this.obj.payNowButton).toBeVisible();

        console.log('Card Form Checked Without Payment Submission');
    }

    async verifyCardValidationAndPaymentNotSubmitted() {

        await expect(this.page).toHaveURL(/paymentDetails/i);

        await expect(this.obj.payNowButton).toBeVisible();

        console.log('Payment Not Submitted');
    }
}

module.exports = { PaymentSummaryActions };
