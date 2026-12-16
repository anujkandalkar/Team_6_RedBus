class HotelSearchPageObject {
  constructor(page) {
    this.page = page;
  }

  get hotelsNavigationLink() {
    return this.page.getByRole('link', { name: 'Hotels', exact: true }).first();
  }

  get locationSelector() {
    return this.page.getByRole('button', { name: /^Location:/ }).first();
  }

  get locationInput() {
    return this.page.getByRole('textbox', { name: 'City, area or hotel name' });
  }

  citySuggestion(city) {
    const escapedCity = city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page
      .getByRole('option', { name: new RegExp(`^${escapedCity}, city$`, 'i') })
      .first();
  }

  get checkInSelector() {
    return this.page.getByRole('button', { name: /^Check in:/i }).first();
  }

  get checkOutSelector() {
    return this.page.getByRole('button', { name: /^Check out:/i }).first();
  }

  get calendarDialog() {
    return this.page.getByRole('dialog', { name: 'Select check-in and check-out dates' });
  }

  dateOption(date) {
    const parsedDate = new Date(`${date}T12:00:00`);
    const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(parsedDate);
    const month = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(parsedDate);
    const day = parsedDate.getDate();
    const year = parsedDate.getFullYear();
    return this.page
      .getByRole('button', {
        name: new RegExp(`^${weekday}, ${month} ${day}, ${year}(?:,|$)`),
      })
      .first();
  }

  get nextMonthButton() {
    return this.page.getByRole('button', { name: /^Next month,/i }).first();
  }

  get guestsSelector() {
    return this.page.getByRole('button', { name: /^Guests:/i }).first();
  }

  get guestsDialog() {
    return this.page.getByRole('dialog', { name: 'Select number of rooms and guests' });
  }

  get adultsRow() {
    return this.guestsDialog.getByText('Adults', { exact: true }).locator('xpath=../..');
  }

  get roomsRow() {
    return this.guestsDialog.getByText('Rooms', { exact: true }).locator('xpath=../..');
  }

  get childrenRow() {
    return this.guestsDialog.getByText('Children', { exact: true }).locator('xpath=../..');
  }

  get roomsCount() {
    return this.roomsRow.locator('span[class*="count"]').first();
  }

  get adultsCount() {
    return this.adultsRow.locator('span[class*="count"]').first();
  }

  get childrenCount() {
    return this.childrenRow.locator('span[class*="count"]').first();
  }

  get childAgeInputs() {
    return this.guestsDialog.locator('input[readonly]');
  }

  childAgeInput(index) {
    return this.childAgeInputs.nth(index);
  }

  childAgeOption(age) {
    return this.page
      .locator('[role="option"], [role="button"], [class*="ageOption" i]')
      .filter({ hasText: new RegExp(`^${age}(?:\\s*years?)?$`, 'i') })
      .last();
  }

  get guestsSummary() {
    return this.guestsSelector;
  }

  get guestValidationMessage() {
    return this.page.getByText(/select.*child.*age|child.*age.*select/i).first();
  }

  get adultsStepButtons() {
    return this.adultsRow.getByRole('button');
  }

  get roomsStepButtons() {
    return this.roomsRow.getByRole('button');
  }

  get childrenStepButtons() {
    return this.childrenRow.getByRole('button');
  }

  get searchHotelsButton() {
    return this.page.getByRole('button', { name: 'Search hotels', exact: true }).first();
  }

  get resultsHeading() {
    return this.page.getByRole('heading', { name: /^Showing Properties in /i }).first();
  }

  get hotelCards() {
    return this.page.getByRole('button', { name: /Price\s*₹[\d,]+/i });
  }

  get validationMessages() {
    return this.page.locator(
      '[role="alert"], [class*="error"], [class*="Error"], [class*="invalid"], [class*="Invalid"]'
    );
  }
}

module.exports = HotelSearchPageObject;
