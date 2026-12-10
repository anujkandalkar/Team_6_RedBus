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
   * Plays the embedded YouTube video for the given duration without errors, then pauses it.
   * @param {number} [durationMs=3000]
   */
  async playAndPauseEmbeddedVideo(durationMs = 3000) {
    await expect(this.aadhaarPage.ytPlayBtn).toBeVisible({ timeout: 15000 });
    await this.aadhaarPage.ytPlayBtn.click();

    await expect
      .poll(() => this.aadhaarPage.ytVideo.evaluate((v) => v.currentTime), { timeout: 15000 })
      .toBeGreaterThan(0);
    await this.aadhaarPage.page.waitForTimeout(durationMs);

    const videoState = await this.aadhaarPage.ytVideo.evaluate((v) => ({
      paused: v.paused,
      currentTime: v.currentTime,
      error: v.error ? v.error.message || 'VideoError' : null,
    }));
    expect(videoState.error).toBeNull();
    expect(videoState.paused).toBe(false);
    expect(videoState.currentTime).toBeGreaterThan(0);

    await this.aadhaarPage.ytPauseBtn.click({ force: true });
    await this.aadhaarPage.page.waitForTimeout(500);

    const isPaused = await this.aadhaarPage.ytVideo.evaluate((v) => v.paused);
    expect(isPaused).toBe(true);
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
}

module.exports = { IrctcAadhaarLinkActions };
