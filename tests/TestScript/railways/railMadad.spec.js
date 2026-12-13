const { test } = require('@playwright/test');
const { RailMadadActions } = require('../../PageAction/railways/RailMadadActions');
const testData = require('../../../test-data/railways/railMadadData.json');

test.describe('Rail Madad Guest Utilities on redRail', () => {
  test('TC_01 [Positive]: Default Rail Madad Home Page & Train Tab Verification', async ({ page }) => {
    const actions = new RailMadadActions(page);
    await actions.navigateToRailways();
    const targetPage = await actions.openRailMadadFromRedRail();
    await actions.verifyDefaultHeaderAndTrainTab(targetPage);
  });

  test('TC_02 [Positive]: Switch to Station Tab & Verify Dynamic File Upload Control', async ({ page }) => {
    const actions = new RailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.homeUrl);
    await actions.switchToStationTabAndVerifyUpload(targetPage);
  });

  test('TC_03 [Positive]: Submit Reference Number on Track Your Concern & Verify OTP Modal', async ({ page }) => {
    const actions = new RailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.homeUrl);
    await actions.submitTrackConcernAndVerifyOtpModal(targetPage, testData.sampleReferenceId);
  });

  test('TC_04 [Positive]: Toggle Portal Language Between Hindi and English', async ({ page }) => {
    const actions = new RailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.homeUrl);
    await actions.toggleLanguageHindiAndEnglish(targetPage);
  });

  test('TC_05 [Positive]: Select Suggestion Category & Reset the Suggestions Form', async ({ page }) => {
    const actions = new RailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.homeUrl);
    await actions.selectSuggestionAndReset(
      targetPage,
      testData.suggestionOption,
      testData.defaultSelectLabel
    );
  });

  test('TC_06 [Negative]: Submit Empty Reference Number on Track Your Concern', async ({ page }) => {
    const actions = new RailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.homeUrl);
    await actions.submitEmptyReferenceAndVerifyValidation(targetPage);
  });
});
