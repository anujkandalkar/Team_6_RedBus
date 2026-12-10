const { expect } = require('@playwright/test');
const { RedRailPage } = require('../../PageObject/railways/RedRailPage');

/**
 * LiveTrainStatusActions encapsulates workflows and assertions for
 * Scenario 3: Live Train Running Status on redRail.
 */
class LiveTrainStatusActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.redRailPage = new RedRailPage(page);
  }

  /**
   * Navigates to https://www.redbus.in/railways.
   */
  async navigateToRailways() {
    await this.redRailPage.navigate('https://www.redbus.in/railways');
  }

  /**
   * Clicks the "Live train status" tab and waits for the train search input to become visible.
   */
  async openLiveTrainStatusTab() {
    await this.redRailPage.clickLocator(this.redRailPage.liveTrainStatusTab);
    await this.redRailPage.assertUrlMatches(/train-running-status/);
    await this.redRailPage.waitForVisible(this.redRailPage.trainSearchInput);
  }

  /**
   * Enters a train number into the Live Train Status search input and asserts the value is held.
   * @param {string} trainNo
   */
  async enterAndVerifyTrainNumber(trainNo) {
    await this.redRailPage.fillLocator(this.redRailPage.trainSearchInput, trainNo);
    await expect(this.redRailPage.trainSearchInput).toHaveValue(trainNo);
  }

  /**
   * Verifies that valid train results (e.g., "Deccan Queen") are NOT displayed for an invalid train number.
   * @param {string} unexpectedResultText
   */
  async verifyTrainResultNotDisplayed(unexpectedResultText) {
    await this.redRailPage.page.waitForTimeout(1500);
    await expect(this.redRailPage.trainResultText(unexpectedResultText)).toBeHidden();
  }

  /**
   * Verifies that static informational text and FAQ heading are visible on the redRail main page.
   */
  async verifyStaticInfoAndFaqVisible() {
    await this.redRailPage.waitForVisible(this.redRailPage.staticInfoText);
    await this.redRailPage.staticInfoText.scrollIntoViewIfNeeded();
    await expect(this.redRailPage.staticInfoText).toBeVisible();

    await this.redRailPage.waitForVisible(this.redRailPage.faqHeading);
    await this.redRailPage.faqHeading.scrollIntoViewIfNeeded();
    await expect(this.redRailPage.faqHeading).toBeVisible();
  }
}

module.exports = { LiveTrainStatusActions };
