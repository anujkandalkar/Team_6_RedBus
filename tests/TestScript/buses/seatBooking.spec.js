const { test } = require('@playwright/test');
const { SeatBookingActions } = require('../../PageAction/buses/SeatBookingActions');

const busTypes = ['AC', 'Non-AC'];
const deckSeats = [
  { seatType: 'Lower', seatNumber: 'L1' },
  { seatType: 'Upper', seatNumber: 'U1' },
];

async function searchPuneToMumbai(page) {
  const seatBooking = new SeatBookingActions(page);
  await page.goto('https://www.redbus.in', { waitUntil: 'domcontentloaded' });
  await seatBooking.searchBuses('Pune', 'Mumbai');
  return seatBooking;
}

test.describe('RedBus Seat Booking', () => {
  test('@205 Display departure and arrival timings', async ({ page }) => {
    const seatBooking = await searchPuneToMumbai(page);
    await seatBooking.verifyDepartureAndArrivalTimings();
  });

  test('@206 Continue without selecting a seat', async ({ page }) => {
    const seatBooking = await searchPuneToMumbai(page);
    await seatBooking.openSeatLayout();
    await seatBooking.attemptContinueWithoutSeat();
    await seatBooking.verifyContinueIsBlocked();
  });

  for (const busType of busTypes) {
    test(`@207 Filter buses by bus type (${busType})`, async ({ page }) => {
      const seatBooking = await searchPuneToMumbai(page);
      await seatBooking.selectBusTypeFilter(busType);
      await seatBooking.verifyFilteredBusesDisplayed(busType);
    });
  }

  for (const { seatType, seatNumber } of deckSeats) {
    test(`@208 Select seats from different decks (${seatType} - ${seatNumber})`, async ({ page }) => {
      const seatBooking = await searchPuneToMumbai(page);
      await seatBooking.openSeatLayout();
      await seatBooking.selectDeckSeat(seatType, seatNumber);
      await seatBooking.verifySelectedSeatHighlighted();
    });
  }

  test('@209 Check seat layout', async ({ page }) => {
    const seatBooking = await searchPuneToMumbai(page);
    await seatBooking.openSeatLayout();
    await seatBooking.verifyDecksAndAvailableSeats();
  });
});
