const { Before, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

const { BoardingDroppingActions } = require('../../../tests/PageAction/buses/BoardingAndDroppingActions');
const {
    PassengerDetailsActions,
    getPassengerExcelData,
} = require('../../../tests/PageAction/buses/PassengerDetailsActions');
const { SeatBookingActions } = require('../../../tests/PageAction/buses/SeatBookingActions');

function getSeatBooking(world) {
    if (!world.seatBooking) {
        world.seatBooking = new SeatBookingActions(world.page);
    }
    return world.seatBooking;
}

function getBoardingDropping(world) {
    if (!world.boardingDropping) {
        world.boardingDropping = new BoardingDroppingActions(world.page);
    }
    return world.boardingDropping;
}

function getPassengerDetails(world) {
    if (!world.passengerDetails) {
        world.passengerDetails = new PassengerDetailsActions(world.page);
    }
    return world.passengerDetails;
}

Before({ tags: '@TC_52 or @215' }, function () {
    this.passengerSeatCount = getPassengerExcelData('TC_52').length;
});

Before({ tags: '@TC_53 or @216' }, function () {
    this.passengerSeatCount = getPassengerExcelData('TC_53').length;
});

When('User selects available seats for passengers', async function () {
    await getSeatBooking(this).selectAvailableSeats(this.passengerSeatCount || 1);
});

// Boarding and Dropping Selection

When('User selects boarding and dropping points', async function () {
    const boardingDropping = getBoardingDropping(this);

    await boardingDropping.selectFirstBoardingPoint();
    await boardingDropping.selectDroppingPoint();
});

When('User clicks Fill Passenger Details', async function () {
    await getBoardingDropping(this).clickFillPassengerDetailsIfPresent();
});

// Passenger Details Page

Then('Passenger Details page should be displayed', async function () {
    this.passengerDetails = new PassengerDetailsActions(this.page);

    await expect(this.passengerDetails.obj.passengerNameInput(0)).toBeVisible();

    console.log('Passenger Details Page Displayed');
});

// TC_51 - Single Passenger

When('User enters valid details for one passenger', async function () {
    await getPassengerDetails(this).enterValidSinglePassengerDetails();
});

// TC_52 and TC_53 - Excel DDT

When('User enters passenger details from Excel for {word}', async function (sheetName) {
    await getPassengerDetails(this).enterPassengerDetailsFromExcel(sheetName);
});

// TC_54 - Parameterized Age

When('User enters passenger age {string}', async function (age) {
    await getPassengerDetails(this).enterPassengerAge(age);
});

Then('Passenger age validation should be {string}', async function (result) {
    await getPassengerDetails(this).verifyAgeValidationResult(result);
});

// TC_55 - Mobile Number Validation

When('User enters passenger details without mobile number', async function () {
    await getPassengerDetails(this).enterDetailsWithoutMobileNumber();
});

Then('Mobile number validation should be displayed', async function () {
    await getPassengerDetails(this).verifyMobileValidationDisplayed();
});

// Common Passenger Actions

When('User clicks Continue', async function () {
    await getPassengerDetails(this).clickContinue();
});

Then('Passenger details should be accepted', async function () {
    await getPassengerDetails(this).verifyPassengerDetailsAccepted();
});

Then('Mandatory passenger fields should be highlighted', async function () {
    await getPassengerDetails(this).verifyMandatoryFieldsHighlighted();
});
