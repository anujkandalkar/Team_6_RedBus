const assert = require('node:assert/strict');
const BASE_URL = 'https://www.redbus.in';
const HotelSearchPageObject = require('../../PageObject/hotels2/HotelSearchPageObject');

class HotelSearchAction {
  constructor(basePage) {
    this.base = basePage;
    if (!this.base.getAttribute) {
      this.base.getAttribute = (locator, name) => locator.first().getAttribute(name);
    }
    if (!this.base.getText) {
      this.base.getText = async (locator) => (await locator.first().textContent())?.trim() || '';
    }
    if (!this.base.isVisible) {
      this.base.isVisible = (locator, timeout = 3000) =>
        locator.first().isVisible({ timeout }).catch(() => false);
    }
    this.hotelPO = new HotelSearchPageObject(basePage.page);
  }

  async openRedBusHome() {
    await this.base.navigate(BASE_URL);
  }

  async openHotelsHome() {
    await this.base.navigate(new URL('/hotels', BASE_URL).href);
    await this.base.waitForVisible(this.hotelPO.locationSelector, 20000);
  }

  async openHotelsFromHome() {
    await this.openRedBusHome();
    await this.base.clickLocator(this.hotelPO.hotelsNavigationLink);
    await this.base.waitForVisible(this.hotelPO.locationSelector, 20000);
    assert.match(this.base.page.url(), /\/hotels(?:\/|$)/i);
  }

  async selectCity(city) {
    await this.base.clickLocator(this.hotelPO.locationSelector);
    await this.base.fillLocator(this.hotelPO.locationInput, city);
    const suggestion = this.hotelPO.citySuggestion(city);
    await this.base.waitForVisible(suggestion, 10000);
    await this.base.clickLocator(suggestion);
    await this.base.page.waitForTimeout(300);

    const selectedLocation = await this.base.getAttribute(
      this.hotelPO.locationSelector,
      'aria-label'
    );
    if (selectedLocation) {
      assert.match(selectedLocation, new RegExp(`Location:\\s*${city}`, 'i'));
    } else {
      assert.match(await this.base.getText(this.hotelPO.locationSelector), new RegExp(city, 'i'));
    }
  }

  async selectCalendarDate(date) {
    for (let monthChange = 0; monthChange <= 12; monthChange++) {
      if (await this.hotelPO.dateOption(date).count()) {
        await this.base.clickLocator(this.hotelPO.dateOption(date));
        return;
      }

      const nextMonth = this.hotelPO.nextMonthButton;
      await this.base.clickLocator(nextMonth);
    }

    throw new Error(`Could not find hotel calendar date "${date}" within the next 12 months`);
  }

  async selectCheckInDate(date) {
    await this.base.clickLocator(this.hotelPO.checkInSelector);
    await this.base.waitForVisible(this.hotelPO.calendarDialog, 5000);
    await this.selectCalendarDate(date);

    const selectedCheckIn = this.hotelPO.dateOption(date);
    await this.base.page.waitForFunction(
      (element) => /selected as check-in/i.test(element.getAttribute('aria-label') || ''),
      await selectedCheckIn.elementHandle()
    );
  }

  async verifyEarlierDateRestartsCheckIn(checkIn, earlierDate) {
    const earlierDateOption = this.hotelPO.dateOption(earlierDate);
    await this.base.waitForVisible(earlierDateOption, 5000);
    await this.base.clickLocator(earlierDateOption);

    const updatedEarlierDate = this.hotelPO.dateOption(earlierDate);
    await this.base.page.waitForFunction(
      (element) => /selected as check-in/i.test(element.getAttribute('aria-label') || ''),
      await updatedEarlierDate.elementHandle()
    );
    assert.doesNotMatch(
      await this.hotelPO.dateOption(checkIn).getAttribute('aria-label'),
      /selected as check-in/i,
      `Expected ${earlierDate} to restart check-in selection instead of becoming an earlier checkout`
    );
  }

  async selectDateRange(checkIn, checkOut) {
    await this.base.clickLocator(this.hotelPO.checkInSelector);
    await this.base.waitForVisible(this.hotelPO.calendarDialog, 5000);
    await this.selectCalendarDate(checkIn);

    if (!(await this.base.isVisible(this.hotelPO.calendarDialog, 1000))) {
      await this.base.clickLocator(this.hotelPO.checkOutSelector);
      await this.base.waitForVisible(this.hotelPO.calendarDialog, 5000);
    }
    await this.selectCalendarDate(checkOut);
  }

  async openGuestsDialog() {
    if (await this.base.isVisible(this.hotelPO.guestsDialog, 500)) {
      return;
    }

    if (await this.base.isVisible(this.hotelPO.calendarDialog, 500)) {
      await this.base.page.keyboard.press('Escape');
    }
    await this.base.clickLocator(this.hotelPO.guestsSelector);
    await this.base.waitForVisible(this.hotelPO.guestsDialog, 5000);
  }

  async setCounterValue(countLocator, stepButtons, expectedCount, label) {
    assert.ok(
      Number.isInteger(expectedCount) && expectedCount >= 0,
      `${label} count must be a non-negative integer`
    );

    let currentCount = Number(await this.base.getText(countLocator));
    while (currentCount !== expectedCount) {
      const button = currentCount < expectedCount ? stepButtons.last() : stepButtons.first();
      await this.base.clickLocator(button);
      const updatedCount = Number(await this.base.getText(countLocator));
      assert.notEqual(
        updatedCount,
        currentCount,
        `Expected ${label.toLowerCase()} count to change after clicking its control`
      );
      currentCount = updatedCount;
    }
  }

