const { test, expect } = require('@playwright/test');

test('TC_14 - Verify Hotels page feature sections and options', async ({ page }) => {
  await page.goto('https://www.redbus.in/hotels');

  await expect(page.getByRole('heading', { name: 'Pocket friendly, Verified stays', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Location:/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Check in:/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Check out:/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Guests:/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Search hotels', exact: true })).toBeVisible();

  await expect(page.getByRole('region', { name: 'Flash Deals', exact: true })).toBeVisible();
  expect(await page.getByRole('button', { name: /per night/ }).count()).toBeGreaterThan(0);

  await expect(page.getByRole('heading', { name: 'The Budget Collection', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Under / })).toHaveCount(3);

  await expect(page.getByRole('heading', { name: 'Value Stays', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^(Hotels|Hostels|Homestays) -/ })).toHaveCount(3);

  await expect(page.getByRole('heading', { name: 'Top Hotel Brands', exact: true })).toBeVisible();
  for (const brand of ['OYO', 'Fab Hotels', 'Treebo', 'Bloom Rooms', 'goStops', 'The Hosteller']) {
    await expect(page.getByRole('button', { name: new RegExp(`^${brand} -`) })).toHaveCount(1);
  }

  const offers = page.getByRole('region', { name: 'Only on redBus', exact: true });
  await expect(offers.getByRole('link')).toHaveCount(3);
});