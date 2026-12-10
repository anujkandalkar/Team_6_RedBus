const { test } = require('@playwright/test');
const { LiveTrainStatusActions } = require('../../PageAction/railways/LiveTrainStatusActions');
const testData = require('../../../test-data/railways/trainTestData.json');

test.describe('Scenario 3: Live Train Running Status', () => {
  test('TC_01 [Positive]: Enter valid train number in Live train status search input', async ({ page }) => {
    const liveStatusActions = new LiveTrainStatusActions(page);

    await liveStatusActions.navigateToRailways();
    await liveStatusActions.openLiveTrainStatusTab();
    await liveStatusActions.enterAndVerifyTrainNumber(testData.positiveTrain.trainNo);
  });

  test('TC_02 [Negative]: Verify valid train results are not displayed for invalid train number', async ({ page }) => {
    const liveStatusActions = new LiveTrainStatusActions(page);

    await liveStatusActions.navigateToRailways();
    await liveStatusActions.openLiveTrainStatusTab();
    await liveStatusActions.enterAndVerifyTrainNumber(testData.negativeTrain.trainNo);
    await liveStatusActions.verifyTrainResultNotDisplayed(testData.negativeTrain.unexpectedResultText);
  });

  test('TC_03 [Data-Driven]: Loop through liveTrainSamples and verify train search input updates', async ({ page }) => {
    const liveStatusActions = new LiveTrainStatusActions(page);

    await liveStatusActions.navigateToRailways();
    await liveStatusActions.openLiveTrainStatusTab();

    for (const sample of testData.liveTrainSamples) {
      await liveStatusActions.enterAndVerifyTrainNumber(sample.trainNo);
    }
  });

  test('TC_04 [Static]: Verify Live Train Running Status static text and FAQ heading are visible', async ({ page }) => {
    const liveStatusActions = new LiveTrainStatusActions(page);

    await liveStatusActions.navigateToRailways();
    await liveStatusActions.verifyStaticInfoAndFaqVisible();
  });

  test('TC_05 [Parameterized]: Enter parameterized train number from environment variable', async ({ page }) => {
    const liveStatusActions = new LiveTrainStatusActions(page);
    const trainNo = process.env.TRAIN_NO || '11008';

    await liveStatusActions.navigateToRailways();
    await liveStatusActions.openLiveTrainStatusTab();
    await liveStatusActions.enterAndVerifyTrainNumber(trainNo);
  });
});
