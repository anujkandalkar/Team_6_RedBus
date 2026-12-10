const { test } = require('@playwright/test');
const { IrctcAadhaarLinkActions } = require('../../PageAction/railways/IrctcAadhaarLinkActions');
const irctcAadhaarData = require('../../../test-data/railways/irctcAadhaarData.json');

test.describe('IRCTC Outbound Handoff - Booking Validation Data-Driven (TDD)', () => {
  for (const row of irctcAadhaarData.tc02OutboundMatrix) {
    test(`Validate IRCTC ticket search - ${row.expectedResult} (${row.date})`, async ({ page }) => {
      const aadhaarActions = new IrctcAadhaarLinkActions(page);

      await aadhaarActions.navigateToAadhaarGuide();
      await aadhaarActions.handoffToIrctcAndSelectEnglish();
      await aadhaarActions.fillAndSubmitIrctcBookTicket(row);
      await aadhaarActions.verifyIrctcSearchOutcome(row);
    });
  }
});