  async setRoomCount(expectedRooms) {
    await this.openGuestsDialog();
    await this.setCounterValue(
      this.hotelPO.roomsCount,
      this.hotelPO.roomsStepButtons,
      expectedRooms,
      'Room'
    );
    return this.getGuestSelection();
  }

  async setAdultCount(expectedAdults) {
    await this.openGuestsDialog();
    await this.setCounterValue(
      this.hotelPO.adultsCount,
      this.hotelPO.adultsStepButtons,
      expectedAdults,
      'Adult'
    );
    return this.getGuestSelection();
  }

  async setRoomAndAdultCount(rooms, adults) {
    await this.openGuestsDialog();
    await this.setCounterValue(this.hotelPO.roomsCount, this.hotelPO.roomsStepButtons, rooms, 'Room');
    await this.setCounterValue(
      this.hotelPO.adultsCount,
      this.hotelPO.adultsStepButtons,
      adults,
      'Adult'
    );
    return this.getGuestSelection();
  }

  async setChildrenCount(expectedChildren) {
    assert.ok(
      Number.isInteger(expectedChildren) && expectedChildren >= 0,
      'Children count must be a non-negative integer'
    );
    await this.openGuestsDialog();

    let children = (await this.hotelPO.childrenCount.count())
      ? Number(await this.base.getText(this.hotelPO.childrenCount))
      : 0;
    while (children !== expectedChildren) {
      const button =
        children === 0
          ? this.hotelPO.childrenRow.locator('button').first()
          : children < expectedChildren
            ? this.hotelPO.childrenStepButtons.last()
            : this.hotelPO.childrenStepButtons.first();
      await this.base.clickLocator(button);
      const updatedChildren = (await this.hotelPO.childrenCount.count())
        ? Number(await this.base.getText(this.hotelPO.childrenCount))
        : 0;
      assert.notEqual(
        updatedChildren,
        children,
        'Expected children count to change after clicking its control'
      );
      children = updatedChildren;
    }
    return children;
  }

  async addChildrenWithAges(ages) {
    assert.ok(Array.isArray(ages), 'Child ages must be provided as an array');
    assert.ok(
      ages.every((age) => Number.isInteger(age) && age >= 0 && age <= 17),
      'Child ages must be whole numbers from 0 to 17'
    );
    await this.setChildrenCount(ages.length);

    for (let index = 0; index < ages.length; index++) {
      const ageInput = this.hotelPO.childAgeInput(index);
      await this.base.clickLocator(ageInput);
      await this.base.clickLocator(this.hotelPO.childAgeOption(ages[index]), { timeout: 5000 });
      assert.match(
        await ageInput.inputValue(),
        new RegExp(`^${ages[index]}(?:\\s*years?)?$`, 'i'),
        `Expected child ${index + 1} age to be ${ages[index]}`
      );
    }
    return this.getGuestSelection();
  }

  async verifyChildAgePrompt() {
    await this.setChildrenCount(1);
    const ageInput = this.hotelPO.childAgeInput(0);
    await this.base.waitForVisible(ageInput, 5000);
    assert.equal(
      await ageInput.inputValue(),
      'Select age',
      'Expected an unselected child age field to prompt for an age'
    );
    return this.getGuestSelection();
  }

  async getGuestSelection() {
    const childCount = (await this.hotelPO.childrenCount.count())
      ? Number(await this.base.getText(this.hotelPO.childrenCount))
      : 0;
    const summary =
      (await this.base.getAttribute(this.hotelPO.guestsSummary, 'aria-label')) ||
      (await this.base.getText(this.hotelPO.guestsSummary));

    return {
      rooms: Number(await this.base.getText(this.hotelPO.roomsCount)),
      adults: Number(await this.base.getText(this.hotelPO.adultsCount)),
      children: childCount,
      ages: await this.hotelPO.childAgeInputs.evaluateAll((inputs) =>
        inputs.map((input) => input.value)
      ),
      summary,
    };
  }

  dateAfterDays(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async searchHotelsForCity(city, { checkIn, checkOut, adults = 2 } = {}) {
    await this.openHotelsHome();
    await this.selectCity(city);
    await this.selectDateRange(
      checkIn || this.dateAfterDays(7),
      checkOut || this.dateAfterDays(8)
    );
    await this.setAdultCount(adults);
    await this.base.clickLocator(this.hotelPO.searchHotelsButton);
    return this.verifyHotelResults(city);
  }

  async verifyHotelResults(city) {
    await this.base.waitForVisible(this.hotelPO.resultsHeading, 30000);
    const heading = await this.base.getText(this.hotelPO.resultsHeading);
    assert.match(heading, new RegExp(`Showing Properties in\\s+${city}`, 'i'));

    await this.base.waitForVisible(this.hotelPO.hotelCards.first(), 30000);
    const cardCount = await this.hotelPO.hotelCards.count();
    assert.ok(cardCount > 0, `Expected hotels to be listed for ${city}`);

    const firstCard = this.hotelPO.hotelCards.first();
    const hotelName = await firstCard.getByRole('heading', { level: 3 }).innerText();
    const cardText = await firstCard.innerText();
    assert.ok(hotelName.trim(), 'Expected a hotel name in the first result');
    assert.match(cardText, /₹\s*[\d,]+/, 'Expected a price in the first hotel result');
    assert.match(cardText, /Per night/i, 'Expected the price period to be shown');
    return { city, cardCount, hotelName: hotelName.trim(), cardText };
  }

  async verifyEarlierCheckoutDateIsBlocked(checkIn, earlierCheckOut) {
    await this.openHotelsHome();
    await this.selectCheckInDate(checkIn);
    await this.verifyEarlierDateRestartsCheckIn(checkIn, earlierCheckOut);
    assert.match(this.base.page.url(), /\/hotels\/?$/i);
  }
}

module.exports = HotelSearchAction;
