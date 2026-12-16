
const { expect } = require('@playwright/test');
const { BoardingDroppingObjects } = require('../../PageObject/buses/BoardingAndDroppingObjects');

class BoardingDroppingActions {
    constructor(page) {
        this.page = page;
        this.obj = new BoardingDroppingObjects(page);
    }

    // Open Boarding and Dropping Selection Screen
    async clickSelectBoardingAndDroppingPoints() {
        await this.obj.selectBoardingDroppingBtn.click();
        await expect(this.page).toHaveURL(/step=BPDP/i, { timeout: 10000 });

        console.log('Boarding and Dropping Selection Screen Opened');
    }

    async verifyBoardingDroppingScreenDisplayed() {
        await expect(this.obj.boardingPointsHeading).toBeVisible();
        await expect(this.obj.droppingPointsHeading).toBeVisible();

        console.log('Boarding and Dropping Sections Displayed Successfully');
    }

    // TC_30: Display Available Boarding Points
    async verifyAvailableBoardingPointsDisplayed() {
        await expect(this.obj.boardingPointsHeading).toBeVisible();

        const count = await this.obj.allRadioInputs.count();
        expect(count).toBeGreaterThan(0);

        await expect(this.obj.boardingRadioByIndex(0)).toBeVisible();

        console.log(`Available Boarding and Dropping Options Found: ${count}`);
    }

    // TC_33: Select and Change Boarding Point
    async selectFirstBoardingPoint() {
        const firstBoarding = this.obj.boardingRadioByIndex(0);

        await firstBoarding.click();
        await expect(firstBoarding).toBeChecked();

        console.log('First Boarding Point Selected Successfully');
    }

    async changeToAnotherBoardingPoint() {
        const firstBoarding = this.obj.boardingRadioByIndex(0);
        const secondBoarding = this.obj.boardingRadioByIndex(1);

        await secondBoarding.click();

        await expect(secondBoarding).toBeChecked();
        await expect(firstBoarding).not.toBeChecked();

        console.log('Boarding Point Changed Successfully');
    }

    // TC_34: Select Dropping Point and Proceed
    async selectDroppingPoint() {
        const firstDropping = this.obj.droppingRadioByIndex(0);

        await firstDropping.click();
        await expect(this.page).toHaveURL(/step=CI/i, { timeout: 10000 });

        console.log('Dropping Point Selected and Passenger Details Opened');
    }

    async clickFillPassengerDetailsIfPresent() {
        const isVisible = await this.obj.fillPassengerDetailsBtn.isVisible().catch(() => false);

        if (isVisible) {
            await this.obj.fillPassengerDetailsBtn.click();
            console.log('Fill Passenger Details Button Clicked');
        } else {
            console.log('Passenger Details Button Not Displayed');
        }
    }

    async verifyProceededToPassengerDetailsPage() {
        await expect(this.page).toHaveURL(/step=CI/i, { timeout: 10000 });
        await expect(this.obj.passengerDetailsHeading).toBeVisible();
        await expect(this.obj.passengerNameInput).toBeVisible();

        console.log('Navigated to Passenger Details Page Successfully');
    }

    // TC_36: Continue Without Selecting Dropping Point
    async attemptContinueWithoutDroppingPoint() {
        await expect(this.obj.selectedDroppingSubheader).toBeVisible();

        const isVisible = await this.obj.fillPassengerDetailsBtn.isVisible().catch(() => false);

        if (isVisible) {
            await this.obj.fillPassengerDetailsBtn.click();
            console.log('Fill Passenger Details Button Clicked Without Dropping Point');
        } else {
            console.log('Validation: Dropping Point Not Selected. Passenger Details Button Is Hidden');
        }
    }

    async verifyDroppingPointValidationPrinted() {
        await expect(this.page).toHaveURL(/step=BPDP/i);
        await expect(this.obj.selectedDroppingSubheader).toBeVisible();

        console.log('Negative Test Passed: User Cannot Proceed Without Dropping Point');
    }
}

module.exports = { BoardingDroppingActions };
