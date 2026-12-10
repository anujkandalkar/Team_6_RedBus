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
  }
}

module.exports = { IrctcAadhaarLinkPage };
