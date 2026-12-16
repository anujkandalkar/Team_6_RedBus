
class SeatBookingObjects {

    constructor(page) {
        this.page = page;

        // Bus Listing
        this.firstBusCard = page.locator('li[aria-label*="Departs"]').first();
        this.busTimings = this.firstBusCard.getByText(/^\d{2}:\d{2}$/);

        // Bus Type Filters
        this.acFilterCheckbox = page.getByRole('checkbox', { name: /^AC\s*\(\d+\)/i }).first();
        this.nonAcFilterCheckbox = page.getByRole('checkbox', { name: /^NONAC\s*\(\d+\)/i }).first();
        this.busCardsList = page.locator('li[aria-label*="Departs"]');

        // Seat Layout
        this.viewSeatsBtn = page.getByRole('button', { name: /View seats/i }).first();
        this.lowerDeckLabel = page.getByText('Lower deck', { exact: true });
        this.upperDeckLabel = page.getByText('Upper deck', { exact: true });

        // Available Seats
        this.availableSeats = page.locator('[aria-label*="Seat number"][aria-label*="availability available"]');
        this.unselectedAvailableSeats = page.locator(
            '[aria-label*="Seat number"][aria-label*="availability available"][aria-label*="currently unselected"]'
        );
        this.selectedSeats = page.locator(
            '[aria-label*="Seat number"][aria-label*="availability available"][aria-label*="currently selected"]'
        );

        // Continue Button
        this.selectBoardingDroppingBtn = page.getByRole('button', { name: 'Select boarding & dropping points', exact: true });

        // Selected Seats Summary
        this.selectedSeatsSummary = page.locator('[aria-label*="seats."][aria-label*="current price"]').first();
    }

    seatByCode(seatCode) {
        return this.page.locator(`xpath=//*[contains(@aria-label,"Seat number ${seatCode},") and contains(@aria-label,"availability available")]`).first();
    }
}

module.exports = { SeatBookingObjects };
