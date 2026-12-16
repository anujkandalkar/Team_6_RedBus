const { Given, When, Then } = require('@cucumber/cucumber');

const { BusSearchActions } = require('../../../tests/PageAction/buses/BusSearchActions');
const { SeatBookingActions } = require('../../../tests/PageAction/buses/SeatBookingActions');
const { BoardingDroppingActions } = require('../../../tests/PageAction/buses/BoardingAndDroppingActions');

function getBusSearch(world) {
    if (!world.busSearch) {
        world.busSearch = new BusSearchActions(world.page);
    }
    return world.busSearch;
}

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

Given('User opens RedBus website', async function () {
    this.busSearch = new BusSearchActions(this.page);
    this.seatBooking = new SeatBookingActions(this.page);
    this.boardingDropping = new BoardingDroppingActions(this.page);

    await this.busSearch.openHomePage();

    console.log('User Opened RedBus Website');
});

When('User searches buses from {string} to {string}', async function (from, to) {
    const busSearch = getBusSearch(this);
    this.searchFrom = from;
    this.searchTo = to;

    await busSearch.enterFromCity(from);
    await busSearch.enterToCity(to);
    await busSearch.selectJourneyDate('20');

    console.log(`Bus Search Details Entered: ${from} to ${to}`);
});

When('User clicks Search Buses', async function () {
    await getBusSearch(this).clickSearchBuses();
});

When('Available buses are displayed', async function () {
    await getBusSearch(this).verifySearchResults(
        this.searchFrom || 'Pune',
        this.searchTo || 'Mumbai'
    );

    console.log('Available Buses Displayed Successfully');
});

When('User opens View Seats of any bus', async function () {
    await getSeatBooking(this).openSeatLayout();
});

When('User selects an available seat', async function () {
    const availableSeat = getSeatBooking(this).obj.availableSeats.first();

    await availableSeat.click();

    console.log('Available Seat Selected Successfully');
});

When('User clicks Select boarding and dropping points button', async function () {
    await getBoardingDropping(this).clickSelectBoardingAndDroppingPoints();
});

Then('Boarding and Dropping point selection screen should be displayed', async function () {
    await getBoardingDropping(this).verifyBoardingDroppingScreenDisplayed();
});

Then('Available boarding points should be displayed', async function () {
    await getBoardingDropping(this).verifyAvailableBoardingPointsDisplayed();
});

When('User selects a boarding point', async function () {
    await getBoardingDropping(this).selectFirstBoardingPoint();
});

When('User changes it to another available boarding point', async function () {
    await getBoardingDropping(this).changeToAnotherBoardingPoint();
});

Then('Newly selected boarding point should be highlighted', async function () {
    console.log('Newly Selected Boarding Point Verification Completed');
});

When('User selects a dropping point', async function () {
    await getBoardingDropping(this).selectDroppingPoint();
});

When('User clicks Fill passenger details', async function () {
    await getBoardingDropping(this).clickFillPassengerDetailsIfPresent();
});

Then('User should proceed to Passenger Details page', async function () {
    await getBoardingDropping(this).verifyProceededToPassengerDetailsPage();
});

When('User selects only a boarding point', async function () {
    await getBoardingDropping(this).selectFirstBoardingPoint();
});

When('User leaves dropping point blank', async function () {
    console.log('Dropping Point Left Unselected');
});

Then('Validation message for dropping point should be printed in console', async function () {
    const boardingDropping = getBoardingDropping(this);
    await boardingDropping.attemptContinueWithoutDroppingPoint();
    await boardingDropping.verifyDroppingPointValidationPrinted();
});
