const { expect } = require('@playwright/test');

const COMMON_TIMEOUT = 90000;

/**
 * BasePage holds reusable Playwright wrappers for navigation,
 * locator interactions, visibility waits, and URL assertions.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigates to the given URL waiting for DOM content to load (with 1 retry on transient network errors).
   * @param {string} url
   */
  async navigate(url) {
    try {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: COMMON_TIMEOUT });
    } catch (err) {
      if (
        /Timeout|ERR_NAME_NOT_RESOLVED|ERR_NETWORK_CHANGED|ERR_CONNECTION_RESET|ERR_INTERNET_DISCONNECTED/i.test(
          err.message
        )
      ) {
        await this.page.waitForTimeout(1500);
        await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: COMMON_TIMEOUT });
      } else {
        throw err;
      }
    }
  }

  /**
   * Clicks the first visible matching element for the given locator.
   * @param {import('@playwright/test').Locator} locator
   * @param {object} [options]
   */
  async clickLocator(locator, options = {}) {
    const target = locator.first();
    await expect(target).toBeVisible({ timeout: COMMON_TIMEOUT });
    await target.click(options);
  }

  /**
   * Fills an input locator after waiting for visibility.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} value
   */
  async fillLocator(locator, value) {
    const target = locator.first();
    await expect(target).toBeVisible({ timeout: COMMON_TIMEOUT });
    await target.fill(value);
  }

  /**
   * Waits for the first matching element of a locator to become visible.
   * @param {import('@playwright/test').Locator} locator
   * @param {number} [timeout=15000]
   */
  async waitForVisible(locator, timeout = COMMON_TIMEOUT) {
    const target = locator.first();
    await expect(target).toBeVisible({ timeout });
    return target;
  }

  /**
   * Asserts that the current page URL matches the given RegExp.
   * @param {RegExp} pattern
   * @param {number} [timeout=15000]
   */
  async assertUrlMatches(pattern, timeout = COMMON_TIMEOUT) {
    await expect(this.page).toHaveURL(pattern, { timeout });
  }

  /**
   * Asserts that the current page URL does NOT match the given RegExp.
   * @param {RegExp} pattern
   */
  async assertUrlNotMatches(pattern, timeout = COMMON_TIMEOUT) {
    await expect(this.page).not.toHaveURL(pattern, { timeout });
  }
}

module.exports = { BasePage };
