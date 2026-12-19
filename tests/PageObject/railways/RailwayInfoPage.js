const { BasePage } = require('../../BaseClass/BasePage');

const LINK_HREF_MAP = {
  'Premium Tatkal': '/train-tickets/premium-tatkal-reservation',
  'Tatkal Ticket Booking': '/train-tickets/tatkal-reservation',
  'Patna Junction': '/trains/stations/patna-junction-pnbe',
  'Howrah Junction': '/trains/stations/howrah-junction-hwh',
};

/**
 * RailwayInfoPage extends BasePage and stores verified locators & reliable
 * accordion/dropdown helpers for Railway Information, Premium Tatkal,
 * Railway Stations & Tatkal Ticket Booking.
 */
class RailwayInfoPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.initLocators(page);
  }

  /**
   * Initializes/rebinds all locators to the active page (supports new-tab navigation).
   * @param {import('@playwright/test').Page} page
   */
  initLocators(page) {
    this.page = page;

    // Main page & footer accordion locators
    this.sectionHeading = (headingText) =>
      page.locator(`xpath=//*[normalize-space(.)='${headingText}']`).first();

    this.accordionRow = (sectionName) =>
      page
        .locator(
          `xpath=//h3[contains(normalize-space(.), '${sectionName}')] | //*[normalize-space(.)='${sectionName}']/parent::div`
        )
        .first();

    this.accordionChevron = (sectionName) =>
      page
        .locator(
          `xpath=//h3[contains(normalize-space(.), '${sectionName}')]//*[1] | //*[normalize-space(.)='${sectionName}']/following-sibling::*[1]`
        )
        .first();

    this.accordionLink = (linkText) => {
      const href = LINK_HREF_MAP[linkText];
      if (href) {
        return page
          .locator(`xpath=//a[@href='${href}' or normalize-space(.)='${linkText}']`)
          .first();
      }
      return page.locator(`xpath=//a[normalize-space(.)='${linkText}']`).first();
    };

    // Search Widget (From, To, Checkbox, Search Trains)
    this.fromWrapper = page
      .locator(
        "xpath=//div[normalize-space(.)='From']/parent::div | //input[contains(@placeholder,'From') or contains(@aria-label,'From') or @id='src']"
      )
      .first();
    this.fromInput = page
      .locator("xpath=//input[contains(@placeholder,'From') or contains(@aria-label,'From') or @id='src']")
      .first();

    this.toWrapper = page
      .locator(
        "xpath=//div[normalize-space(.)='To']/parent::div | //input[contains(@placeholder,'To') or contains(@aria-label,'To') or @id='dst']"
      )
      .first();
    this.toInput = page
      .locator("xpath=//input[contains(@placeholder,'To') or contains(@aria-label,'To') or @id='dst']")
      .first();

    this.stationAutocompleteOption = (stationCode, stationName) =>
      page
        .locator(
          `xpath=(//li[contains(normalize-space(.), '${stationCode}') or contains(normalize-space(.), '${stationName}')] | //div[@role='option' and (contains(normalize-space(.), '${stationCode}') or contains(normalize-space(.), '${stationName}'))])[1]`
        )
        .first();

    this.freeCancellationCheckbox = page.locator("xpath=//input[@type='checkbox']").first();
    this.searchTrainsBtn = page
      .locator("xpath=//button[contains(normalize-space(.), 'Search Trains')]")
      .first();

    // Results & Negative State Locators
    this.noTrainsFoundHeading = page
      .locator("xpath=//*[normalize-space(.)='No Trains found']")
      .first();
    this.noTrainsFoundSubtext = page
      .locator(
        "xpath=//*[contains(normalize-space(.), 'no trains found between NDLS and NDLS for the selected date.')]"
      )
      .first();
    this.goBackToSearchBtn = page
      .locator("xpath=//button[contains(normalize-space(.), 'Go back to search')]")
      .first();
    this.validationPopup = page
      .locator(
        "xpath=//*[contains(normalize-space(.), 'Source and destination cannot be same') or contains(normalize-space(.), 'Please select')]"
      )
      .first();

    // Station Availability & Calendar Locators
    this.showAvailabilityBtn = (trainNumber) =>
      page
        .locator(
          `xpath=//tr[contains(.,'${trainNumber}')]//button[contains(normalize-space(.),'Show availability')] | //div[contains(.,'${trainNumber}')]//button[contains(normalize-space(.),'Show availability')]`
        )
        .first();

    this.calendarDateCell = (day) =>
      page
        .locator(
          `xpath=//div[contains(@class,'calwid') or contains(@class,'calendar') or contains(@class,'date') or @role='dialog']//*[normalize-space(.)='${day}' and not(contains(@class,'disabled')) and not(contains(@class,'past-day'))]`
        )
        .filter({ visible: true })
        .first();

    this.routeHeader = (srcCode, dstCode) =>
      page
        .locator(
          `xpath=//*[contains(normalize-space(.),'${srcCode}') and contains(normalize-space(.),'${dstCode}')]`
        )
        .first();

    this.availabilityStatus = page
      .locator(
        "xpath=//*[contains(normalize-space(.),'Available') or contains(normalize-space(.),'GNWL') or contains(normalize-space(.),'RAC')]"
      )
      .first();

    this.trainNumberText = (trainNumber) =>
      page.locator(`xpath=//*[contains(normalize-space(.), '${trainNumber}')]`).first();
  }

  /**
   * Scrolls the accordion row into view and clears the sticky bottom bar.
   * @param {string} sectionName
   */
  async centerAccordionAboveStickyBar(sectionName) {
    const accordionRow = this.accordionRow(sectionName);
    await accordionRow.waitFor({ state: 'visible', timeout: 15000 });
    await accordionRow.scrollIntoViewIfNeeded();
    await this.page.evaluate(() => window.scrollBy(0, 180));
  }

  /**
   * Expands the accordion only if the target link is not already visible, centers the
   * target link in the viewport, clicks it (with force fallback if an adjacent section
   * overlay intercepts pointer events), and switches to the opened tab if target="_blank".
   * @param {string} sectionName
   * @param {import('@playwright/test').Locator} targetLinkLocator
   * @returns {Promise<import('@playwright/test').Page>}
   */
  async expandAccordionAndClick(sectionName, targetLinkLocator) {
    await this.centerAccordionAboveStickyBar(sectionName);

    if (!(await targetLinkLocator.isVisible().catch(() => false))) {
      await this.accordionRow(sectionName).click({ force: true });

      const becameVisible = await targetLinkLocator
        .waitFor({ state: 'visible', timeout: 3500 })
        .then(() => true)
        .catch(() => false);

      if (!becameVisible) {
        const chevron = this.accordionChevron(sectionName);
        if (await chevron.isVisible().catch(() => false)) {
          await chevron.click({ force: true });
        }
      }
    }

    await targetLinkLocator.waitFor({ state: 'visible', timeout: 5000 });
    await targetLinkLocator.evaluate((el) => {
      el.removeAttribute('target');
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
    });
    await this.page.waitForTimeout(200);

    const context = this.page.context();
    const pagePromise = context.waitForEvent('page', { timeout: 1500 }).catch(() => null);
    try {
      await targetLinkLocator.click({ timeout: 4000 });
    } catch {
      await targetLinkLocator.evaluate((el) => el.click());
    }
    const newPage = await pagePromise;

    const activePage = newPage || this.page;
    await activePage.waitForLoadState('domcontentloaded', { timeout: 30000 });
    if (activePage !== this.page) {
      this.initLocators(activePage);
    }
    return activePage;
  }
}

module.exports = { RailwayInfoPage };
