const { BasePage } = require('../../BaseClass/BasePage');

/**
 * OrderFoodPage extends BasePage and stores XPath locators for
 * the IRCTC eCatering (Order Food) scenario from redBus Railways.
 */
class OrderFoodPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // redBus Railways Entry
    this.orderFoodLink = page
      .locator("//a[contains(@href,'ecatering') or contains(.,'Order Food')] | //*[normalize-space()='Order Food']")
      .first();
  }

  /**
   * Returns XPath locators bound to the active IRCTC eCatering page/tab.
   * @param {import('@playwright/test').Page} targetPage
   */
  getECateringLocators(targetPage) {
    return {
      // Home & Search
      searchTrigger: targetPage
        .locator(
          "//input[contains(@placeholder,'Search') or contains(@placeholder,'food') or contains(@placeholder,'station') or @type='text']"
        )
        .first(),
      searchSuggestionBiryani: targetPage
        .locator("//div[@id='modal']//*[normalize-space()='Biryani'] >> visible=true")
        .first(),
      searchSuggestionPizza: targetPage
        .locator("//div[@id='modal']//*[normalize-space()='Pizza'] >> visible=true")
        .first(),

      // Restaurant Listing Page (Biryani / Pizza)
      pnrInput: targetPage.locator("//input[@placeholder='Enter PNR to order'] >> visible=true").first(),
      submitBtn: targetPage
        .locator(
          "//button[translate(normalize-space(),'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ')='SUBMIT'] >> visible=true"
        )
        .first(),
      invalidPnrToast: targetPage
        .locator("//*[contains(normalize-space(),'Invalid PNR. Please enter a valid PNR')]")
        .first(),
      firstBhopalRestaurant: targetPage
        .locator(
          "//h2[normalize-space()='Bhopal']/following-sibling::*[1]//a[1] | //*[normalize-space()='Bhopal']/following::*[contains(normalize-space(),'Swastik Pure Veg Restaurant')][1]"
        )
        .first(),

      // Important Stations & Nagpur Outlets
      importantStationsHeading: targetPage
        .locator("//*[contains(normalize-space(),'Some of the important stations we deliver at')]")
        .first(),
      nagpurStationCard: targetPage
        .locator(
          "//*[contains(normalize-space(),'Some of the important stations we deliver at')]/following::*[normalize-space()='Nagpur'][1]"
        )
        .first(),
      firstNagpurRestaurant: targetPage
        .locator(
          "(//a[contains(@href,'/station/NGP/') and contains(@href,'/menu')])[1] | (//*[contains(text(),'Min order')]/ancestor::a[1])[1] | (//*[contains(text(),'Min order')])[1]"
        )
        .first(),

      // Restaurant Menu Page
      firstAddBtn: targetPage.locator("(//button[contains(normalize-space(),'ADD')])[1]").first(),
      pnrNeededModalHeader: targetPage
        .locator("//*[contains(normalize-space(),'PNR needed to add items')]")
        .first(),

      // Group Booking / Callback Page
      groupOrdersLink: targetPage
        .locator("//a[contains(normalize-space(),'Group Orders')] | //button[contains(normalize-space(),'GROUP BOOKING')]")
        .first(),
      fullNameInput: targetPage
        .locator("//input[@name='fullName'] | //label[contains(normalize-space(),'Full Name')]/following::input[1]")
        .first(),
      mobileNoInput: targetPage
        .locator("//input[@name='mobile'] | //label[contains(normalize-space(),'Mobile No')]/following::input[1]")
        .first(),
      emailInput: targetPage.locator("//input[@name='email']").first(),
      passengersInput: targetPage.locator("//input[@name='personCount']").first(),
      callbackPnrInput: targetPage.locator("//input[@name='pnr']").first(),
      messageTextarea: targetPage
        .locator("//textarea[@name='message'] | //label[contains(normalize-space(),'Message')]/following::textarea[1]")
        .first(),
      englishBtn: targetPage.locator("//button[normalize-space()='English']").first(),
      travelAgentCheckbox: targetPage
        .locator(
          "//input[@name='isTravelAgent'] | //label[contains(normalize-space(),'I am a travel agent')]//input[@type='checkbox']"
        )
        .first(),
      validationErrorByText: (expectedError) =>
        targetPage.locator(`//*[contains(normalize-space(),'${expectedError}')]`).first(),

      // Vendor Registration Banner & Signup Page
      vendorBannerText: targetPage
        .locator("//*[contains(normalize-space(),'Are you a restaurant owner? Register as a vendor')]")
        .first(),
      registerNowBtn: targetPage
        .locator(
          "//*[contains(normalize-space(),'Are you a restaurant owner?')]/following::*[normalize-space()='REGISTER NOW'][1] | //a[contains(@href,'/admin/vendor-signup')] | //button[normalize-space()='REGISTER NOW']"
        )
        .first(),
      vendorSignupHeading: targetPage
        .locator("//*[contains(normalize-space(),'Sign Up as a Vendor')]")
        .first(),
    };
  }
}

module.exports = { OrderFoodPage };
