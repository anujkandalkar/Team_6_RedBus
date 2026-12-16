const { BasePage } = require('../../BaseClass/BasePage');

class HotelsPage extends BasePage {
  constructor(page) {
    super(page);
    this.locationButton = page.getByRole('button', { name: /^Location:/ });
    this.locationInput = page.getByRole('textbox', { name: 'City, area or hotel name', exact: true });
    this.checkInButton = page.getByRole('button', { name: /^Check in:/ });
    this.checkOutButton = page.getByRole('button', { name: /^Check out:/ });
    this.guestsButton = page.getByRole('button', { name: /^Guests:/ });
    this.searchHotelsButton = page.getByRole('button', { name: 'Search hotels', exact: true });
  }
}

module.exports = { HotelsPage };