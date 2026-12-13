const { BasePage } = require('../../BaseClass/BasePage');

class RailMadadPage extends BasePage {
  constructor(page) {
    super(page);

    this.railMadadLink = page
      .locator("xpath=//a[contains(@href,'railmadad') or contains(normalize-space(.),'Rail Madad')] | //*[normalize-space()='Rail Madad']")
      .first();
  }

  getRailMadadLocators(targetPage) {
    return {
      helplineBadge: targetPage.locator("xpath=//a[contains(normalize-space(.), '139')]").first(),
      trainTab: targetPage
        .locator(
          "xpath=//a[@href='#traincomp' and contains(translate(normalize-space(.),'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'TRAIN')] >> visible=true"
        )
        .first(),
      grievanceHeading: targetPage
        .locator("xpath=//*[normalize-space(.)='Grievance/Assistance Detail'] >> visible=true")
        .first(),
      stationTab: targetPage
        .locator(
          "xpath=//a[@href='#stationcomp' and contains(translate(normalize-space(.),'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'STATION')] >> visible=true"
        )
        .first(),
      fileUploadRuleLabel: targetPage
        .locator(
          "xpath=//*[contains(normalize-space(.), 'Upload File(only PDF, JPG, JPEG, PNG, MP4 up to 5 MB).')] >> visible=true"
        )
        .first(),
      fileInput: targetPage.locator("xpath=(//input[@type='file'])[1]").first(),
      trackConcernTab: targetPage
        .locator(
          "xpath=//a[@href='#track' and contains(translate(normalize-space(.),'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'TRACK YOUR CONCERN')] >> visible=true"
        )
        .first(),
      referenceNoInput: targetPage
        .locator(
          "xpath=//input[@id='com_ref_no' or @placeholder='Please Enter Reference No.' or @aria-label='Please Enter Reference No.']"
        )
        .first(),
      submitBtn: targetPage
        .locator("xpath=//button[@type='submit' and normalize-space(.)='Submit'] >> visible=true")
        .first(),
      validateOtpHeading: targetPage
        .locator(
          "xpath=//*[translate(normalize-space(.),'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ')='VALIDATE OTP'] >> visible=true"
        )
        .first(),
      modalCloseBtn: targetPage
        .locator("xpath=//button[normalize-space(.)='×'] >> visible=true")
        .first(),
      languageDropdown: targetPage
        .locator("xpath=//select[@aria-label='Select Language' or contains(., 'English')]")
        .first(),
      hindiPortalTitle: targetPage
        .locator("xpath=//a[contains(normalize-space(.), 'रेलमदद')]")
        .first(),
      hindiTrainTab: targetPage
        .locator("xpath=//a[@href='#traincomp' and contains(normalize-space(.), 'ट्रेन')]")
        .first(),
      suggestionsTab: targetPage
        .locator(
          "xpath=//a[@href='#suggestions' and contains(translate(normalize-space(.),'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'SUGGESTIONS')] >> visible=true"
        )
        .first(),
      suggestionCategoryDropdown: targetPage
        .locator("xpath=//select[.//option[normalize-space(.)='New Train']]")
        .first(),
      resetBtn: targetPage
        .locator("xpath=//button[normalize-space(.)='Reset'] >> visible=true")
        .first(),
    };
  }
}

module.exports = { RailMadadPage };
