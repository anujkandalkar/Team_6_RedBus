
class BoardingDroppingObjects {
    constructor(page) {
        this.page = page;

        // Select Boarding and Dropping Button
        this.selectBoardingDroppingBtn = page.locator(
            'button[aria-label="Select boarding & dropping points"]'
        );

        // Boarding and Dropping Headings
        this.pointSelectionPopup = page.locator('#leaner-funnel-popup');
        this.boardingPointsHeading = this.pointSelectionPopup.locator(
            '[role="heading"][aria-label="Boarding points"]'
        );
        this.droppingPointsHeading = this.pointSelectionPopup.locator(
            '[role="heading"][aria-label="Dropping points"]'
        );

        // Selected Point Subheadings
        this.selectedBoardingSubheader = page.getByText('Select Boarding Point', { exact: true });
        this.selectedDroppingSubheader = page.getByText('Select Dropping Point', { exact: true });

        // Radio Button Locators
        this.allRadioInputs = this.pointSelectionPopup.locator('[role="radio"]');

        // Boarding and Dropping List Containers
        this.boardingListContainer = page.locator('xpath=//*[normalize-space()="Boarding points"]/following::div[1]').first();
        this.droppingListContainer = page.locator('xpath=//*[normalize-space()="Dropping points"]/following::div[1]').first();

        // Fill Passenger Details Button
        this.fillPassengerDetailsBtn = page.getByRole('button', {
            name: /Fill passenger details/i
        });

        // Passenger Info Tab
        this.passengerInfoTab = page.getByText('Passenger Info', { exact: true });

        // Passenger Details Page Locators
        this.passengerDetailsHeading = page.getByText('Passenger details', { exact: true });
        this.passengerNameInput = page.getByPlaceholder('Enter your Name').first();
    }

    // Select Boarding Point by Index
    boardingRadioByIndex(index) {
        return this.pointSelectionPopup
            .locator('[role="radio"][aria-label*="Boarding points"]')
            .nth(index);
    }

    // Select Dropping Point by Index
    droppingRadioByIndex(index) {
        return this.pointSelectionPopup
            .locator('[role="radio"][aria-label*="Dropping points"]')
            .nth(index);
    }
}

module.exports = { BoardingDroppingObjects };
