class HotelDetailsPageObject {
  constructor(page) {
    this.page = page;
  }

  hotelHeading(name) {
    return this.page.getByText(name, { exact: true }).last();
  }

  hotelCard(name) {
    return this.page
      .locator('[data-autoid^="hotelTuple-"][role="button"]')
      .filter({ has: this.hotelHeading(name) });
  }

  detailHeading(name) {
    return this.page.getByRole('heading', { level: 1, name, exact: true }).first();
  }

  get address() {
    return this.page.getByText(/^Address:/i).filter({ visible: true }).first().locator('..');
  }

  get locationTab() {
    return this.page.getByText('Location', { exact: true }).filter({ visible: true }).first();
  }

  get amenitiesHeading() {
    return this.page.getByRole('heading', { name: 'Amenities', exact: true }).first();
  }
}

module.exports = HotelDetailsPageObject;
