const { BasePage } = require('../../BaseClass/BasePage');

class OrderFoodAndRailMadadPage extends BasePage {
  constructor(page) {
    super(page);

    this.orderFoodLink = page.getByText('Order Food').first();
    this.railMadadLink = page.getByText('Rail Madad').first();
  }

  getECateringLocators(targetPage) {
    return {
      travelAdvisoryBanner: targetPage.getByText(/Travel Advisory/i).first(),
      pnrInput: targetPage.locator('xpath=//input[@placeholder="Enter PNR to order"]').first(),
      pnrSubmitBtn: targetPage.getByRole('button', { name: 'SUBMIT' }).first(),
      foodSearchInput: targetPage
        .locator('xpath=//input[contains(@placeholder,"Search food")]')
        .first(),
      trendingFoodChip: (itemName) =>
        targetPage.locator('#modal').getByText(itemName, { exact: true }).first(),
      restaurantResultsHeader: targetPage.getByText(/Restaurant Serving/i).first(),
      groupBookingBtn: targetPage.getByRole('button', { name: /GROUP BOOKING/i }).first(),
      groupOrdersText: targetPage.getByText(/Group Orders/i).first(),
      popularStationsHeading: targetPage
        .locator('xpath=//*[contains(text(),"important stations we deliver at")]')
        .first(),
      registerNowBtn: targetPage.getByRole('button', { name: /REGISTER NOW/i }).first(),
      registerNowText: targetPage.getByText('REGISTER NOW').first(),
    };
  }

  getRailMadadLocators(targetPage) {
    return {
      helplineBadge: targetPage.getByText(/139/).first(),
      trainTabHeading: targetPage
        .locator('xpath=//*[contains(text(),"Grievance/Assistance Detail")]')
        .first(),
      stationTab: targetPage.getByText(/^STATION$/i).first(),
      grievanceDetailHeading: targetPage.getByText('Grievance Detail').first(),
      fileUploadControl: targetPage
        .locator('xpath=//input[@type="file"] | //button[contains(text(),"Browse")]')
        .first(),
      trackConcernTab: targetPage.getByText(/TRACK YOUR CONCERN/i).first(),
      referenceNoInput: targetPage
        .locator(
          'xpath=//label[contains(normalize-space(),"Reference No")]/following::input[1] >> visible=true'
        )
        .first(),
      submitBtn: targetPage.getByRole('button', { name: 'Submit' }).first(),
      languageDropdown: targetPage
        .locator('xpath=//select[contains(@class,"lang") or option[contains(text(),"English")]]')
        .first(),
      hindiBrandingText: targetPage.getByText(/रेलमदद/).first(),
      suggestionsTab: targetPage.getByText(/^SUGGESTIONS$/i).first(),
      suggestionsDetailHeading: targetPage.getByText('Suggestions Detail').first(),
      suggestionsTextbox: targetPage.getByRole('textbox').first(),
      resetBtn: targetPage.getByRole('button', { name: 'Reset' }).first(),
    };
  }
}

module.exports = { OrderFoodAndRailMadadPage };
