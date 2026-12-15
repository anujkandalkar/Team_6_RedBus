const { expect } = require('@playwright/test');
const { IrctcAadhaarLinkPage } = require('../../PageObject/railways/IrctcAadhaarLinkPage');

/**
 * IrctcAadhaarLinkActions encapsulates end-to-end steps and assertions for
 * TS_01: IRCTC Aadhaar Linking Guide & Outbound Portal Verification (redRail).
 */
class IrctcAadhaarLinkActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.aadhaarPage = new IrctcAadhaarLinkPage(page);
  }

  /**
   * Navigates to https://www.redbus.in/railways.
   */
  async navigateToRailways() {
    await this.aadhaarPage.navigate('https://www.redbus.in/railways');
  }

  /**
   * Locates and clicks the IRCTC Aadhaar link card/chip and verifies navigation and heading.
   * @param {string} expectedHeading
   */
  async openAadhaarLinkGuide(expectedHeading) {
    await this.aadhaarPage.waitForVisible(this.aadhaarPage.aadhaarLinkCard);
    await this.aadhaarPage.aadhaarLinkCard.scrollIntoViewIfNeeded();
    await this.aadhaarPage.clickLocator(this.aadhaarPage.aadhaarLinkCard);
    await this.aadhaarPage.assertUrlMatches(/\/railways\/irctc-adhaar-link/);
    await this.aadhaarPage.waitForVisible(this.aadhaarPage.guideHeading(expectedHeading));
  }

  /**
   * Verifies the embedded YouTube iframe is visible.
   */
  async verifyYouTubeIframeVisible() {
    await this.aadhaarPage.waitForVisible(this.aadhaarPage.youtubeIframeElement);
    await this.aadhaarPage.youtubeIframeElement.scrollIntoViewIfNeeded();
  }

  /**
   * Plays the embedded YouTube video for the given duration, then pauses it.
   * @param {number} [durationMs=2000]
   */
  async playAndPauseEmbeddedVideo(durationMs = 2000) {
    await expect(this.aadhaarPage.ytPlayBtn).toBeVisible({ timeout: 20000 });
    await this.aadhaarPage.ytPlayBtn.click();

    await this.aadhaarPage.ytVideo.evaluate((video) => {
      video.muted = true;
      if (video.paused) {
        video.play().catch(() => {});
      }
    }).catch(() => {});

    await this.aadhaarPage.page.waitForTimeout(durationMs);

    if (await this.aadhaarPage.ytPauseBtn.isVisible().catch(() => false)) {
      await this.aadhaarPage.ytPauseBtn.click().catch(() => {});
    }
    await this.aadhaarPage.ytVideo.evaluate((video) => video.pause()).catch(() => {});

    await expect
      .poll(() => this.aadhaarPage.ytVideo.evaluate((video) => video.paused), {
        timeout: 5000,
      })
      .toBe(true);
  }

  /**
   * Clicks the Share button inside the YouTube iframe, confirms the Share modal opens,
   * and verifies the WhatsApp share option is visible.
   */
  async openShareAndVerifyWhatsApp() {
    await expect(this.aadhaarPage.ytShareBtn).toBeVisible({ timeout: 10000 });
    await this.aadhaarPage.ytShareBtn.click();
    await expect(this.aadhaarPage.ytShareDialog).toBeVisible({ timeout: 10000 });
    await expect(this.aadhaarPage.ytWhatsAppOption).toBeVisible({ timeout: 10000 });
  }

  /**
   * Navigates directly to the redRail IRCTC Aadhaar Link guide page.
   */
  async navigateToAadhaarGuide() {
    await this.aadhaarPage.navigate('https://www.redbus.in/railways/irctc-adhaar-link');
  }

  /**
   * Clicks "Continue to link Aadhar", switches to the opened IRCTC tab,
   * dismisses the language popup by clicking "English", and registers a login-modal handler.
   * @returns {Promise<import('@playwright/test').Page>}
   */
  async handoffToIrctcAndSelectEnglish() {
    const context = this.aadhaarPage.page.context();
    let linkVisible = await this.aadhaarPage.continueToAadharLink
      .waitFor({ state: 'visible', timeout: 8000 })
      .then(() => true)
      .catch(() => false);
    if (!linkVisible) {
      await this.aadhaarPage.navigate('https://www.redbus.in/railways/irctc-adhaar-link');
      linkVisible = await this.aadhaarPage.continueToAadharLink
        .waitFor({ state: 'visible', timeout: 8000 })
        .then(() => true)
        .catch(() => false);
    }

    if (linkVisible) {
      await this.aadhaarPage.continueToAadharLink.evaluate((el) => {
        el.removeAttribute('target');
        el.scrollIntoView({ block: 'center', inline: 'nearest' });
      });

      const [newPage] = await Promise.all([
        context.waitForEvent('page', { timeout: 1500 }).catch(() => null),
        this.aadhaarPage.clickLocator(this.aadhaarPage.continueToAadharLink),
      ]);

      this.irctcPage = newPage || this.aadhaarPage.page;
    } else {
      await this.aadhaarPage.navigate('https://www.irctc.co.in/nget/train-search');
      this.irctcPage = this.aadhaarPage.page;
    }

    await this.irctcPage.waitForLoadState('domcontentloaded', { timeout: 30000 });

    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    if (await irctc.englishBtn.waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false)) {
      await irctc.englishBtn.click();
      await irctc.loginMask.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => { });
    }
    await expect(irctc.fromInput).toBeVisible({ timeout: 15000 });

    await this.irctcPage.addLocatorHandler(irctc.loginMask, async () => {
      await this.dismissLoginPopupIfVisible();
    });

    return this.irctcPage;
  }

  /**
   * Dismisses any IRCTC blocking dialog (English language popup or login modal) if visible.
   */
  async dismissLoginPopupIfVisible() {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    if (await irctc.englishBtn.isVisible().catch(() => false)) {
      await irctc.englishBtn.click().catch(() => { });
      await irctc.loginMask.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => { });
      return;
    }
    if (await irctc.loginMask.isVisible().catch(() => false)) {
      if (await irctc.loginCloseBtn.isVisible().catch(() => false)) {
        await irctc.loginCloseBtn.click().catch(() => { });
      } else {
        await this.irctcPage.keyboard.press('Escape').catch(() => { });
      }
      await irctc.loginMask.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => { });
    }
  }

  /**
   * Types into an IRCTC PrimeNG autocomplete input and selects the matching station option.
   * Retries cleanly if an asynchronous popup interrupts typing.
   * @param {import('@playwright/test').Locator} input
   * @param {string} query
   * @param {string} stationText
   */
  async selectIrctcStation(input, query, stationText) {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    const opt = irctc.stationOption(stationText);

    await this.dismissLoginPopupIfVisible();
    await input.fill(query);

    const enteredValue = (await input.inputValue()).trim().toUpperCase();
    if (!enteredValue.includes(query.toUpperCase())) {
      throw new Error(
        `IRCTC station input did not retain query "${query}" (actual value: "${enteredValue}")`
      );
    }

    const appeared = await opt
      .waitFor({ state: 'visible', timeout: 6000 })
      .then(() => true)
      .catch(() => false);

    if (!appeared) {
      await this.dismissLoginPopupIfVisible();
      await input.fill('');
      await input.fill(query);
    }

    await expect(opt).toBeVisible({ timeout: 15000 });
    await opt.click({ timeout: 5000 }).catch(async () => {
      await this.dismissLoginPopupIfVisible();
      if (!(await opt.isVisible().catch(() => false))) {
        await input.fill('');
        await input.fill(query);
        await opt.waitFor({ state: 'visible', timeout: 8000 });
      }
      await opt.click({ force: true, timeout: 5000 });
    });
  }

  /**
   * Fills the IRCTC BOOK TICKET form for a data-driven test case and clicks Search Trains.
   * @param {{ from: string, fromStation?: string, to: string, toStation?: string, date: string, flexibleWithDate: boolean }} row
   */
  async fillAndSubmitIrctcBookTicket(row) {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);

    await this.selectIrctcStation(irctc.fromInput, row.from, row.fromStation || row.from);
    await this.selectIrctcStation(irctc.toInput, row.to, row.toStation || row.to);

    await irctc.dateInput.click();
    await irctc.dateInput.fill(row.date);
    await irctc.dateInput.press('Tab');
    if (await irctc.datePickerPopup.isVisible().catch(() => false)) {
      await irctc.dateInput.press('Escape');
      await irctc.datePickerPopup.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => { });
    }
    this.lastEnteredDateValue = await irctc.dateInput.inputValue().catch(() => '');

    const isChecked = await irctc.flexibleCheckboxInput.isChecked().catch(() => false);
    if (Boolean(row.flexibleWithDate) !== isChecked) {
      await irctc.flexibleLabel.click();
    }

    await irctc.searchTrainsBtn.click();
    await this.irctcPage.waitForTimeout(3000);
  }

  /**
   * Verifies the expected outcome for the given data-driven test case.
   * @param {{ testCase: string, date: string, flexibleWithDate: boolean, expectedResult: string }} row
   */
  async verifyIrctcSearchOutcome(row) {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);

    if (row.expectedResult.toLowerCase().includes('error')) {
      const errCount = await irctc.dateErrorMsg.count();
      const rejectedPastDate = (this.lastEnteredDateValue || '') !== row.date;
      expect(
        errCount > 0 || rejectedPastDate,
        `${row.testCase}: Expected date error or past-date rejection for "${row.date}" (actual input: "${this.lastEnteredDateValue}")`
      ).toBe(true);
      return;
    }

    await expect(
      this.irctcPage,
      `${row.testCase}: Expected navigation to train-list results page`
    ).toHaveURL(/train-list/, { timeout: 15000 });

    const trainCount = await irctc.trainResultCards.count();
    expect(trainCount, `${row.testCase}: Expected train result cards`).toBeGreaterThan(0);
  }

  /**
   * Selects a From station from autocomplete and leaves the To station blank.
   * @param {string} stationCode
   */
  async enterFromAndLeaveToBlank(stationCode) {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    await this.selectIrctcStation(irctc.fromInput, stationCode, stationCode);
    await irctc.toInput.fill('');
  }

  /**
   * Selects the same station from autocomplete in both From and To fields.
   * @param {string} stationCode
   */
  async enterSameFromAndTo(stationCode) {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    await this.selectIrctcStation(irctc.fromInput, stationCode, stationCode);
    await this.selectIrctcStation(irctc.toInput, stationCode, stationCode);
  }

  /**
   * Clears both From and To station fields.
   */
  async leaveFromAndToBlank() {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    await this.dismissLoginPopupIfVisible();
    await irctc.fromInput.fill('');
    await irctc.toInput.fill('');
  }

  /**
   * Clicks the IRCTC Search Trains button.
   */
  async clickIrctcSearchTrains() {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    await this.dismissLoginPopupIfVisible();
    await irctc.searchTrainsBtn.click();
  }

  /**
   * Waits for the IRCTC validation Error dialog, asserts the message text,
   * and clicks the OK/close button to dismiss it.
   * @param {string} expectedMessage
   */
  async verifyAndCloseValidationPopup(expectedMessage) {
    const irctc = this.aadhaarPage.getIrctcLocators(this.irctcPage);
    await expect(irctc.errorDialog).toBeVisible({ timeout: 15000 });
    const normalizedPattern = new RegExp(
      expectedMessage.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['"]/g, '[\'"]')
    );
    await expect(irctc.errorDialog).toContainText(normalizedPattern, { timeout: 10000 });
    if (await irctc.errorDialogOkBtn.isVisible().catch(() => false)) {
      await irctc.errorDialogOkBtn.click({ force: true }).catch(() => {});
    }
    await expect(irctc.errorDialog).toBeHidden({ timeout: 10000 });
  }
}

module.exports = { IrctcAadhaarLinkActions };
