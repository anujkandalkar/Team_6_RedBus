const { expect } = require('@playwright/test');
const { OrderFoodAndRailMadadPage } = require('../../PageObject/railways/OrderFoodAndRailMadadPage');

class OrderFoodAndRailMadadActions {
  constructor(page) {
    this.utilityPage = new OrderFoodAndRailMadadPage(page);
  }

  async navigateToRailways() {
    await this.utilityPage.navigate('https://www.redbus.in/railways');
  }

  async openOrderFoodFromRedRail() {
    const context = this.utilityPage.page.context();
    await this.utilityPage.waitForVisible(this.utilityPage.orderFoodLink);
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
      this.utilityPage.orderFoodLink.click(),
    ]);
    const target = newPage || this.utilityPage.page;
    await target.waitForLoadState('domcontentloaded', { timeout: 30000 });
    return target;
  }

  async verifyOrderFoodHeroUI(targetPage) {
    const ec = this.utilityPage.getECateringLocators(targetPage);
    await expect(targetPage).toHaveURL(/ecatering\.irctc\.co\.in/, { timeout: 15000 });
    await expect(ec.travelAdvisoryBanner).toBeVisible({ timeout: 15000 });
    await expect(ec.pnrInput).toBeVisible({ timeout: 15000 });
    await expect(ec.pnrSubmitBtn).toBeVisible({ timeout: 15000 });
  }

  async navigateToECateringHome() {
    await this.utilityPage.navigate('https://www.ecatering.irctc.co.in/');
    return this.utilityPage.page;
  }

  async searchTrendingFoodAndVerifyResults(targetPage, itemName) {
    const ec = this.utilityPage.getECateringLocators(targetPage);
    await expect(ec.foodSearchInput).toBeVisible({ timeout: 15000 });
    await ec.foodSearchInput.click();
    const chip = ec.trendingFoodChip(itemName);
    await expect(chip).toBeVisible({ timeout: 10000 });
    await chip.click();
    await expect(ec.restaurantResultsHeader).toBeVisible({ timeout: 15000 });
    await expect(targetPage.locator('body')).toContainText(
      new RegExp(`Restaurant Serving\\s*${itemName}`, 'i'),
      { timeout: 15000 }
    );
  }

  async verifyOrderFoodBelowTheFoldSections(targetPage) {
    const ec = this.utilityPage.getECateringLocators(targetPage);
    await targetPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const groupVisible =
      (await ec.groupBookingBtn.isVisible().catch(() => false)) ||
      (await ec.groupOrdersText.isVisible().catch(() => false));
    expect(groupVisible).toBe(true);
    await expect(ec.popularStationsHeading).toBeVisible({ timeout: 15000 });
    const vendorVisible =
      (await ec.registerNowBtn.isVisible().catch(() => false)) ||
      (await ec.registerNowText.isVisible().catch(() => false));
    expect(vendorVisible).toBe(true);
  }

  async openRailMadadFromRedRail() {
    const context = this.utilityPage.page.context();
    await this.utilityPage.waitForVisible(this.utilityPage.railMadadLink);
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
      this.utilityPage.railMadadLink.click(),
    ]);
    const target = newPage || this.utilityPage.page;
    await target.waitForLoadState('domcontentloaded', { timeout: 30000 });
    return target;
  }

  async verifyRailMadadHeaderAndTrainTab(targetPage) {
    const rm = this.utilityPage.getRailMadadLocators(targetPage);
    await expect(targetPage).toHaveURL(/railmadad\.indianrailways\.gov\.in/, { timeout: 15000 });
    await expect(rm.helplineBadge).toBeVisible({ timeout: 15000 });
    await expect(rm.trainTabHeading).toBeVisible({ timeout: 15000 });
  }

  async navigateToRailMadadHome(homeUrl) {
    await this.utilityPage.navigate(homeUrl);
    return this.utilityPage.page;
  }

  async switchToStationTabAndVerifyForm(targetPage) {
    const rm = this.utilityPage.getRailMadadLocators(targetPage);
    await expect(rm.stationTab).toBeVisible({ timeout: 15000 });
    await rm.stationTab.click();
    await expect(rm.grievanceDetailHeading).toBeVisible({ timeout: 10000 });
    await expect(rm.fileUploadControl).toBeVisible({ timeout: 10000 });
  }

  async submitTrackYourConcernReference(targetPage, referenceId) {
    const rm = this.utilityPage.getRailMadadLocators(targetPage);
    await expect(rm.trackConcernTab).toBeVisible({ timeout: 15000 });
    await rm.trackConcernTab.click();
    await expect(rm.referenceNoInput).toBeVisible({ timeout: 10000 });
    await rm.referenceNoInput.fill(referenceId);
    await expect(rm.referenceNoInput).toHaveValue(referenceId);
    await rm.submitBtn.click();
    await targetPage.waitForTimeout(1500);
    await expect(targetPage.locator('body')).toBeVisible();
  }

  async toggleLanguageAndVerifySuggestionsReset(targetPage, sampleSuggestionText) {
    const rm = this.utilityPage.getRailMadadLocators(targetPage);
    await expect(rm.languageDropdown).toBeVisible({ timeout: 15000 });
    await rm.languageDropdown.selectOption({ index: 1 });
    await expect(rm.hindiBrandingText).toBeVisible({ timeout: 15000 });
    await rm.languageDropdown.selectOption({ label: 'English' });
    await expect(rm.suggestionsTab).toBeVisible({ timeout: 10000 });
    await rm.suggestionsTab.click();
    await expect(rm.suggestionsDetailHeading).toBeVisible({ timeout: 10000 });
    await rm.suggestionsTextbox.fill(sampleSuggestionText);
    await expect(rm.suggestionsTextbox).toHaveValue(sampleSuggestionText);
    await rm.resetBtn.click();
    await expect(rm.suggestionsTextbox).toHaveValue('');
  }
}

module.exports = { OrderFoodAndRailMadadActions };
