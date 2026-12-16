const assert = require('node:assert/strict');
const HotelSearchAction = require('./HotelSearchAction');
const HotelDetailsPageObject = require('../../PageObject/hotels2/HotelDetailsPageObject');
const HotelBookingPageObject = require('../../PageObject/hotels2/HotelBookingPageObject');
const HotelFilterPageObject = require('../../PageObject/hotels2/HotelFilterPageObject');

class HotelAction {
  constructor(basePage) {
    this.base = basePage;
    this.searchAction = new HotelSearchAction(basePage);
    this.hotelPO = this.searchAction.hotelPO;
    this.detailsPO = new HotelDetailsPageObject(basePage.page);
    this.bookingPO = new HotelBookingPageObject(basePage.page);
    this.filterPO = new HotelFilterPageObject(basePage.page);
    this.selectedHotelName = null;
  }

  openRedBusHome(...args) {
    return this.searchAction.openRedBusHome(...args);
  }

  openHotelsHome(...args) {
    return this.searchAction.openHotelsHome(...args);
  }

  openHotelsFromHome(...args) {
    return this.searchAction.openHotelsFromHome(...args);
  }

  searchHotelsForCity(...args) {
    return this.searchAction.searchHotelsForCity(...args);
  }

  verifyHotelResults(...args) {
    return this.searchAction.verifyHotelResults(...args);
  }

  selectCheckInDate(...args) {
    return this.searchAction.selectCheckInDate(...args);
  }

  verifyEarlierDateRestartsCheckIn(...args) {
    return this.searchAction.verifyEarlierDateRestartsCheckIn(...args);
  }

  async searchHotels(city) {
    return this.searchAction.searchHotelsForCity(city);
  }

  async searchHotelsByName(name, { adults = 2 } = {}) {
    await this.searchAction.openHotelsHome();
    await this.base.clickLocator(this.searchAction.hotelPO.locationSelector);
    await this.base.fillLocator(this.searchAction.hotelPO.locationInput, name);

    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const suggestion = this.base.page
      .getByRole('option', { name: new RegExp(`^${escapedName}`, 'i') })
      .first();
    await this.base.waitForVisible(suggestion, 10000);
    await this.base.clickLocator(suggestion);
    await this.searchAction.selectDateRange(
      this.searchAction.dateAfterDays(7),
      this.searchAction.dateAfterDays(8)
    );
    await this.searchAction.setAdultCount(adults);
    await this.base.clickLocator(this.searchAction.hotelPO.searchHotelsButton);
    await this.base.waitForVisible(this.base.page.getByText(/^\d+ properties found$/i), 30000);
    return this.base.page
      .locator('h1, h2, h3')
      .allInnerTexts()
      .then((headings) => headings.filter((heading) => new RegExp(escapedName, 'i').test(heading)));
  }

  async getHotelNames() {
    return this.base.page
      .locator('[data-autoid^="hotelTuple-"][role="button"] [data-autoid="hotelName"]')
      .allInnerTexts();
  }

  async openHotelDetails(name) {
    const hotelHeading = this.detailsPO.hotelHeading(name);
    await this.base.waitForVisible(hotelHeading, 15000);
    await this.base.clickLocator(hotelHeading);
    await this.base.page.waitForURL(/hotelId=/, { timeout: 15000 });
    await this.base.waitForVisible(this.detailsPO.detailHeading(name), 15000);
    return this.getHotelDetails(name);
  }

  async getHotelDetails(name) {
    const heading = this.detailsPO.detailHeading(name);
    await this.base.waitForVisible(heading, 10000);
    await this.base.clickLocator(this.detailsPO.locationTab);
    const address = await this.base.getText(this.detailsPO.address);
    assert.match(address, /^Address:\s*\S/i, `Expected an address for ${name}`);
    return { name: await this.base.getText(heading), address };
  }

  async verifyHotelImagesAndAmenities(name) {
    const visibleImages = await this.base.page.locator('img').evaluateAll((images, hotelName) =>
      images.filter(
        (imageElement) =>
          imageElement.alt.startsWith(`${hotelName} - image `) &&
          imageElement.getClientRects().length > 0 &&
          imageElement.naturalWidth > 0
      ).length,
      name
    );
    assert.ok(visibleImages > 0, `Expected a visible hotel image for ${name}`);
    await this.base.waitForVisible(this.detailsPO.amenitiesHeading, 10000);
    assert.ok(await this.detailsPO.amenitiesHeading.isVisible());
    return { visibleImages, amenitiesVisible: true };
  }

