const { expect } = require('@playwright/test');
const { RailMadadPage } = require('../../PageObject/railways/RailMadadPage');

class RailMadadActions {
  constructor(page) {
    this.railMadadPage = new RailMadadPage(page);
  }

  async navigateToRailways() {
    await this.railMadadPage.navigate('https://www.redbus.in/railways');
  }

  async openRailMadadFromRedRail() {
    const context = this.railMadadPage.page.context();
    await this.railMadadPage.waitForVisible(this.railMadadPage.railMadadLink);
    const [newPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 10000 }).catch(() => null),
      this.railMadadPage.railMadadLink.click(),
    ]);
    const target = newPage || this.railMadadPage.page;
    await target.waitForLoadState('domcontentloaded', { timeout: 30000 });
    return target;
  }

  async navigateToRailMadadHome(homeUrl) {
    await this.railMadadPage.navigate(homeUrl);
    return this.railMadadPage.page;
  }

  async verifyDefaultHeaderAndTrainTab(targetPage) {
    const rm = this.railMadadPage.getRailMadadLocators(targetPage);
    await expect(targetPage).toHaveURL(/railmadad\.indianrailways\.gov\.in/, { timeout: 15000 });
    await expect(
      rm.helplineBadge,
      'Assertion Failed: Expected helpline badge "139" to be visible on the Rail Madad header.'
    ).toBeVisible({ timeout: 15000 });
    await expect(
      rm.trainTab,
      'Assertion Failed: Expected default "TRAIN" tab to be visible on initial load.'
    ).toBeVisible({ timeout: 15000 });
    await expect(
      rm.grievanceHeading,
      'Assertion Failed: Expected default Train heading "Grievance/Assistance Detail" to be visible.'
    ).toBeVisible({ timeout: 15000 });
  }

  async switchToStationTabAndVerifyUpload(targetPage) {
    const rm = this.railMadadPage.getRailMadadLocators(targetPage);
    await expect(rm.stationTab).toBeVisible({ timeout: 15000 });
    await rm.stationTab.click();
    await expect(
      rm.grievanceHeading,
      'Assertion Failed: Expected Station heading "Grievance/Assistance Detail" to be visible.'
    ).toBeVisible({ timeout: 15000 });
    await expect(
      rm.fileUploadRuleLabel,
      'Assertion Failed: Expected file upload label "Upload File(only PDF, JPG, JPEG, PNG, MP4 up to 5 MB)." to be visible on the Station tab.'
    ).toBeVisible({ timeout: 15000 });
    await expect(
      rm.fileInput,
      'Assertion Failed: Expected file input control to be attached in the DOM on the Station tab.'
    ).toBeAttached({ timeout: 15000 });
  }

  async submitTrackConcernAndVerifyOtpModal(targetPage, referenceId) {
    const rm = this.railMadadPage.getRailMadadLocators(targetPage);
    await expect(rm.trackConcernTab).toBeVisible({ timeout: 15000 });
    await rm.trackConcernTab.click();
    await expect(rm.referenceNoInput).toBeVisible({ timeout: 15000 });
    await rm.referenceNoInput.fill(referenceId);
    await rm.submitBtn.click();

    await expect(
      rm.validateOtpHeading,
      `Assertion Failed: Expected "VALIDATE OTP" modal dialog to be visible after submitting reference number "${referenceId}".`
    ).toBeVisible({ timeout: 15000 });
    const bodyText = await targetPage.locator('body').innerText();
    expect(
      /HTTP Status 500|Internal Server Error/i.test(bodyText),
      'Assertion Failed: Expected page to respond cleanly without HTTP 500 or crash errors.'
    ).toBe(false);

    await rm.modalCloseBtn.click();
    await expect(
      rm.validateOtpHeading,
      'Assertion Failed: Expected "VALIDATE OTP" modal to close cleanly after clicking "×".'
    ).toBeHidden({ timeout: 10000 });
  }

  async toggleLanguageHindiAndEnglish(targetPage) {
    const rm = this.railMadadPage.getRailMadadLocators(targetPage);
    await expect(rm.languageDropdown).toBeVisible({ timeout: 15000 });
    await rm.languageDropdown.selectOption({ index: 1 });
    await expect(
      rm.hindiPortalTitle,
      'Assertion Failed: Expected Hindi portal title "रेलमदद" to be visible after selecting "हिन्दी".'
    ).toBeVisible({ timeout: 15000 });
    await expect(
      rm.hindiTrainTab,
      'Assertion Failed: Expected Hindi Train tab "ट्रेन" to be visible after selecting "हिन्दी".'
    ).toBeVisible({ timeout: 15000 });

    await rm.languageDropdown.selectOption({ label: 'English' });
    await expect(
      rm.trainTab,
      'Assertion Failed: Expected Train tab text to revert to "TRAIN" after switching back to "English".'
    ).toBeVisible({ timeout: 15000 });
  }

  async selectSuggestionAndReset(targetPage, optionText, defaultLabel) {
    const rm = this.railMadadPage.getRailMadadLocators(targetPage);
    await expect(rm.suggestionsTab).toBeVisible({ timeout: 15000 });
    await rm.suggestionsTab.click();
    await expect(rm.suggestionCategoryDropdown).toBeVisible({ timeout: 15000 });
    await rm.suggestionCategoryDropdown.selectOption({ label: optionText });
    await rm.resetBtn.click();

    if (await rm.modalCloseBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await rm.modalCloseBtn.click();
    }

    const selectedText = await rm.suggestionCategoryDropdown.evaluate(
      (sel) => sel.options[sel.selectedIndex]?.text.trim() || ''
    );
    expect(
      selectedText,
      `Assertion Failed: Expected Suggestion dropdown to reset to "${defaultLabel}" after clicking Reset.`
    ).toBe(defaultLabel);
  }

  async submitEmptyReferenceAndVerifyValidation(targetPage) {
    const rm = this.railMadadPage.getRailMadadLocators(targetPage);
    await expect(rm.trackConcernTab).toBeVisible({ timeout: 15000 });
    await rm.trackConcernTab.click();
    await expect(rm.referenceNoInput).toBeVisible({ timeout: 15000 });
    await rm.referenceNoInput.fill('');
    await rm.submitBtn.click();

    const validationMessage = await rm.referenceNoInput.evaluate((el) => el.validationMessage);
    expect(
      validationMessage,
      'Assertion Failed: Expected native validation message "Please fill out this field." on empty Reference No. submission.'
    ).toBe('Please fill out this field.');
    await expect(
      rm.validateOtpHeading,
      'Assertion Failed: Expected "VALIDATE OTP" modal NOT to be visible when Reference No. is empty.'
    ).toBeHidden();
  }
}

module.exports = { RailMadadActions };
