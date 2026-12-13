const { expect } = require('@playwright/test');
const { OrderFoodPage } = require('../../PageObject/railways/OrderFoodPage');

/**
 * OrderFoodActions encapsulates end-to-end workflows and assertions for
 * Order Food (IRCTC eCatering) from redBus Railways.
 */
class OrderFoodActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.orderFoodPage = new OrderFoodPage(page);
    this.activePage = page;
  }

  /**
   * Navigates to https://www.redbus.in/railways.
   */
  async navigateToRailways() {
    await this.orderFoodPage.navigate('https://www.redbus.in/railways');
    this.activePage = this.orderFoodPage.page;
  }

  /**
   * Clicks "Order Food" on redBus Railways and switches to the IRCTC eCatering tab/page.
   * @returns {Promise<import('@playwright/test').Page>}
   */
  async openOrderFoodFromRailways() {
    const context = this.orderFoodPage.page.context();
    await this.orderFoodPage.waitForVisible(this.orderFoodPage.orderFoodLink);
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
      this.orderFoodPage.orderFoodLink.click(),
    ]);
    this.activePage = newPage || this.orderFoodPage.page;
    await this.activePage.waitForLoadState('domcontentloaded', { timeout: 30000 });
    await expect(this.activePage).toHaveURL(/ecatering\.irctc\.co\.in/, { timeout: 15000 });
    return this.activePage;
  }

  /**
   * Navigates directly to IRCTC eCatering home page.
   * @returns {Promise<import('@playwright/test').Page>}
   */
  async navigateToECateringHome() {
    await this.orderFoodPage.navigate('https://www.ecatering.irctc.co.in/');
    this.activePage = this.orderFoodPage.page;
    return this.activePage;
  }

  /**
   * Clicks the readonly search trigger, types a food query, and clicks the matching suggestion.
   * @param {string} query
   * @param {'biryani'|'pizza'} foodType
   */
  async searchAndSelectFood(query, foodType) {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.searchTrigger).toBeVisible({ timeout: 15000 });
    await ec.searchTrigger.click();
    await this.activePage.waitForTimeout(600);
    await this.activePage.keyboard.type(query, { delay: 40 });

    const suggestion =
      foodType.toLowerCase() === 'biryani' ? ec.searchSuggestionBiryani : ec.searchSuggestionPizza;
    await expect(suggestion).toBeVisible({ timeout: 15000 });
    await suggestion.click();
  }

  /**
   * Enters a dummy PNR on the food listing page and submits.
   * @param {string} pnr
   */
  async submitPnrOnListing(pnr) {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.pnrInput).toBeVisible({ timeout: 15000 });
    await ec.pnrInput.fill(pnr);
    await ec.submitBtn.click();
  }

  /**
   * Verifies the invalid PNR toast message is visible.
   */
  async verifyInvalidPnrErrorVisible() {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.invalidPnrToast).toBeVisible({ timeout: 15000 });
  }

  /**
   * Clicks the first restaurant under the Bhopal section.
   */
  async selectFirstBhopalRestaurant() {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.firstBhopalRestaurant).toBeVisible({ timeout: 15000 });
    await ec.firstBhopalRestaurant.scrollIntoViewIfNeeded();
    await ec.firstBhopalRestaurant.click();
  }

  /**
   * Clicks "ADD +" on the first food item and verifies "PNR needed to add items" modal appears.
   */
  async addFirstItemAndVerifyPnrPrompt() {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.firstAddBtn).toBeVisible({ timeout: 30000 });
    await ec.firstAddBtn.click();
    await expect(ec.pnrNeededModalHeader).toBeVisible({ timeout: 20000 });
  }

  /**
   * Opens Group Booking / Callback page, fills all form fields, clicks English,
   * checks Travel Agent, submits, and asserts the expected validation error.
   * @param {{ fullName: string, mobileNo: string, email: string, passengers: string, pnr: string, message: string, expectedError: string }} row
   */
  async submitGroupBookingAndVerifyError(row) {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.groupOrdersLink).toBeVisible({ timeout: 15000 });
    await ec.groupOrdersLink.click();
    await expect(this.activePage).toHaveURL(/\/callback/, { timeout: 15000 });

    await expect(ec.fullNameInput).toBeVisible({ timeout: 15000 });
    await ec.fullNameInput.fill(row.fullName);
    await ec.mobileNoInput.fill(row.mobileNo);
    await ec.emailInput.fill(row.email);
    await ec.passengersInput.fill(row.passengers);
    await ec.callbackPnrInput.fill(row.pnr);
    await ec.messageTextarea.fill(row.message);

    await ec.englishBtn.click();
    if (!(await ec.travelAgentCheckbox.isChecked().catch(() => false))) {
      await ec.travelAgentCheckbox.check({ force: true });
    }
    await ec.submitBtn.click();

    await expect(ec.validationErrorByText(row.expectedError)).toBeVisible({ timeout: 15000 });
  }

  /**
   * Scrolls to Important Stations, clicks Nagpur, opens the 1st restaurant,
   * and verifies the PNR prompt when clicking ADD +.
   */
  async orderViaNagpurStationAndVerifyPnrPrompt() {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    await expect(ec.importantStationsHeading).toBeVisible({ timeout: 15000 });
    await ec.importantStationsHeading.scrollIntoViewIfNeeded();
    await expect(ec.nagpurStationCard).toBeVisible({ timeout: 15000 });
    await ec.nagpurStationCard.click();
    await expect(this.activePage).toHaveURL(/\/station\/NGP\/outlets/, { timeout: 30000 });

    await expect(ec.firstNagpurRestaurant).toBeVisible({ timeout: 30000 });
    await ec.firstNagpurRestaurant.scrollIntoViewIfNeeded();
    await ec.firstNagpurRestaurant.click();
    await expect(this.activePage).toHaveURL(/\/menu/, { timeout: 25000 }).catch(() => {});
    await this.addFirstItemAndVerifyPnrPrompt();
  }

  /**
   * Scrolls to Vendor Registration banner, clicks REGISTER NOW,
   * and verifies URL & "Sign Up as a Vendor" heading.
   */
  async openVendorSignupAndVerify() {
    const ec = this.orderFoodPage.getECateringLocators(this.activePage);
    const context = this.activePage.context();
    await expect(ec.vendorBannerText).toBeVisible({ timeout: 15000 });
    await ec.vendorBannerText.scrollIntoViewIfNeeded();

    const [newTab] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
      ec.registerNowBtn.click(),
    ]);
    const target = newTab || this.activePage;
    await target.waitForLoadState('domcontentloaded', { timeout: 30000 });
    await expect(target).toHaveURL('https://www.ecatering.irctc.co.in/admin/vendor-signup', {
      timeout: 15000,
    });
    const targetEc = this.orderFoodPage.getECateringLocators(target);
    await expect(targetEc.vendorSignupHeading).toBeVisible({ timeout: 15000 });
  }
}

module.exports = { OrderFoodActions };
