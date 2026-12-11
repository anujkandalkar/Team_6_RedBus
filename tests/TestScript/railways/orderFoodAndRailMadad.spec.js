const { test } = require('@playwright/test');
const { OrderFoodAndRailMadadActions } = require('../../PageAction/railways/OrderFoodAndRailMadadActions');
const testData = require('../../../test-data/railways/orderFoodAndRailMadadData.json');

test.describe('TS_REDRAIL_003: Guest User Verification of Order Food and Rail Madad Utilities on redRail', () => {
  test('TC_01_OrderFood_Redirection_And_Hero_UI', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    await actions.navigateToRailways();
    const targetPage = await actions.openOrderFoodFromRedRail();
    await actions.verifyOrderFoodHeroUI(targetPage);
  });

  test('TC_02_OrderFood_SearchModal_And_TrendingChip_Selection', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    const targetPage = await actions.navigateToECateringHome();
    await actions.searchTrendingFoodAndVerifyResults(targetPage, testData.orderFood.trendingFoodItem);
  });

  test('TC_03_OrderFood_BelowTheFold_Sections_Verification', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    const targetPage = await actions.navigateToECateringHome();
    await actions.verifyOrderFoodBelowTheFoldSections(targetPage);
  });

  test('TC_04_RailMadad_Redirection_And_Header_Verification', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    await actions.navigateToRailways();
    const targetPage = await actions.openRailMadadFromRedRail();
    await actions.verifyRailMadadHeaderAndTrainTab(targetPage);
  });

  test('TC_05_RailMadad_StationTab_Dynamic_Form_Switch', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.railMadad.homeUrl);
    await actions.switchToStationTabAndVerifyForm(targetPage);
  });

  test('TC_06_RailMadad_TrackYourConcern_Reference_Validation', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.railMadad.homeUrl);
    await actions.submitTrackYourConcernReference(targetPage, testData.railMadad.sampleReferenceId);
  });

  test('TC_07_RailMadad_Localization_Toggle_And_Suggestions_Tab', async ({ page }) => {
    const actions = new OrderFoodAndRailMadadActions(page);
    const targetPage = await actions.navigateToRailMadadHome(testData.railMadad.homeUrl);
    await actions.toggleLanguageAndVerifySuggestionsReset(
      targetPage,
      testData.railMadad.sampleSuggestionText
    );
  });
});
