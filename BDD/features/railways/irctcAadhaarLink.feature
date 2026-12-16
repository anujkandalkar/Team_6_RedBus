Feature: IRCTC Aadhaar Linking Guide and Outbound Booking
  As a traveler
  I want to view the IRCTC Aadhaar linking guide and continue to the IRCTC portal
  So that I can follow the instructions and search for trains on IRCTC

  @Positive @IrctcAadhaar @111
  Scenario: Watch the Aadhaar linking guide video for 2 seconds and pause it
    Given the user navigates to the redBus Railways page
    When the user opens the IRCTC Aadhaar link guide and verifies the heading from Excel
    Then the embedded YouTube video iframe should be visible
    When the user plays the embedded video for 2 seconds and pauses it

  @DataDriven @IrctcAadhaar @112
  Scenario: Validate IRCTC ticket search across multiple Excel files, sheets, and cell references
    Given the user is on the redRail IRCTC Aadhaar Link guide page
    When the user clicks Continue to link Aadhar and selects English on IRCTC
    And the user submits and verifies the IRCTC BOOK TICKET form using dynamic Excel DataTable:
      | excelFile                   | sheetName      | cellRef |
      | irctcAadhaarData.xlsx       | OutboundMatrix | A6      |
      | irctcAadhaarData.xlsx       | Sheet1         | A3      |
      | irctcDynamicSearchData.xlsx | MorningRoutes  | A4      |
      | irctcDynamicSearchData.xlsx | EveningRoutes  | A5      |
    Then all dynamic Excel IRCTC search outcomes should pass

  @IrctcAadhaar @Negative @BlankDestination @113
  Scenario: TC_02_6 Validate IRCTC search error when destination is left blank
    Given the user is on the redRail IRCTC Aadhaar Link guide page
    When the user clicks Continue to link Aadhar and selects English on IRCTC
    And the user enters "PUNE" in the From station field and leaves the To station field blank
    And the user clicks the IRCTC Search Trains button
    Then the IRCTC validation popup should display "Please submit correct input" and close

  @IrctcAadhaar @Negative @SameSourceDestination @114
  Scenario: TC_02_7 Validate IRCTC search error when source and destination are identical
    Given the user is on the redRail IRCTC Aadhaar Link guide page
    When the user clicks Continue to link Aadhar and selects English on IRCTC
    And the user enters "PUNE" in both the From and To station fields
    And the user clicks the IRCTC Search Trains button
    Then the IRCTC validation popup should display "Origin and destination can't be same." and close

  @IrctcAadhaar @Negative @AllBlank @115
  Scenario: TC_02_8 Validate IRCTC search error when both source and destination are blank
    Given the user is on the redRail IRCTC Aadhaar Link guide page
    When the user clicks Continue to link Aadhar and selects English on IRCTC
    And the user leaves both the From and To station fields blank
    And the user clicks the IRCTC Search Trains button
    Then the IRCTC validation popup should display "Please submit correct input" and close