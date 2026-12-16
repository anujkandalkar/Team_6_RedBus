class HotelBookingPageObject {
  constructor(page) {
    this.page = page;
  }

  get firstNameInput() {
    return this.page.locator('input[placeholder="Enter first name"]');
  }

  get lastNameInput() {
    return this.page.locator('input[placeholder="Enter last name"]');
  }

  get emailInput() {
    return this.page.locator('input[placeholder="Enter email address"]');
  }

  get mobileInput() {
    return this.page.locator('input[placeholder="10-digit mobile number"]');
  }

  get titleSelect() {
    return this.page.locator('select').nth(0);
  }

  get stateSelect() {
    return this.page.locator('select').nth(2);
  }

  get proceedToPayButton() {
    return this.page.getByRole('button', { name: 'Proceed to Pay', exact: true });
  }

  get paymentStep() {
    return this.page.getByText('UPI', { exact: true }).first();
  }

  get upiOption() {
    return this.page
      .getByText('Pay through QR code', { exact: true })
      .filter({ visible: true });
  }

  get upiQrHeading() {
    return this.page
      .getByText('Pay using QR code, scan it with any UPI App', { exact: true })
      .filter({ visible: true });
  }

}

module.exports = HotelBookingPageObject;