  async verifyUnavailableHotel(name) {
    const hotelCard = this.detailsPO.hotelCard(name);
    assert.equal(await hotelCard.count(), 0, `Expected ${name} to be unavailable`);
    await this.base.waitForVisible(this.searchAction.hotelPO.resultsHeading, 10000);
    assert.match(this.base.page.url(), /\/hotels\/search/i);
    return { unavailable: true };
  }

  async closeHotelDetails() {
    await this.base.page.goBack({ waitUntil: 'domcontentloaded' });
    await this.base.waitForVisible(this.searchAction.hotelPO.resultsHeading, 15000);
  }

  async openHotelResults(city = 'Pune') {
    await this.searchHotelsByName(`Courtyard by Marriott ${city}`);
    await this.base.waitForVisible(this.filterPO.propertiesFound, 15000);
    await this.base.waitForVisible(this.filterPO.hotelPrices.first(), 15000);
  }

  async getPropertyCount() {
    const text = await this.base.getText(this.filterPO.propertiesFound);
    const match = text.match(/^([\d,]+)\s+properties found$/i);
    assert.ok(match, `Expected a property count, got "${text}"`);
    return Number(match[1].replace(/,/g, ''));
  }

  async expandFilter(group) {
    const toggle = group.getByRole('button');
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
      await this.base.clickLocator(toggle);
    }
  }

  async waitForPropertyCountChange(previousCount) {
    await this.base.page.waitForFunction(
      (previous) => {
        const match = (document.body.textContent || '').match(/([\d,]+)\s+properties found/i);
        return match && Number(match[1].replace(/,/g, '')) !== previous;
      },
      previousCount,
      { timeout: 20000 }
    );
    return this.getPropertyCount();
  }

  async selectStarRatings(starRatings) {
    assert.ok(
      Array.isArray(starRatings) &&
        starRatings.length > 0 &&
        starRatings.every((stars) => [3, 4, 5].includes(stars)),
      'Star ratings must be selected from 3, 4, and 5'
    );
    await this.expandFilter(this.filterPO.starRatingGroup);

    let resultCount = await this.getPropertyCount();
    for (const stars of starRatings) {
      const option = this.filterPO.starRatingOption(stars);
      await this.base.waitForVisible(option, 10000);
      if ((await option.getAttribute('aria-checked')) !== 'true') {
        const previousCount = resultCount;
        await this.base.clickLocator(option);
        await this.base.page.waitForFunction(
          (rating) => {
            const choices = document.querySelectorAll('[data-autoid="STAR_RATING"] [role="checkbox"]');
            const selected = [...choices].find((choice) =>
              (choice.getAttribute('aria-label') || '').startsWith(`${rating} Star,`)
            );
            return selected?.getAttribute('aria-checked') === 'true';
          },
          stars,
          { timeout: 10000 }
        );
        resultCount = await this.waitForPropertyCountChange(previousCount);
      }
    }
    return resultCount;
  }

  async verifyUnavailablePriceRange(label) {
    await this.expandFilter(this.filterPO.priceRangeGroup);
    const option = this.filterPO.priceRangeOption(label);
    await this.base.waitForVisible(option, 10000);
    const ariaLabel = await option.getAttribute('aria-label');
    assert.equal(
      await option.getAttribute('aria-disabled'),
      'true',
      `Expected ${label} to be disabled when it has no matching properties`
    );
    assert.match(ariaLabel, /,\s*0,\s*not selected/i);
    return { noMatches: true, message: ariaLabel };
  }

  async verifyStarRatingResults(starRatings) {
    for (const stars of starRatings) {
      assert.equal(
        await this.filterPO.starRatingOption(stars).getAttribute('aria-checked'),
        'true',
        `Expected ${stars}-star filter to be selected`
      );
    }
    const propertyCount = await this.getPropertyCount();
    assert.ok(propertyCount > 0, 'Expected matching hotel properties to be displayed');
    await this.base.page.waitForFunction(
      () => document.querySelectorAll('[data-autoid="hotelPrice"]').length > 1,
      null,
      { timeout: 30000 }
    );
    const displayedHotels = await this.filterPO.hotelPrices.count();
    assert.ok(displayedHotels > 1, 'Expected matching hotel cards in the results');
    return { starRatings, propertyCount, displayedHotels };
  }

  async sortHotelsByLowestPrice() {
    await this.base.waitForVisible(this.filterPO.priceSortOption, 10000);
    await this.base.clickLocator(this.filterPO.priceSortOption);

    const sortState = await this.filterPO.priceSortOption.getAttribute('aria-label');
    assert.match(sortState, /sort by price, ascending/i);
    assert.equal(await this.filterPO.priceSortOption.getAttribute('aria-checked'), 'true');

    await this.base.page.waitForFunction(
      () => document.querySelectorAll('[data-autoid="hotelPrice"]').length > 2,
      null,
      { timeout: 30000 }
    );
    const priceTexts = await this.filterPO.hotelPrices.allInnerTexts();
    const sortedHotelPrices = priceTexts
      .slice(1)
      .map((text) => Number(text.replace(/[^\d]/g, '')));
    assert.ok(sortedHotelPrices.length > 1, 'Expected multiple hotels to compare prices');
    assert.deepEqual(
      sortedHotelPrices,
      [...sortedHotelPrices].sort((first, second) => first - second),
      'Expected hotel prices to be ordered from lowest to highest'
    );
    return { sortState, prices: sortedHotelPrices };
  }

  async openGuestDetailsForm(city = 'Pune') {
    await this.searchAction.searchHotelsForCity(city);
    this.selectedHotelName = await this.searchAction.hotelPO.hotelCards
      .first()
      .locator('[data-autoid="hotelName"]')
      .innerText();

    await this.base.clickLocator(this.detailsPO.hotelHeading(this.selectedHotelName));
    await this.base.page.waitForURL(/hotelId=/, { timeout: 15000 });
    await this.base.waitForVisible(this.detailsPO.detailHeading(this.selectedHotelName), 15000);
    await this.base.clickLocator(
      this.base.page.getByRole('button', { name: 'Book now', exact: true }).first()
    );
    await this.base.page.waitForURL(/funnelStep=booking/i, { timeout: 15000 });
    await this.base.waitForVisible(this.bookingPO.firstNameInput, 10000);
    return this.selectedHotelName;
  }

  async enterGuestDetails({
    firstName,
    lastName = 'Sharma',
    email = 'guest@example.com',
    mobile,
    state = 'Maharashtra',
  }) {
    assert.ok(firstName.trim(), 'Guest first name is required');
    assert.match(mobile, /^\d{10}$/, 'Guest mobile number must contain 10 digits');

    await this.base.fillLocator(this.bookingPO.firstNameInput, firstName);
    await this.base.fillLocator(this.bookingPO.lastNameInput, lastName);
    await this.base.fillLocator(this.bookingPO.emailInput, email);
    await this.base.fillLocator(this.bookingPO.mobileInput, mobile);
    await this.bookingPO.stateSelect.selectOption({ label: state });

    const details = {
      firstName: await this.bookingPO.firstNameInput.inputValue(),
      lastName: await this.bookingPO.lastNameInput.inputValue(),
      email: await this.bookingPO.emailInput.inputValue(),
      mobile: await this.bookingPO.mobileInput.inputValue(),
      state: await this.bookingPO.stateSelect.locator('option:checked').innerText(),
    };
    assert.equal(details.firstName, firstName);
    assert.equal(details.lastName, lastName);
    assert.equal(details.email, email);
    assert.equal(details.mobile, mobile);
    assert.equal(details.state, state);
    return details;
  }

  async verifyBlankGuestValidation() {
    await this.base.clickLocator(this.bookingPO.proceedToPayButton);
    const invalidFields = await this.base.page
      .locator('input:invalid, select:invalid')
      .evaluateAll((fields) =>
        fields.map((field) => ({
          name: field.getAttribute('placeholder') || field.getAttribute('aria-label') || field.tagName,
          message: field.validationMessage,
        }))
      );
    const formText = await this.base.page.locator('body').innerText();
    assert.match(formText, /First name is required/i);
    assert.match(formText, /Phone number is required/i);
    const visibleMessages = ['First name is required', 'Phone number is required'];
    assert.match(this.base.page.url(), /funnelStep=booking/i);
    return { invalidFields, visibleMessages };
  }

  async proceedToPayment() {
    await this.base.clickLocator(this.bookingPO.proceedToPayButton);
    await this.base.page.waitForURL(/funnelStep=payment/i, { timeout: 20000 });
    await this.base.waitForVisible(this.bookingPO.paymentStep, 10000);
    return this.base.page.url();
  }

  async selectUpiPayment() {
    await this.base.waitForVisible(this.bookingPO.upiOption, 10000);
    await this.base.clickLocator(this.bookingPO.upiOption);
    await this.base.waitForVisible(this.bookingPO.upiQrHeading, 10000);
    const selected = /UPI App/i.test(await this.base.getText(this.bookingPO.upiQrHeading));
    assert.ok(selected, 'Expected the UPI QR payment screen to be displayed');
    return { paymentMethod: 'UPI', selected };
  }
}

module.exports = HotelAction;
