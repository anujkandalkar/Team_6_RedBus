const { Given } = require('@cucumber/cucumber');
const { BasePage } = require('../../tests/BaseClass/BasePage');

Given('the user navigates to the redBus Railways page', async function () {
  const basePage = new BasePage(this.page);
  await basePage.navigate('https://www.redbus.in/railways');
});
