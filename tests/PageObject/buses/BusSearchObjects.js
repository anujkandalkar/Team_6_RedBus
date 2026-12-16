
class BusSearchObjects {
    constructor(page) {
        this.page = page;

        this.fromBoxContainer = page.locator('div').filter({ hasText: /^From$/ }).first();
        this.toBoxContainer = page.locator('div').filter({ hasText: /^To$/ }).first();

        this.fromInput = page.locator('#srcinput');
        this.toInput = page.locator('#destinput');
        this.citySuggestions = page.locator('[role="dialog"][aria-label="Search suggestions"]');

        this.clearInputBtn = page.locator('[aria-label="Clear input"]').first();
        this.swapCitiesIcon = page.getByRole('button', { name: 'Swap source and destination' });

        this.dateFieldTrigger = page.locator('[role="dialog"][aria-label="Select date of journey"][aria-haspopup="dialog"]');
        this.calendarModal = page.locator('[role="dialog"][aria-modal="true"]');

        this.searchBusesButton = page.getByRole('button', { name: 'Search buses', exact: true });
        this.totalBusesLabel = page.getByText(/^\d+\s+buses\s+found$/i).last();
    }

    cityDropdownOption(cityName) {
        return this.page.locator(`[role="button"][aria-label^="${cityName} (All Locations)"], ` + `[role="button"][aria-label="${cityName}, , "]`).first();
    }

    calendarDateCell(day) {
        return this.calendarModal.locator(`[aria-label*="${day}, 202"]`).first();
    }

    pastUnavailableDateCell() {
        return this.calendarModal.locator('[aria-label*="unavailable"][aria-disabled="true"]').first();
    }

    routeHeader(fromCity, toCity) {
        return this.page.getByRole('heading', {
            name: `${fromCity} to ${toCity} Bus`,
            exact: true
        });
    }
}

module.exports = { BusSearchObjects };
