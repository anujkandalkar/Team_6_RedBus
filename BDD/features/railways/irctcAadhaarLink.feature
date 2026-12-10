Feature: IRCTC Aadhaar Linking Guide and Outbound Booking
  As a traveler
  I want to view the IRCTC Aadhaar linking guide and continue to the IRCTC portal
  So that I can follow the instructions and search for trains on IRCTC

  @Positive @IrctcAadhaar
  Scenario: Watch the Aadhaar linking guide video and check the WhatsApp share option
    Given the user navigates to the redBus Railways page
    When the user opens the IRCTC Aadhaar link guide and verifies heading "Steps to link your IRCTC id with Aadhaar"
    Then the embedded YouTube video iframe should be visible
    When the user plays the embedded video for 3 seconds and pauses it
    Then the user opens the video Share modal and verifies the WhatsApp share option is visible

  @DataDriven @IrctcAadhaar
  Scenario Outline: Validate IRCTC ticket search behavior after outbound handoff
    Given the user is on the redRail IRCTC Aadhaar Link guide page
    When the user clicks Continue to link Aadhar and selects English on IRCTC
    And the user submits the IRCTC BOOK TICKET form from "<from>" to "<to>" on "<date>" with flexibleWithDate "<flexibleWithDate>"
    Then the IRCTC search outcome should match "<expectedResult>" for "<caseName>" and date "<date>"

    Examples:
      | caseName             | from | to   | date       | flexibleWithDate | expectedResult                           |
      | Wrong past date      | PUNE | MMCT | 01/01/2020 | true             | Show date error message                  |
      | Exact date search    | PUNE | MMCT | 15/12/2026 | false            | Search runs only for exact date 15/12/2026 |
      | Valid flexible search| PUNE | MMCT | 15/12/2026 | true             | Train list results page opens properly   |
