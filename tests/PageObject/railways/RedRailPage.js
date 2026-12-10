const { BasePage } = require('../../BaseClass/BasePage');

/**
 * RedRailPage extends BasePage and stores locators for
 * Scenario 3: Live Train Running Status on redBus Railways.
 */
class RedRailPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Main page static & navigation locators
    this.liveTrainStatusTab = page
      .locator("//*[normalize-space()='Live train status'] >> visible=true")
      .first();
    this.staticInfoText = page
      .locator("//*[contains(normalize-space(), 'Live Train Running Status')] >> visible=true")
      .first();
    this.faqHeading = page
      .locator(
        "//*[contains(normalize-space(), 'How can I check the live train status on redRail?')] >> visible=true"
      )
      .first();

    // Live Train Running Status page locators (#trainSearchInput on live site, placeholder fallback)
    this.trainSearchInput = page
      .locator('input#trainSearchInput, input[placeholder*="train" i]')
      .first();
    this.trainResultText = (text) =>
      page.locator(`//*[contains(normalize-space(), '${text}')] >> visible=true`).first();
  }
}

module.exports = { RedRailPage };
