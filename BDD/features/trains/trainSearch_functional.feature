Feature: Train Booking - Functional Test Scenarios

  @functional_tc_01 @TS_TRAIN_001 @positive
  Scenario: Verify train search with valid source, destination, and journey date
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "12-12-2026"
    And the user clicks on the Search button
    Then available trains should be displayed for "Pune" to "Bengaluru" on "12-12-2026"

  @functional_tc_02 @TS_TRAIN_001 @negative
  Scenario: Verify that the application prevents searching when source and destination stations are the same
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Pune" in the To station field
    And the user selects the journey date "12-12-2026"
    And the user clicks on the Search button
    Then the search should not proceed and an error message should appear

  @functional_tc_09 @TS_TRAIN_001 @negative
  Scenario: Search trains without entering the destination station
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user selects the journey date "12-12-2026"
    And the user clicks on the Search button
    Then the search should not proceed and an error message should appear

  @functional_tc_33 @TS_TRAIN_001 @negative
  Scenario: Expired offers should not be shown on the Train tickets page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And I scroll down to the Exciting offers and discounts section
    But the expired offer "CHHATH" valid till "22 Nov" should not be displayed

  @functional_tc_10 @TS_TRAIN_001 @negative
  Scenario: Dates beyond 60 days IRCTC booking limit should be disabled in the calendar
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user opens the Date of Journey calendar
    And the user selects a future date beyond 60 days from the calendar
    And the user clicks on the Search button
    But dates beyond 60 days from today should be disabled before searching

  @functional_tc_04 @TS_TRAIN_002 @positive
  Scenario: Verify swapping source and destination stations
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user clicks on the swap stations button
    Then From and To stations should be swapped

  @functional_tc_05 @TS_TRAIN_002 @positive
  Scenario: Verify selecting Tomorrow quick date control
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects "Tomorrow" journey date option
    Then tomorrow's date should be selected in the journey date field

  @functional_tc_06 @TS_TRAIN_002 @positive
  Scenario: Verify selecting Day After quick date control
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects "Day After" journey date option
    Then day after tomorrow's date should be selected in the journey date field

  @functional_tc_07 @TS_TRAIN_002 @positive
  Scenario: Verify station autocomplete suggestions appear while typing
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user types "Pune" in the From station field
    Then matching station suggestions should be displayed

  @functional_tc_10_inv @TS_TRAIN_002 @negative
  Scenario: Verify handling of invalid station input
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "ABCXYZ" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user clicks on the Search button
    Then an invalid station message or no matching station should appear

  @functional_tc_11 @TS_TRAIN_003 @positive
  Scenario: Verify train results header count on search results page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    Then available train count in the header should be displayed

  @functional_tc_12 @TS_TRAIN_003 @positive
  Scenario: Verify train result card details are displayed
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    Then train card details like train name, timing, and availability should be visible

  @functional_tc_14 @TS_TRAIN_003 @positive
  Scenario: Verify filtering trains by AC 3 Tier (3A) class
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    And the user applies the "AC 3 Tier (3A)" filter
    Then filtered trains for "AC 3 Tier (3A)" should be shown

  @functional_tc_15 @TS_TRAIN_003 @positive
  Scenario: Verify filtering trains by Ladies quota
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    And the user applies the "Ladies quota" filter
    Then filtered trains for "Ladies quota" should be shown

  @functional_tc_19 @TS_TRAIN_003 @positive
  Scenario: Verify sorting trains by Duration
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    And the user sorts results by "Duration"
    Then train results should be sorted by duration

  @functional_tc_21 @TS_TRAIN_004 @positive
  Scenario: Verify PNR status tool is accessible on Trains page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects the "PNR status" tool
    Then the PNR status section should be displayed

  @functional_tc_24 @TS_TRAIN_004 @negative
  Scenario: Verify Check PNR status with empty input
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects the "Check PNR status" tool
    And the user submits empty input
    Then a validation message for PNR number should appear

  @functional_tc_25 @TS_TRAIN_004 @negative
  Scenario: Verify Check PNR status with invalid/incomplete PNR number
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects the "Check PNR status" tool
    And the user enters "123456789"
    And the user clicks check status
    Then an invalid PNR message should appear

  @functional_tc_27 @TS_TRAIN_004 @positive
  Scenario: Verify Live train status tool with train number
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects the "Live train status" tool
    And the user enters train number "11301"
    Then live train status details for "11301" should be displayed

  @functional_tc_29 @TS_TRAIN_004 @positive
  Scenario: Verify Train Schedule tool with train number
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user selects the "Train Schedule" tool
    And the user enters train number "11301"
    Then train schedule details for "11301" should be displayed

  @functional_tc_36 @TS_TRAIN_005 @positive
  Scenario: Verify Free Cancellation information on Trains page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user navigates to "Free Cancellation"
    Then "Free Cancellation" information should be displayed

  @functional_tc_41 @TS_TRAIN_005 @positive
  Scenario: Verify Train tickets section and navigation
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user navigates to "Train tickets"
    Then "Train tickets" details should be displayed

  @functional_tc_46 @TS_TRAIN_005 @positive
  Scenario: Verify Top Train Routes section on Trains page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user navigates to "Top Train Routes"
    Then "Top Train Routes" links should be visible

  @functional_tc_48 @TS_TRAIN_005 @positive
  Scenario: Verify FAQ section on Trains page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user navigates to "FAQ"
    Then "FAQ" section should be visible

  @functional_tc_49 @TS_TRAIN_005 @positive
  Scenario: Verify Values section on Trains page
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user navigates to "Values"
    Then "Values" section should be visible