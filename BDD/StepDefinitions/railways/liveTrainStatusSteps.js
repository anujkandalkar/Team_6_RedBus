const { When, Then } = require('@cucumber/cucumber');
const { LiveTrainStatusActions } = require('../../../tests/PageAction/railways/LiveTrainStatusActions');

When('the user opens the Live train status tab', async function () {
  this.liveStatusActions = new LiveTrainStatusActions(this.page);
  await this.liveStatusActions.openLiveTrainStatusTab();
});

When('the user enters train number {string} into the live status search input', async function (trainNo) {
  await this.liveStatusActions.enterAndVerifyTrainNumber(trainNo);
});

Then('the live status search input should hold the value {string}', async function (trainNo) {
  await this.liveStatusActions.enterAndVerifyTrainNumber(trainNo);
});

Then('the train result {string} should not be displayed', async function (unexpectedResultText) {
  await this.liveStatusActions.verifyTrainResultNotDisplayed(unexpectedResultText);
});

Then('the Live Train Running Status informational text and FAQ heading should be visible', async function () {
  this.liveStatusActions = new LiveTrainStatusActions(this.page);
  await this.liveStatusActions.verifyStaticInfoAndFaqVisible();
});

When('the user enters the parameterized train number into the live status search input', async function () {
  this.paramTrainNo = process.env.TRAIN_NO || '11008';
  await this.liveStatusActions.enterAndVerifyTrainNumber(this.paramTrainNo);
});

Then('the live status search input should reflect the parameterized train number', async function () {
  await this.liveStatusActions.enterAndVerifyTrainNumber(this.paramTrainNo);
});
