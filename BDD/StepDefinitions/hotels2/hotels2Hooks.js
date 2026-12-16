const { BeforeStep } = require('@cucumber/cucumber');
const { BasePage } = require('../../../tests/BaseClass/BasePage');
const HotelAction = require('../../../tests/PageAction/hotels2/HotelAction');

BeforeStep(function () {
  if (!this.hotelAction && this.page) {
    this.base = new BasePage(this.page);
    this.hotelAction = new HotelAction(this.base);
  }
});
