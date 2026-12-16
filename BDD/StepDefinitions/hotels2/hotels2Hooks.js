const { Before } = require('@cucumber/cucumber');
const { BasePage } = require('../../../tests/BaseClass/BasePage');
const HotelAction = require('../../../tests/PageAction/hotels2/HotelAction');

Before(function () {
  if (this.page) {
    this.base = new BasePage(this.page);
    this.hotelAction = new HotelAction(this.base);
  }
});
