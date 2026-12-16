const { Given, When, Then } = require('@cucumber/cucumber');
const { SeatBookingActions } = require('../../../tests/PageAction/buses/SeatBookingActions');

function getSeatBooking(world) {
    if (!world.seatBooking) {
        world.seatBooking = new SeatBookingActions(world.page);
    }
    return world.seatBooking;
}

Given('user is on RedBus website', async function () {
    this.seatBooking = new SeatBookingActions(this.page);

    await this.page.goto('https://www.redbus.in', {
        waitUntil: 'domcontentloaded'
    });

    console.log('User is on RedBus website');
});

When('user searches buses from {string} to {string}', async function (from, to) {
    await getSeatBooking(this).searchBuses(from, to);
});

Then('departure and arrival timings should be displayed', async function () {
    await getSeatBooking(this).verifyDepartureAndArrivalTimings();
});

Given('user opens the seat layout', async function () {
    await getSeatBooking(this).openSeatLayout();
});

When('user attempts to continue without selecting any seat', async function () {
    await getSeatBooking(this).attemptContinueWithoutSeat();
});

Then('continuing should be blocked until a seat is selected', async function () {
    await getSeatBooking(this).verifyContinueIsBlocked();
});

When('user selects bus type {string}', async function (busType) {
    await getSeatBooking(this).selectBusTypeFilter(busType);
});

Then('buses matching {string} should be displayed', async function (busType) {
    await getSeatBooking(this).verifyFilteredBusesDisplayed(busType);
});

When('user selects the {string} seat {string}', async function (seatType, seatNumber) {
    await getSeatBooking(this).selectDeckSeat(seatType, seatNumber);
});

Then('the selected seat should be highlighted', async function () {
    await getSeatBooking(this).verifySelectedSeatHighlighted();
});

Then('lower deck and upper deck should be displayed', async function () {
    await getSeatBooking(this).verifyDecksAndAvailableSeats();
});

Then('available seats should be displayed', async function () {
    await getSeatBooking(this).verifyDecksAndAvailableSeats();
});
