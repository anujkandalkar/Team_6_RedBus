Feature: IRCTC Aadhaar Linking Guide and Outbound Booking
  As a traveler
  I want to view the IRCTC Aadhaar linking guide and continue to the IRCTC portal
  So that I can follow the instructions and search for trains on IRCTC

  @Positive @IrctcAadhaar
  Scenario: Watch the Aadhaar linking guide video and check the WhatsApp share option
    Given the user navigates to the redBus Railways page
    When the user opens the IRCTC Aadhaar link guide and verifies the heading from Excel
    Then the embedded YouTube video iframe should be visible
    When the user plays the embedded video for the configured duration and pauses it
    Then the user opens the video Share modal and verifies the WhatsApp share option is visible

  @DataDriven @IrctcAadhaar
  Scenario Outline: Validate IRCTC ticket search behavior for "<testCase>"
    Given the user is on the redRail IRCTC Aadhaar Link guide page
    When the user clicks Continue to link Aadhar and selects English on IRCTC
    And the user submits the IRCTC BOOK TICKET form using Excel row "<testCase>"
    Then the IRCTC search outcome should match the expected result for Excel row "<testCase>"

    Examples:
      | testCase                   |
      | TC_02_1_Wrong_Date         |
      | TC_02_2_Empty_Checkbox     |
      | TC_02_3_All_Correct_Data   |
      | TC_02_4_Chennai_To_Bengaluru |
      | TC_02_5_Delhi_To_Pune      |
