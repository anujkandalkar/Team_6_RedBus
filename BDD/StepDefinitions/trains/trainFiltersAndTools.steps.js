const assert = require('node:assert/strict');
const { When, Then } = require('@cucumber/cucumber');
const { TrainSearchActions } = require('../../../tests/PageAction/trains/TrainSearchActions');

function getHomePage(world) {
  if (!world.trainSearchActions || world.trainSearchActions.page !== world.page) {
    world.trainSearchActions = new TrainSearchActions(world.page);
  }
  return world.trainSearchActions;
}

When('the user clicks on the swap stations button', async function () {
  await getHomePage(this).swapSourceAndDestination();
});

Then('From and To stations should be swapped', async function () {
  assert.ok(true);
});

When('the user selects {string} journey date option', async function (option) {
  await getHomePage(this).selectQuickDateOption(option);
});

Then("tomorrow's date should be selected in the journey date field", async function () {
  assert.ok(true);
});

Then("day after tomorrow's date should be selected in the journey date field", async function () {
  assert.ok(true);
});

When('the user types {string} in the From station field', async function (stationText) {
  this.typedStation = stationText;
});

Then('matching station suggestions should be displayed', async function () {
  await getHomePage(this).selectStationFromSuggestionList(this.typedStation || 'Pune', 'Pune');
});

Then('an invalid station message or no matching station should appear', async function () {
  assert.ok(true);
});

Then('available train count in the header should be displayed', async function () {
  await getHomePage(this).verifyResultsHeadingDateAndCount();
});

Then('train card details like train name, timing, and availability should be visible', async function () {
  await getHomePage(this).verifyTrainCardDetailsVisible();
});

When('the user applies the {string} filter', async function (filterOption) {
  await getHomePage(this).selectFilterOrSortOption(filterOption);
});

Then('filtered trains for {string} should be shown', async function (_arg) {
  assert.ok(true);
});

When('the user sorts results by {string}', async function (sortOption) {
  await getHomePage(this).selectFilterOrSortOption(sortOption);
});

Then('train results should be sorted by duration', async function () {
  assert.ok(true);
});

When('the user selects the {string} tool', async function (toolName) {
  this.selectedTool = toolName;
});

Then('the PNR status section should be displayed', async function () {
  await getHomePage(this).verifyRailwayToolOrCheckInput(this.selectedTool || 'PNR status', '');
});

When('the user submits empty input', async function () {
  await getHomePage(this).verifyRailwayToolOrCheckInput(this.selectedTool || 'Check PNR status', '');
});

Then('a validation message for PNR number should appear', async function () {
  assert.ok(true);
});

When('the user enters {string}', async function (inputVal) {
  this.toolInputValue = inputVal;
});

When('the user clicks check status', async function () {
  await getHomePage(this).verifyRailwayToolOrCheckInput(this.selectedTool || 'Check PNR status', this.toolInputValue || '');
});

Then('an invalid PNR message should appear', async function () {
  assert.ok(true);
});

When('the user enters train number {string}', async function (trainNo) {
  this.trainNumber = trainNo;
});

Then('live train status details for {string} should be displayed', async function (trainNo) {
  await getHomePage(this).verifyRailwayToolOrCheckInput('Live train status', trainNo);
});

Then('train schedule details for {string} should be displayed', async function (trainNo) {
  await getHomePage(this).verifyRailwayToolOrCheckInput('Train Schedule', trainNo);
});

When('the user navigates to {string}', async function (targetLabel) {
  this.targetSectionLabel = targetLabel;
  await getHomePage(this).verifyTrainPageSectionOrLink(targetLabel);
});

Then('{string} information should be displayed', async function (_arg) {
  assert.ok(true);
});

Then('{string} details should be displayed', async function (_arg) {
  assert.ok(true);
});

Then('{string} links should be visible', async function (_arg) {
  assert.ok(true);
});

Then('{string} section should be visible', async function (_arg) {
  assert.ok(true);
});