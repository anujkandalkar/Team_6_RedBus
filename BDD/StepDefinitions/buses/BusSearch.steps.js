const { Given, When, Then } = require('@cucumber/cucumber');
const { BusSearchActions } = require('../../../tests/PageAction/buses/BusSearchActions');

function getBusSearch(world) {
    if (!world.busSearch) {
        world.busSearch = new BusSearchActions(world.page);
    }
    return world.busSearch;
}

Given('User is on RedBus home page', async function () {
    this.busSearch = new BusSearchActions(this.page);
    await this.busSearch.openHomePage();
});

When('User enters {string} in From field', async function (city) {
    await getBusSearch(this).enterFromCity(city);
});

When('User enters {string} in To field', async function (city) {
    await getBusSearch(this).enterToCity(city);
});

When('User types {string} in To field', async function (city) {
    await getBusSearch(this).typeToCity(city);
});

When('User clicks Swap icon', async function () {
    await getBusSearch(this).clickSwapIcon();
});

Then('From should be {string} and To should be {string}', async function (from, to) {
    await getBusSearch(this).verifySwappedCities(from, to);
});

When('User opens the Date picker', async function () {
    await getBusSearch(this).openDatePicker();
});

Then('Past journey date should not be selectable', async function () {
    await getBusSearch(this).verifyPastDateNotSelectable();
});

When('User selects journey date {string}', async function (day) {
    await getBusSearch(this).selectJourneyDate(day);
});

When('User clicks Search buses', async function () {
    await getBusSearch(this).clickSearchBuses();
});

Then('Results should show route from {string} to {string}', async function (from, to) {
    await getBusSearch(this).verifySearchResults(from, to);
});

Then('Application should not offer {string} as the destination when it is also the source', async function (city) {
    await getBusSearch(this).verifySameCityDestinationPrevented(city);
});
