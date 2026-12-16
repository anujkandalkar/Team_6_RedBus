const { expect } = require('@playwright/test');
const { HotelsPage } = require('../../PageObject/hotels/HotelsPage');

class HotelsActions {
  constructor(page) {
    this.page = page;
    this.hotelsPage = new HotelsPage(page);
  }

  async navigateToHotels() {
    const url = 'https://www.redbus.in/hotels';
    const maxAttempts = 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await this.hotelsPage.navigate(url);
        return;
      } catch (error) {
        const isTransientNavigationError = /ERR_HTTP2_PROTOCOL_ERROR|ERR_CONNECTION_CLOSED|Timeout .* exceeded/i.test(error.message);
        if (!isTransientNavigationError || this.page.isClosed() || attempt === maxAttempts) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  async selectLocation(city) {
    if (!(await this.hotelsPage.locationInput.isVisible().catch(() => false))) {
      await this.hotelsPage.clickLocator(this.hotelsPage.locationButton);
    }
    await this.hotelsPage.fillLocator(this.hotelsPage.locationInput, city);
    const cityOption = this.page.getByRole('option', { name: city, exact: true });
    const labeledCityOption = this.page.getByRole('option', { name: `${city}, city`, exact: true });
    await this.hotelsPage.clickLocator(cityOption.or(labeledCityOption));
    await this.hotelsPage.locationButton.getByText(city).waitFor({ state: 'visible', timeout: 10000 });
  }

  async searchHotels() {
    await this.hotelsPage.searchHotelsButton.waitFor({ state: 'visible', timeout: 10000 });
    await expect(this.hotelsPage.searchHotelsButton).toBeEnabled();
    await this.hotelsPage.clickLocator(this.hotelsPage.searchHotelsButton);
  }

  async verifyHotelSearchResults(city) {
    await this.hotelsPage.assertUrlMatches(/\/hotels\/search\?/, 15000);
    await this.hotelsPage.assertUrlMatches(new RegExp(`city=${city}`), 15000);
  }

  async selectCheckInAndCheckOut(checkInOffset = 3, stayLength = 1) {
    const checkInDate = new Date();
    checkInDate.setDate(checkInDate.getDate() + checkInOffset);
    const checkOutDate = new Date(checkInDate);
    checkOutDate.setDate(checkOutDate.getDate() + stayLength);

    await this.hotelsPage.clickLocator(this.hotelsPage.checkInButton);
    const calendar = this.page.getByRole('dialog');
    await calendar.waitFor({ state: 'visible', timeout: 15000 });

    const dateLabel = (date) => date.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });

    await calendar.getByRole('button', { name: new RegExp(`^${dateLabel(checkInDate)}`) }).click();
    await calendar.getByRole('button', { name: new RegExp(`^${dateLabel(checkOutDate)}`) }).click();
  }

  async changeRoomsAndAdults(roomCount = 2, adultCount = 3) {
    await this.hotelsPage.clickLocator(this.hotelsPage.guestsButton);
    const dialog = this.page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible', timeout: 15000 });

    const roomsRow = dialog.getByText('Rooms', { exact: true }).locator('xpath=../..');
    const adultsRow = dialog.getByText('Adults', { exact: true }).locator('xpath=../..');

    if (roomCount > 1) await roomsRow.getByRole('button').nth(1).click();
    if (adultCount > 2) await adultsRow.getByRole('button').nth(1).click();
  }

  async verifyFeatureSections() {
    await this.page.getByRole('heading', { name: 'Pocket friendly, Verified stays', exact: true }).waitFor({ state: 'visible', timeout: 15000 });
    await this.hotelsPage.locationButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.hotelsPage.checkInButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.hotelsPage.checkOutButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.hotelsPage.guestsButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.hotelsPage.searchHotelsButton.waitFor({ state: 'visible', timeout: 15000 });
  }
}

module.exports = { HotelsActions };
