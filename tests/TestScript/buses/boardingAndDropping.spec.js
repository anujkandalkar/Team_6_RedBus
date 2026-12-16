const { test } = require('@playwright/test');
const { BusSearchActions } = require('../../PageAction/buses/BusSearchActions');
const { SeatBookingActions } = require('../../PageAction/buses/SeatBookingActions');
const { BoardingDroppingActions } = require('../../PageAction/buses/BoardingAndDroppingActions');

async function openBoardingAndDroppingScreen(page) {
  const busSearch = new BusSearchActions(page);
  const seatBooking = new SeatBookingActions(page);
  const boardingDropping = new BoardingDroppingActions(page);

  await busSearch.openHomePage();
  await busSearch.enterFromCity('Pune');
  await busSearch.enterToCity('Mumbai');
  await busSearch.selectJourneyDate('20');
  await busSearch.clickSearchBuses();
  await busSearch.verifySearchResults('Pune', 'Mumbai');

  await seatBooking.openSeatLayout();
  await seatBooking.obj.availableSeats.first().click();

  await boardingDropping.clickSelectBoardingAndDroppingPoints();
  await boardingDropping.verifyBoardingDroppingScreenDisplayed();

  return boardingDropping;
}

test.describe('Boarding and Dropping Point Selection', () => {
  test('@210 Display available boarding points', async ({ page }) => {
    const boardingDropping = await openBoardingAndDroppingScreen(page);
    await boardingDropping.verifyAvailableBoardingPointsDisplayed();
  });

  test('@211 Change selected boarding point', async ({ page }) => {
    const boardingDropping = await openBoardingAndDroppingScreen(page);
    await boardingDropping.selectFirstBoardingPoint();
    await boardingDropping.changeToAnotherBoardingPoint();
  });

  test('@212 Continue after selecting both boarding and dropping points', async ({ page }) => {
    const boardingDropping = await openBoardingAndDroppingScreen(page);
    await boardingDropping.selectFirstBoardingPoint();
    await boardingDropping.selectDroppingPoint();
    await boardingDropping.clickFillPassengerDetailsIfPresent();
    await boardingDropping.verifyProceededToPassengerDetailsPage();
  });

  test('@213 Continue without selecting a dropping point', async ({ page }) => {
    const boardingDropping = await openBoardingAndDroppingScreen(page);
    await boardingDropping.selectFirstBoardingPoint();
    await boardingDropping.clickFillPassengerDetailsIfPresent();
    await boardingDropping.attemptContinueWithoutDroppingPoint();
    await boardingDropping.verifyDroppingPointValidationPrinted();
  });
});
