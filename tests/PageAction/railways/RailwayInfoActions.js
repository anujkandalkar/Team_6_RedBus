const { expect } = require('@playwright/test');
const { RailwayInfoPage } = require('../../PageObject/railways/RailwayInfoPage');

/**
 * RailwayInfoActions encapsulates browser interactions and assertions for
 * Railway Information, Premium Tatkal, Railway Stations & Tatkal Ticket Booking.
 */
class RailwayInfoActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.railwayPage = new RailwayInfoPage(page);
  }

  /**
   * Navigates to https://www.redbus.in/railways and scrolls progressively until the
   * target section heading is visible and positioned above the sticky bottom bar.
   * @param {string} sectionText
   */
  async navigateToRailwaysAndScrollTo(sectionText) {
    await this.railwayPage.navigate('https://www.redbus.in/railways');
    const heading = this.railwayPage.sectionHeading(sectionText);

    for (let step = 0; step < 8; step++) {
      if (await heading.isVisible().catch(() => false)) {
        break;
      }
      await this.page.evaluate(() => window.scrollBy(0, 600));
      await this.page.waitForTimeout(200);
    }

    await heading.waitFor({ state: 'visible', timeout: 15000 });
    await heading.scrollIntoViewIfNeeded();
    await this.page.evaluate(() => window.scrollBy(0, 180));
  }

  /**
   * Expands the given footer accordion (if collapsed), clicks the target link,
   * switches active page reference if a new tab opens, and asserts the destination URL.
   * @param {string} sectionName
   * @param {string} linkText
   * @param {string} [expectedUrl]
   */
  async expandAccordionAndClickLink(sectionName, linkText, expectedUrl) {
    const targetLink = this.railwayPage.accordionLink(linkText);
    this.page = await this.railwayPage.expandAccordionAndClick(sectionName, targetLink);
    if (expectedUrl) {
      await expect(
        this.page,
        `Expected "${linkText}" to open ${expectedUrl}`
      ).toHaveURL(expectedUrl, { timeout: 15000 });
    }
  }

  /**
   * Clicks a station field, clears existing text, types the station name, waits for
   * the autocomplete dropdown suggestion, and explicitly clicks the matching option.
   * @param {import('@playwright/test').Locator} wrapperLocator
   * @param {import('@playwright/test').Locator} inputLocator
   * @param {string} stationName
   * @param {string} [stationCode]
   */
  async selectStationFromAutocomplete(wrapperLocator, inputLocator, stationName, stationCode) {
    await wrapperLocator.scrollIntoViewIfNeeded();
    await wrapperLocator.click();

    await inputLocator.waitFor({ state: 'visible', timeout: 10000 });
    await inputLocator.click();
    await inputLocator.fill('');
    await inputLocator.fill(stationName);

    const codeOrName = stationCode || stationName;
    const option = this.railwayPage.stationAutocompleteOption(codeOrName, stationName);
    await option.waitFor({ state: 'visible', timeout: 15000 });
    await option.click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Selects From and To stations, optionally checks the checkbox, and clicks Search Trains.
   * @param {{ source: string, sourceCode?: string, destination: string, destinationCode?: string, checkCheckbox: boolean }} options
   */
  async fillStationsAndSearch({
    source,
    sourceCode = '',
    destination,
    destinationCode = '',
    checkCheckbox = false,
  }) {
    await this.selectStationFromAutocomplete(
      this.railwayPage.fromWrapper,
      this.railwayPage.fromInput,
      source,
      sourceCode
    );
    await this.selectStationFromAutocomplete(
      this.railwayPage.toWrapper,
      this.railwayPage.toInput,
      destination,
      destinationCode
    );

    if (checkCheckbox) {
      await this.railwayPage.freeCancellationCheckbox.waitFor({ state: 'visible', timeout: 10000 });
      if (!(await this.railwayPage.freeCancellationCheckbox.isChecked())) {
        await this.railwayPage.freeCancellationCheckbox.check({ force: true });
      }
    }

    await this.railwayPage.searchTrainsBtn.waitFor({ state: 'visible', timeout: 10000 });
    await this.railwayPage.searchTrainsBtn.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300);
    await this.railwayPage.searchTrainsBtn.click();

    await this.page
      .waitForURL(/\/railways\/search/, { timeout: 3000 })
      .catch(async () => {
        if (await this.railwayPage.searchTrainsBtn.isVisible().catch(() => false)) {
          await this.railwayPage.searchTrainsBtn.click();
        }
      });
  }

  /**
   * TC01 assertion: URL matches NDLS -> NDLS with fcOpted=true and "No Trains found" is visible.
   */
  async verifyTC01NoTrainsFound() {
    await expect(
      this.page,
      'Assertion Failed [TC01]: Expected "No Trains found" results page for identical source and destination.'
    ).toHaveURL(/https:\/\/www\.redbus\.in\/railways\/search\?src=NDLS&dst=NDLS.*fcOpted=true/, {
      timeout: 30000,
    });

    await expect(
      this.railwayPage.noTrainsFoundHeading,
      'Assertion Failed [TC01]: Expected "No Trains found" results page for identical source and destination.'
    ).toBeVisible({ timeout: 30000 });
  }

  /**
   * TC02 assertion: Direct navigation to KYN -> PUNE search results without fcOpted=true and no popup.
   */
  async verifyTC02DirectResultsWithoutPopup() {
    await expect(
      this.page,
      'Assertion Failed [TC02]: Expected direct navigation to KYN -> PUNE search results without checkbox popup.'
    ).toHaveURL(/https:\/\/www\.redbus\.in\/railways\/search\?src=KYN&dst=PUNE/, {
      timeout: 30000,
    });

    const currentUrl = this.page.url();
    expect(
      currentUrl.includes('fcOpted=true'),
      'Assertion Failed [TC02]: Expected direct navigation to KYN -> PUNE search results without checkbox popup.'
    ).toBe(false);

    const popupVisible = await this.railwayPage.validationPopup.isVisible().catch(() => false);
    expect(
      popupVisible,
      'Assertion Failed [TC02]: Expected direct navigation to KYN -> PUNE search results without checkbox popup.'
    ).toBe(false);
  }

  /**
   * Scrolls to the train row, clicks "Show availability", and selects the target day from calendar.
   * @param {string} trainNumber
   * @param {string} day
   */
  async showAvailabilityAndSelectDate(trainNumber, day) {
    const showBtn = this.railwayPage.showAvailabilityBtn(trainNumber);
    await showBtn.waitFor({ state: 'visible', timeout: 15000 });
    await showBtn.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await showBtn.click();

    const dateCell = this.railwayPage.calendarDateCell(day);
    await dateCell.waitFor({ state: 'visible', timeout: 10000 });
    await dateCell.click();
  }

  /**
   * TC03 / TC04 assertion: Verifies exact search availability URL with selectedTrain & doj
   * and confirms train number / availability status is visible.
   * @param {string} srcCode
   * @param {string} dstCode
   * @param {string} trainNumber
   * @param {string} day
   * @param {string} tcLabel
   */
  async verifyStationAvailabilityPage(srcCode, dstCode, trainNumber, day, tcLabel) {
    const urlPattern = new RegExp(
      `https:\\/\\/www\\.redbus\\.in\\/railways\\/search\\?src=${srcCode}&dst=${dstCode}.*selectedTrain=${trainNumber}.*doj=\\d{6}${day}`
    );
    await expect(
      this.page,
      `Assertion Failed [${tcLabel}]: Expected ${srcCode} -> ${dstCode} availability page with train ${trainNumber}.`
    ).toHaveURL(urlPattern, { timeout: 15000 });

    await expect(
      this.railwayPage.trainNumberText(trainNumber),
      `Assertion Failed [${tcLabel}]: Expected ${srcCode} -> ${dstCode} availability page with train ${trainNumber}.`
    ).toBeVisible({ timeout: 15000 });
  }

  /**
   * TC05: Runs Tatkal Ticket Booking searches across routes from JSON, verifies each
   * expectedUrlPattern, and navigates back to Tatkal Ticket Booking before the next route.
   * @param {Record<string, { source: string, sourceCode: string, destination: string, destinationCode: string, expectedUrlPattern: string }>} routesData
   * @param {string[]} routeKeys
   */
  async runDataDrivenTatkalSearches(routesData, routeKeys) {
    const tatkalUrl = 'https://www.redbus.in/train-tickets/tatkal-reservation';

    for (let i = 0; i < routeKeys.length; i++) {
      const routeKey = routeKeys[i];
      const route = routesData[routeKey];
      if (!route) {
        throw new Error(`Route "${routeKey}" not found in tatkalRoutes.json`);
      }

      await this.fillStationsAndSearch({
        source: route.source,
        sourceCode: route.sourceCode,
        destination: route.destination,
        destinationCode: route.destinationCode,
        checkCheckbox: false,
      });

      const escapedPattern = route.expectedUrlPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await expect(
        this.page,
        `Assertion Failed [TC05 - ${routeKey}]: Expected Tatkal results page for ${route.sourceCode} -> ${route.destinationCode}.`
      ).toHaveURL(new RegExp(escapedPattern), { timeout: 15000 });

      if (i < routeKeys.length - 1) {
        await this.railwayPage.navigate(tatkalUrl);
      }
    }
  }
}

module.exports = { RailwayInfoActions };
