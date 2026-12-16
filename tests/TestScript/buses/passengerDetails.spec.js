const { test, expect } = require('@playwright/test');
const { BusSearchActions } = require('../../PageAction/buses/BusSearchActions');
const { SeatBookingActions } = require('../../PageAction/buses/SeatBookingActions');
const { BoardingDroppingActions } = require('../../PageAction/buses/BoardingAndDroppingActions');
const {
  PassengerDetailsActions,
  getPassengerExcelData,
} = require('../../PageAction/buses/PassengerDetailsActions');

const ageCases = [
  { age: '25', result: 'accepted' },
  { age: '0', result: 'rejected' },
  { age: '-1', result: 'rejected' },
  { age: '121', result: 'rejected' },
];

async function navigateToPassengerDetails(page, seatCount = 1) {
  const busSearch = new BusSearchActions(page);
  const seatBooking = new SeatBookingActions(page);
  const boardingDropping = new BoardingDroppingActions(page);
  const passengerDetails = new PassengerDetailsActions(page);

  await busSearch.openHomePage();
  await busSearch.enterFromCity('Pune');
  await busSearch.enterToCity('Mumbai');
  await busSearch.selectJourneyDate('20');
  await busSearch.clickSearchBuses();
  await busSearch.verifySearchResults('Pune', 'Mumbai');

  await seatBooking.openSeatLayout();
  await seatBooking.selectAvailableSeats(seatCount);

  await boardingDropping.clickSelectBoardingAndDroppingPoints();
  await boardingDropping.verifyBoardingDroppingScreenDisplayed();
  await boardingDropping.selectFirstBoardingPoint();
  await boardingDropping.selectDroppingPoint();
  await boardingDropping.clickFillPassengerDetailsIfPresent();

  await expect(passengerDetails.obj.passengerNameInput(0)).toBeVisible();
  return passengerDetails;
}

test.describe('Passenger Details Validation', () => {
  test('@214 Submit valid details for one passenger', async ({ page }) => {
    const passengerDetails = await navigateToPassengerDetails(page, 1);
    await passengerDetails.enterValidSinglePassengerDetails();
    await passengerDetails.clickContinue();
    await passengerDetails.verifyPassengerDetailsAccepted();
  });

  test('@215 Submit valid details for multiple passengers', async ({ page }) => {
    const seatCount = getPassengerExcelData('TC_52').length;
    const passengerDetails = await navigateToPassengerDetails(page, seatCount);
    await passengerDetails.enterPassengerDetailsFromExcel('TC_52');
    await passengerDetails.clickContinue();
    await passengerDetails.verifyPassengerDetailsAccepted();
  });

  test('@216 Submit incomplete details for multiple passengers', async ({ page }) => {
    const seatCount = getPassengerExcelData('TC_53').length;
    const passengerDetails = await navigateToPassengerDetails(page, seatCount);
    await passengerDetails.enterPassengerDetailsFromExcel('TC_53');
    await passengerDetails.clickContinue();
    await passengerDetails.verifyMandatoryFieldsHighlighted();
  });

  for (const { age, result } of ageCases) {
    test(`@217 Validate passenger age (${age} -> ${result})`, async ({ page }) => {
      const passengerDetails = await navigateToPassengerDetails(page, 1);
      await passengerDetails.enterPassengerAge(age);
      await passengerDetails.clickContinue();
      await passengerDetails.verifyAgeValidationResult(result);
    });
  }

  test('@218 Submit passenger details without mobile number', async ({ page }) => {
    const passengerDetails = await navigateToPassengerDetails(page, 1);
    await passengerDetails.enterDetailsWithoutMobileNumber();
    await passengerDetails.clickContinue();
    await passengerDetails.verifyMobileValidationDisplayed();
  });
});
