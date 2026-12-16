
class PaymentSummaryObjects {

    constructor(page) {
        this.page = page;

        // TC_61 - Fare Breakup
        this.fareBreakupHeading = page.getByText('Fare breakup', { exact: true });
        this.baseFareLabel = page.getByText('Base Fare', { exact: true });
        this.gstLabel = page.getByText('GST', { exact: true });
        this.redDealLabel = page.getByText('redDeal', { exact: true });
        this.totalPayableValue = page.locator(
            'xpath=//*[normalize-space()="Total"]/following::*[contains(text(),"₹")][1]'
        ).first();

        // TC_61 - Trip Summary
        this.operatorDetails = page.getByText('zingbus plus', { exact: true });
        this.boardingDetails = page.getByText(
            'Hinjawadi Bhujbal Chowk, Pune',
            { exact: true }
        );
        this.droppingDetails = page.getByText('Nerul, Mumbai', { exact: true });

        this.passengersHeading = page.getByText('Passengers', { exact: true });
        this.seatNumber = page.getByText(/Seat No\./i);
        this.ticketSentText = page.getByText(/Your ticket will be sent to/i);

        // TC_62 and TC_63 - Coupon
        this.haveCouponToggle = page.getByText('Have a coupon code', { exact: true });
        this.couponCodeInput = page.getByPlaceholder('Coupon code');
        this.applyCouponBtn = page.getByRole('button', {
            name: 'Apply',
            exact: true
        });
        this.removeCouponBtn = page.getByRole('button', {
            name: 'Remove',
            exact: true
        });

        this.invalidCouponError = page.getByText(
            'Offer is either invalid or expired.'
        );

        this.loginRequiredMsg = page.getByText(/Please signup\/login/i).first();

        // Login Modal
        this.loginModalHeading = page.getByText(
            /Login to get exciting offers/i
        ).first();

        this.closeModalBtn = page.locator('[aria-label="Close"]').first();

        // TC_64 - Gift Card
        this.giftCardOption = page.getByText(
            'Have a redBus gift card?',
            { exact: true }
        );

        this.giftCardCodeInput = page.getByPlaceholder('Gift card code');
        this.giftCardPinInput = page.getByPlaceholder('PIN');

        this.redeemGiftCardBtn = page.getByRole('button', {
            name: 'Redeem gift card',
            exact: true
        });

        // TC_65 - Credit / Debit Card
        this.addCardOption = page.getByText(
            /Add credit\/debit card/i
        ).first();

        this.cardNumberInput = page.getByLabel(/Card number/i);
        this.cardHolderNameInput = page.getByLabel(/Enter name/i);
        this.cardExpiryInput = page.getByLabel(/Expiry date/i);
        this.cardCvvInput = page.locator('input[type="password"]').first();

        this.payNowButton = page.getByRole('button', {
            name: /^Pay\s*₹/i
        });
    }
}

module.exports = { PaymentSummaryObjects };
