
class PassengerDetailsObjects {
    constructor(page) {
        this.page = page;

        this.editContactBtn = page.getByRole('button', { name: 'Edit', exact: true }).first();

        this.mobileInput = page.locator('input[type="tel"]').first();
        this.emailInput = page.locator('input[type="email"]').first();

        this.continueBookingBtn = page.locator('button[aria-label^="Continue booking"]');

        this.nameErrorMsg = page.getByText('Enter your name in English');
        this.ageErrorMsg = page.getByText('Please enter valid Age');
        this.genderErrorMsg = page.getByText('Please select valid gender');
        this.phoneErrorMsg = page.getByText('Please enter valid phone number');

        this.fareBreakupHeading = page.getByText('Fare breakup', { exact: true });
    }

    passengerNameInput(index = 0) {
        return this.page.getByPlaceholder('Enter your Name').nth(index);
    }

    passengerAgeInput(index = 0) {
        return this.page.getByPlaceholder('Enter Age').nth(index);
    }

    passengerGenderOption(index = 0, gender = 'Male') {
        return this.page.getByText(gender, { exact: true })
            .nth(index)
            .locator('xpath=ancestor::*[@role="radio"][1]');
    }
}

module.exports = { PassengerDetailsObjects };
