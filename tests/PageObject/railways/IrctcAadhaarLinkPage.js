const { BasePage } = require('../../BaseClass/BasePage');

/**
 * IrctcAadhaarLinkPage extends BasePage and stores locators for
 * TS_01: IRCTC Aadhaar Linking Guide & Outbound Portal Verification (redRail).
 */
class IrctcAadhaarLinkPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Entry link on https://www.redbus.in/railways
    this.aadhaarLinkCard = page.locator('a[href*="/railways/irctc-adhaar-link"]').first();

    // Guide page heading & YouTube iframe
    this.guideHeading = (headingText) =>
      page.locator(`//*[contains(normalize-space(), '${headingText}')]`).first();
    this.youtubeIframeElement = page.locator('iframe[src*="youtube.com/embed"]').first();
    this.youtubeFrame = page.frameLocator('iframe[src*="youtube.com/embed"]').first();

    // Locators inside YouTube iframe (supporting both standard & compact YouTube embed controls)
    this.ytPlayBtn = this.youtubeFrame
      .locator('button.ytp-large-play-button, button.ytmCuedOverlayPlayButton')
      .first();
    this.ytVideo = this.youtubeFrame.locator('video.html5-main-video').first();
    this.ytPauseBtn = this.youtubeFrame
      .locator('button.ytp-play-button, button[aria-label="Pause video"]')
      .first();
    this.ytShareBtn = this.youtubeFrame
      .locator('button.ytp-share-button, button[aria-label="Share"]')
      .first();
    this.ytShareDialog = this.youtubeFrame
      .locator('.ytp-share-panel, [role="dialog"][aria-label="Share"] a.share-target-link')
      .first();
    this.ytWhatsAppOption = this.youtubeFrame
      .locator(
        '.ytp-share-panel-service-button, a[aria-label*="WhatsApp"], a[href*="whatsapp"], a[href*="wa.me"]'
      )
      .first();

    // Outbound handoff link on https://www.redbus.in/railways/irctc-adhaar-link
    this.continueToAadharLink = page
      .locator("//a[contains(normalize-space(),'Continue to link Aadhar')]")
      .first();
  }

  /**
   * Returns IRCTC page locators bound to the given IRCTC tab/page instance.
   * Includes fallback attributes (@id or @formcontrolname) to match live IRCTC DOM.
   * @param {import('@playwright/test').Page} irctcPage
   */
  getIrctcLocators(irctcPage) {
    return {
      englishBtn: irctcPage.locator("//button[normalize-space()='English']").first(),
      loginMask: irctcPage.locator('.ui-dialog-mask').first(),
      loginCloseBtn: irctcPage
        .locator(
          '#login_header_disable a.loginCloseBtn, #login_header_disable .ui-dialog-titlebar-close, #login_header_disable i.fa-window-close'
        )
        .first(),
      fromInput: irctcPage
        .locator("//p-autocomplete[@id='origin' or @formcontrolname='origin']//input")
        .first(),
      toInput: irctcPage
        .locator("//p-autocomplete[@id='destination' or @formcontrolname='destination']//input")
        .first(),
      stationOption: (stationText) =>
        irctcPage.locator(`//li[@role='option' and contains(.,'${stationText}')]`).first(),
      dateInput: irctcPage
        .locator("//p-calendar[@id='jDate' or @formcontrolname='journeyDate']//input")
        .first(),
      datePickerPopup: irctcPage.locator('.ui-datepicker').first(),
      flexibleLabel: irctcPage.locator("//label[contains(text(),'Flexible With Date')]").first(),
      flexibleCheckboxInput: irctcPage
        .locator("//label[contains(text(),'Flexible With Date')]/preceding::input[@type='checkbox'][1]")
        .first(),
      quotaDropdown: irctcPage.locator("//p-dropdown[@id='journeyQuota']").first(),
      quotaOption: (quota) =>
        irctcPage.locator(`//li[@role='option' and contains(normalize-space(),'${quota}')]`).first(),
      searchTrainsBtn: irctcPage.locator("//button[contains(text(),'Search Trains')]").first(),
      dateErrorMsg: irctcPage.locator(
        "//div[contains(@class,'ui-toast-message') or contains(@class,'p-toast-message') or contains(@class,'ng-invalid')] | //p-calendar[contains(@class,'ng-invalid')]"
      ),
      trainResultCards: irctcPage.locator(
        "//div[contains(@class,'train-heading')] | //app-train-avl-enq"
      ),
      errorDialog: irctcPage
        .locator('[role="alert"], .ui-toast-message, .p-toast-message, .ui-dialog:visible, .p-dialog:visible, [role="dialog"]:visible')
        .filter({ hasText: /Error|Please submit|Origin and destination/i })
        .first(),
      errorDialogOkBtn: irctcPage
        .locator(
          '[role="alert"] a, [role="alert"] button, .ui-toast-close-icon, .p-toast-icon-close, .ui-dialog:visible button, .p-dialog:visible button, [role="dialog"]:visible button'
        )
        .first(),
    };
  }
}

module.exports = { IrctcAadhaarLinkPage };
