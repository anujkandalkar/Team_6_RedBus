const { test } = require('@playwright/test');
const { IrctcAadhaarLinkActions } = require('../../PageAction/railways/IrctcAadhaarLinkActions');
const irctcAadhaarData = require('../../../test-data/railways/irctcAadhaarData.json');

test.describe('IRCTC Aadhaar Linking Guide - Video Playback & WhatsApp Share (TDD)', () => {
  test('Watch the Aadhaar linking guide video and check the WhatsApp share option', async ({ page }) => {
    const aadhaarActions = new IrctcAadhaarLinkActions(page);
    const data = irctcAadhaarData.tc01AadhaarGuide;

    await aadhaarActions.navigateToRailways();
    await aadhaarActions.openAadhaarLinkGuide(data.expectedHeading);
    await aadhaarActions.verifyYouTubeIframeVisible();
    await aadhaarActions.playAndPauseEmbeddedVideo(data.playDurationMs);
    await aadhaarActions.openShareAndVerifyWhatsApp();
  });
});
