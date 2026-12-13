const { Given, When, Then } = require('@cucumber/cucumber');
const { RailMadadActions } = require('../../../tests/PageAction/railways/RailMadadActions');
const testData = require('../../../test-data/railways/railMadadData.json');

When('the user opens Rail Madad from redRail', async function () {
  this.railMadadActions = new RailMadadActions(this.page);
  this.targetPage = await this.railMadadActions.openRailMadadFromRedRail();
});

Then(
  'the Rail Madad helpline badge {string}, default {string} tab, and {string} heading should be visible',
  async function (_badge, _tab, _heading) {
    await this.railMadadActions.verifyDefaultHeaderAndTrainTab(this.targetPage);
  }
);

Given('the user opens the Rail Madad home page', async function () {
  this.railMadadActions = new RailMadadActions(this.page);
  this.targetPage = await this.railMadadActions.navigateToRailMadadHome(testData.homeUrl);
});

When('the user switches to the {string} tab', async function (_tab) {
  await this.railMadadActions.switchToStationTabAndVerifyUpload(this.targetPage);
});

Then(
  'the Station {string} heading, file upload rule label, and file input element should be ready',
  async function (_heading) {
    // Verified inside switchToStationTabAndVerifyUpload
  }
);

When(
  'the user opens {string} and submits reference number {string}',
  async function (_tab, referenceId) {
    await this.railMadadActions.submitTrackConcernAndVerifyOtpModal(this.targetPage, referenceId);
  }
);

Then('the {string} modal should open cleanly and close via the close button', async function (_modalTitle) {
  // Verified inside submitTrackConcernAndVerifyOtpModal
});

When(
  'the user switches the portal language to Hindi and verifies {string} and {string}',
  async function (_title, _tab) {
    await this.railMadadActions.toggleLanguageHindiAndEnglish(this.targetPage);
  }
);

Then('switching the language back to {string} should restore the {string} tab', async function (_lang, _tab) {
  // Verified inside toggleLanguageHindiAndEnglish
});

When(
  'the user opens {string}, selects {string}, and clicks Reset',
  async function (_tab, optionText) {
    await this.railMadadActions.selectSuggestionAndReset(
      this.targetPage,
      optionText,
      testData.defaultSelectLabel
    );
  }
);

Then('the Suggestion dropdown should reset back to {string}', async function (_defaultLabel) {
  // Verified inside selectSuggestionAndReset
});

When('the user opens {string} and submits an empty reference number', async function (_tab) {
  await this.railMadadActions.submitEmptyReferenceAndVerifyValidation(this.targetPage);
});

Then(
  'the native HTML5 validation message should appear and the {string} modal should remain hidden',
  async function (_modalTitle) {
    // Verified inside submitEmptyReferenceAndVerifyValidation
  }
);
