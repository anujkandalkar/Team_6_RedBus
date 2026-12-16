class HotelFilterPageObject {
  constructor(page) {
    this.page = page;
  }

  get starRatingGroup() {
    return this.page.locator('[data-autoid="STAR_RATING"]');
  }

  get priceRangeGroup() {
    return this.page.locator('[data-autoid="HOTEL_PRICE_BUCKET"]');
  }

  get propertiesFound() {
    return this.page.getByText(/^\d[\d,]* properties found$/i).filter({ visible: true }).first();
  }

  get hotelPrices() {
    return this.page.locator('[data-autoid="hotelPrice"]');
  }

  get priceSortOption() {
    return this.page.locator('[data-autoid="sortTag-price"]');
  }

  starRatingOption(stars) {
    return this.starRatingGroup.getByRole('checkbox', {
      name: new RegExp(`^${stars} Star,`, 'i'),
    });
  }

  priceRangeOption(label) {
    return this.priceRangeGroup.getByRole('checkbox', {
      name: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')},`, 'i'),
    });
  }
}

module.exports = HotelFilterPageObject;
