
const path = require('node:path');
const { expect } = require('@playwright/test');
const { PassengerDetailsObjects } = require('../../PageObject/buses/PassengerDetailsObjects');
const { readExcelSheet } = require('../../BaseClass/excelReader');

const PASSENGER_EXCEL_PATH = path.resolve(
    __dirname,
    '../../../test-data/buses/PassengerDetails.xlsx'
);

/**
 * Reads passenger rows from PassengerDetails.xlsx and normalizes column keys.
 * @param {string} sheetName
 * @returns {Array<{name: string, age: string|number, gender: string, mobile: string}>}
 */
function getPassengerExcelData(sheetName) {
    const rows = readExcelSheet(PASSENGER_EXCEL_PATH, sheetName);
    return rows.map((row) => ({
        name: row.name ?? row.Name ?? '',
        age: row.age ?? row.Age ?? '',
        gender: row.gender ?? row.Gender ?? '',
        mobile: row.mobile ?? row.Mobile ?? '',
    }));
}

class PassengerDetailsActions {

    constructor(page) {
        this.page = page;
        this.obj = new PassengerDetailsObjects(page);
        this.enteredPassengers = [];
    }

    async ensureMobileNumber(phoneNumber = '9876543210') {

        if (await this.obj.editContactBtn.isVisible().catch(() => false)) {
            await this.obj.editContactBtn.click();
        }

        await expect(this.obj.mobileInput).toBeVisible();
        await this.obj.mobileInput.fill(phoneNumber);
    }

    async fillPassenger(index, { name, age, gender }) {

        if (name !== undefined) {
            await this.obj.passengerNameInput(index).fill(name);
        }

        if (age !== undefined) {
            await this.obj.passengerAgeInput(index).fill(String(age));
        }

        if (gender) {
            await this.obj.passengerGenderOption(index, gender).click();
        }
    }

    async enterValidSinglePassengerDetails() {

        await this.ensureMobileNumber('9876543210');

        const passenger = {
            name: 'Rohit Sharma',
            age: 25,
            gender: 'Male'
        };
        await this.fillPassenger(0, passenger);
        this.enteredPassengers = [passenger];

        console.log('Valid Single Passenger Details Entered');
    }

    async enterMultiplePassengersDetails(passengersList, phone = '9876543210') {

        await this.ensureMobileNumber(phone);

        for (let i = 0; i < passengersList.length; i++) {
            await this.fillPassenger(i, passengersList[i]);
        }

        this.enteredPassengers = passengersList;
        console.log('Multiple Passenger Details Entered');
    }

    async enterPassengerDetailsFromExcel(sheetName) {

        const passengers = getPassengerExcelData(sheetName);

        await this.enterMultiplePassengersDetails(passengers);

        console.log(`${sheetName} Passenger Data Loaded From Excel`);
    }

    async enterPassengerAge(age) {

        await this.ensureMobileNumber('9876543210');

        await this.fillPassenger(0, {
            name: 'Test Passenger',
            age: age,
            gender: 'Male'
        });

        console.log(`Passenger Age Entered: ${age}`);
    }

    async verifyAgeValidationResult(expectedResult) {

        if (expectedResult.toLowerCase() === 'accepted') {
            await expect(this.obj.ageErrorMsg).toHaveCount(0);
        } else {
            await expect(this.obj.ageErrorMsg.first()).toBeVisible({
                timeout: 5000
            });
        }

        console.log(`Age Validation Result: ${expectedResult}`);
    }

    async enterDetailsWithoutMobileNumber() {

        if (await this.obj.editContactBtn.isVisible().catch(() => false)) {
            await this.obj.editContactBtn.click();
        }

        await this.obj.mobileInput.fill('');

        await this.fillPassenger(0, {
            name: 'Rohit Sharma',
            age: 25,
            gender: 'Male'
        });

        console.log('Passenger Details Entered Without Mobile Number');
    }

    async verifyMobileValidationDisplayed() {

        await expect(this.obj.phoneErrorMsg).toBeVisible({
            timeout: 5000
        });

        console.log('Mobile Number Validation Displayed');
    }

    async clickContinue() {

        await this.obj.continueBookingBtn.click();

        console.log('Continue Booking Clicked');
    }

    async verifyPassengerDetailsAccepted() {

        expect(this.enteredPassengers.length).toBeGreaterThan(0);

        for (let index = 0; index < this.enteredPassengers.length; index++) {
            const passenger = this.enteredPassengers[index];
            await expect(this.obj.passengerNameInput(index)).toHaveValue(passenger.name);
            await expect(this.obj.passengerAgeInput(index)).toHaveValue(String(passenger.age));
            await expect(this.obj.passengerGenderOption(index, passenger.gender))
                .toHaveAttribute('aria-checked', 'true');
        }

        await expect(this.obj.nameErrorMsg).toBeHidden();
        await expect(this.obj.ageErrorMsg).toBeHidden();
        await expect(this.obj.genderErrorMsg).toBeHidden();
        await expect(this.obj.phoneErrorMsg).toBeHidden();

        console.log('Passenger Details Accepted');
    }

    async verifyMandatoryFieldsHighlighted() {

        const errors = [
            this.obj.nameErrorMsg,
            this.obj.ageErrorMsg,
            this.obj.genderErrorMsg
        ];

        let errorFound = false;

        for (const error of errors) {
            if (await error.first().isVisible().catch(() => false)) {
                errorFound = true;
            }
        }

        expect(errorFound).toBeTruthy();

        console.log('Mandatory Passenger Field Validation Verified');
    }
}

module.exports = { PassengerDetailsActions, getPassengerExcelData };
