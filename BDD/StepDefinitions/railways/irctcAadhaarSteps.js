const { Given, When, Then } = require('@cucumber/cucumber');
const { IrctcAadhaarLinkActions } = require('../../../tests/PageAction/railways/IrctcAadhaarLinkActions');

Given('the user is on the redRail IRCTC Aadhaar Link guide page', async function () {
  this.aadhaarActions = new IrctcAadhaarLinkActions(this.page);
  await this.aadhaarActions.navigateToAadhaarGuide();
});

When('the user clicks Continue to link Aadhar and selects English on IRCTC', async function () {
  await this.aadhaarActions.handoffToIrctcAndSelectEnglish();
});

When(
  'the user submits the IRCTC BOOK TICKET form from {string} to {string} on {string} with flexibleWithDate {string}',
  async function (from, to, date, flexibleWithDate) {
    const stationMap = {
      PUNE: 'PUNE JN',
      MMCT: 'MUMBAI CENTRAL',
    };
    await this.aadhaarActions.fillAndSubmitIrctcBookTicket({
      from,
      fromStation: stationMap[from] || from,
      to,
      toStation: stationMap[to] || to,
      date,
      flexibleWithDate: flexibleWithDate === 'true',
    });
  }
);

Then(
  'the IRCTC search outcome should match {string} for {string} and date {string}',
  async function (expectedResult, testCase, date) {
    await this.aadhaarActions.verifyIrctcSearchOutcome({
      testCase,
      date,
      expectedResult,
    });
  }
);

When(
  'the user opens the IRCTC Aadhaar link guide and verifies heading {string}',
  async function (expectedHeading) {
    this.aadhaarActions = new IrctcAadhaarLinkActions(this.page);
    await this.aadhaarActions.openAadhaarLinkGuide(expectedHeading);
  }
);

Then('the embedded YouTube video iframe should be visible', async function () {
  await this.aadhaarActions.verifyYouTubeIframeVisible();
});

When('the user plays the embedded video for {int} seconds and pauses it', async function (seconds) {
  await this.aadhaarActions.playAndPauseEmbeddedVideo(seconds * 1000);
});

Then(
  'the user opens the video Share modal and verifies the WhatsApp share option is visible',
  async function () {
    await this.aadhaarActions.openShareAndVerifyWhatsApp();
  }
);
