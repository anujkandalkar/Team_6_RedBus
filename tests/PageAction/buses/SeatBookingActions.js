
const { expect } = require('@playwright/test');
const { SeatBookingObjects } = require('../../PageObject/buses/SeatBookingObjects');
const { BusSearchActions } = require('./BusSearchActions');

class SeatBookingActions {

   constructor(page) {
    this.page = page;
    this.obj = new SeatBookingObjects(page);
    this.busSearch = new BusSearchActions(page);
    this.lastSelectedSeat = null;
    this.lastSelectedDeck = null;

    
}
async searchBuses(from, to) {
    await this.busSearch.enterFromCity(from);
    await this.busSearch.enterToCity(to);
    await this.busSearch.selectJourneyDate('20');
    await this.busSearch.clickSearchBuses();

    console.log(`Searching Buses: ${from} to ${to}`);
}

    // TC30: Verify Departure and Arrival Timings
    async verifyDepartureAndArrivalTimings() {
        await expect(this.obj.firstBusCard).toBeVisible({ timeout: 15000 });
        await expect(this.obj.busTimings.first()).toBeVisible();
        await expect(this.obj.busTimings.nth(1)).toBeVisible();

        const cardAriaLabel = await this.obj.firstBusCard.getAttribute('aria-label');

        expect(cardAriaLabel).toMatch(/Departs\s+\d{2}:\d{2},\s+arrives\s+\d{2}:\d{2}/i);

        console.log('Departure and Arrival Timings Verified');
    }

    // TC32: Filter Buses by Bus Type
    async selectBusTypeFilter(busType) {
        const normalizedType = busType.trim().toUpperCase();

        const targetCheckbox = normalizedType === 'AC'
            ? this.obj.acFilterCheckbox
            : this.obj.nonAcFilterCheckbox;

        await targetCheckbox.scrollIntoViewIfNeeded();
        await targetCheckbox.click();

        await expect(targetCheckbox).toBeChecked();

        console.log(`${busType} Filter Selected`);
    }

    async verifyFilteredBusesDisplayed(busType) {
        await expect(this.obj.busCardsList.first()).toBeVisible({ timeout: 10000 });

        const firstCardLabel = await this.obj.busCardsList.first().getAttribute('aria-label');

        if (busType.trim().toUpperCase() === 'AC') {
            expect(firstCardLabel).toMatch(/\bA\/C\b/i);
            expect(firstCardLabel).not.toMatch(/\bNON\s*A\/C\b/i);
        } else {
            expect(firstCardLabel).toMatch(/\bNON\s*A\/C\b/i);
        }

        console.log(`${busType} Buses Verified`);
    }

    // Open Seat Layout
    async openSeatLayout() {
        await this.obj.viewSeatsBtn.click();

        await expect(this.page).toHaveURL(/step=SL/i, { timeout: 60000 });
        await expect(
            this.obj.lowerDeckLabel.or(this.obj.availableSeats.first())
        ).toBeVisible({ timeout: 60000 });

        console.log('Seat Layout Opened');
    }

    async selectAvailableSeats(count = 1) {
        for (let index = 0; index < count; index++) {
            const availableSeat = this.obj.unselectedAvailableSeats.first();
            await expect(availableSeat).toBeVisible({ timeout: 60000 });
            await availableSeat.click();
        }

        await expect(this.obj.selectedSeats).toHaveCount(count, { timeout: 60000 });
        console.log(`${count} Available Seat(s) Selected`);
    }

    // TC34: Verify Decks and Available Seats
    async verifyDecksAndAvailableSeats() {
        await expect(this.obj.lowerDeckLabel).toBeVisible();
        await expect(this.obj.upperDeckLabel).toBeVisible();

        const availableCount = await this.obj.availableSeats.count();

        expect(availableCount).toBeGreaterThan(0);

        console.log('Lower Deck, Upper Deck and Available Seats Verified');
    }

    // TC31: Continue Without Selecting Any Seat
    async attemptContinueWithoutSeat() {
        await expect(this.obj.selectBoardingDroppingBtn).toBeHidden();

        console.log('Continue Without Seat Is Blocked');
    }

    async verifyContinueIsBlocked() {
        await expect(this.obj.selectBoardingDroppingBtn).toHaveCount(0);
        await expect(this.page).toHaveURL(/step=SL/i);

        console.log('Seat Selection Required to Continue');
    }

    // TC33: Select Seat from Lower or Upper Deck
    async selectDeckSeat(seatType, seatNumber) {
        let resolvedCode = seatNumber.toUpperCase();

        if (/^L\d+$/.test(resolvedCode)) {
            resolvedCode = resolvedCode.replace('L', 'LD');
        } else if (/^U\d+$/.test(resolvedCode)) {
            resolvedCode = resolvedCode.replace('U', 'UD');
        }

        const seatLocator = this.obj.seatByCode(resolvedCode);

        await expect(seatLocator).toBeVisible({ timeout: 10000 });
        await seatLocator.click();

        this.lastSelectedSeat = seatLocator;
        this.lastSelectedDeck = seatType.toLowerCase();

        console.log(`${seatType} Deck Seat Selected: ${seatNumber}`);
    }

    async verifySelectedSeatHighlighted() {
        await expect(this.lastSelectedSeat).toHaveAttribute('aria-label', /currently selected/i);
        await expect(this.lastSelectedSeat).toHaveAttribute(
            'aria-label',
            new RegExp(`, ${this.lastSelectedDeck} deck,`, 'i')
        );

        console.log('Selected Seat Highlighted Successfully');
    }
}

module.exports = { SeatBookingActions };
