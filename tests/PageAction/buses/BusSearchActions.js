
const { expect } = require('@playwright/test');
const { BusSearchObjects } = require('../../PageObject/buses/BusSearchObjects');

class BusSearchActions {

    constructor(page) {
        this.page = page;
        this.obj = new BusSearchObjects(page);
    }

    async openHomePage() {
        await this.page.goto('https://www.redbus.in', {
            waitUntil: 'domcontentloaded'
        });

        await expect(this.obj.searchBusesButton).toBeVisible();

        console.log('RedBus Home Page Opened Successfully');
    }

    async enterFromCity(city) {
        await this.obj.fromBoxContainer.click();
        await this.obj.fromInput.fill(city);

        const suggestion = this.obj.cityDropdownOption(city);

        await suggestion.waitFor({ state: 'visible' });
        await suggestion.click();

        console.log(`From City Selected: ${city}`);
    }

    async enterToCity(city) {
        await this.obj.toBoxContainer.click();
        await this.obj.toInput.fill(city);

        const suggestion = this.obj.cityDropdownOption(city);

        await suggestion.waitFor({ state: 'visible' });
        await suggestion.click();

        console.log(`To City Selected: ${city}`);
    }

    async typeToCity(city) {
        await this.obj.toBoxContainer.click();
        await this.obj.toInput.fill(city);
        await expect(this.obj.citySuggestions).toBeVisible();

        console.log(`Typed To City: ${city}`);
    }

    async clickSwapIcon() {
        await this.obj.swapCitiesIcon.click();

        console.log('Swap Icon Clicked');
    }

    async verifySwappedCities(expectedFrom, expectedTo) {
        await expect(this.obj.fromInput).toHaveValue(expectedFrom);
        await expect(this.obj.toInput).toHaveValue(expectedTo);

        console.log(`Cities Swapped: ${expectedFrom} to ${expectedTo}`);
    }

    async openDatePicker() {
        if (!(await this.obj.calendarModal.isVisible())) {
            await this.obj.dateFieldTrigger.click();
        }

        await expect(this.obj.calendarModal).toBeVisible();

        console.log('Date Picker Opened');
    }

    async verifyPastDateNotSelectable() {
        await this.openDatePicker();

        const pastCell = this.obj.pastUnavailableDateCell();

        await expect(pastCell).toBeVisible();
        await expect(pastCell).toBeDisabled();

        console.log('Past Date Is Not Selectable');
    }

    async selectJourneyDate(day) {
        await this.openDatePicker();
        await this.obj.calendarDateCell(day).click();

        console.log(`Journey Date Selected: ${day}`);
    }

    async clickSearchBuses() {
        await this.obj.searchBusesButton.click();

        console.log('Search Buses Button Clicked');
    }

    async verifySearchResults(from, to) {
        await expect(this.page).toHaveURL(
            new RegExp(`fromCityName=${from}.*toCityName=${to}`, 'i'),
            { timeout: 15000 }
        );

        await expect(this.obj.routeHeader(from, to)).toBeVisible();
        await expect(this.obj.totalBusesLabel).toBeVisible();

        console.log(`Search Results Verified: ${from} to ${to}`);
    }

    async verifySameCityDestinationPrevented(city) {
        await expect(this.obj.fromInput).toHaveValue(city);
        await expect(this.obj.toInput).toHaveValue(city);
        await expect(this.obj.cityDropdownOption(city)).toHaveCount(0);

        console.log(`Same City Search Prevented: ${city}`);
    }
}

module.exports = { BusSearchActions };
