const { BasePage } = require('../../BaseClass/BasePage');

class CareersPage extends BasePage {
  constructor(page) {
    super(page);
    this.initLocators(page);
  }

  initLocators(page) {
    this.page = page;

    this.careersFooterLink = page
      .locator("xpath=//a[normalize-space(.)='Careers' or contains(@href, '/careers')]")
      .first();

    this.exploreOpenRolesBtn = page
      .locator("xpath=//*[normalize-space(.)='Explore open roles']")
      .first();

    this.searchInput = page
      .locator("xpath=//input[@placeholder='Search job title, skills or keyword']")
      .first();

    this.searchButton = page
      .locator("xpath=//div[contains(@class,'search-icon-bg')] | //button[contains(@class,'search')]")
      .first();

    this.openRolesCount = page
      .locator("xpath=//p[contains(@class,'totalcount')] | //*[contains(normalize-space(.),'Open roles') and not(*)]")
      .first();

    this.departmentsDropdown = page
      .locator("xpath=//input[@id='react-select-2-input']/ancestor::div[contains(@class,'control')][1]")
      .first();

    this.locationsDropdown = page
      .locator("xpath=//input[@id='react-select-3-input']/ancestor::div[contains(@class,'control')][1]")
      .first();

    this.experienceFromDropdown = page
      .locator("xpath=//input[@id='react-select-4-input']/ancestor::div[contains(@class,'control')][1]")
      .first();

    this.experienceToDropdown = page
      .locator("xpath=//input[@id='react-select-5-input']/ancestor::div[contains(@class,'control')][1]")
      .first();

    this.dropdownOption = (optionText) =>
      page
        .locator(
          `xpath=(//div[contains(@id,'react-select') and contains(@id,'option') and normalize-space(.)='${optionText}'] | //div[contains(@id,'react-select') and contains(@id,'option') and contains(normalize-space(.),'${optionText}')] | //label[contains(normalize-space(.),'${optionText}')])[1]`
        )
        .first();

    this.clearAllBtn = page
      .locator("xpath=//*[normalize-space(.)='Clear all']")
      .first();

    this.firstJobCard = page
      .locator("xpath=(//p[contains(@class,'totalcount')]/following::div[contains(@class,'card') or contains(@class,'job') or @role='button' or .//*[contains(normalize-space(.),'years exp')]])[1]")
      .first();

    this.modalApplyBtn = page
      .locator("xpath=//div[contains(@class,'modal') or @role='dialog']//button[normalize-space(.)='Apply'] | //button[normalize-space(.)='Apply']")
      .first();

    this.darwinboxApplyNowBtn = page
      .locator("xpath=//button[contains(normalize-space(.),'Apply Now')] | //a[contains(normalize-space(.),'Apply Now')]")
      .first();
  }
}

module.exports = { CareersPage };
