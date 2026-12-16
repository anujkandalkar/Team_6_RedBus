Feature: Train Booking - Train Search & Journey Date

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

  @excel_param
  Scenario: Parameterized execution of TC_01 from Excel
    Given the RedBus website "https://www.redbus.in" is open
    When the user executes parameterized rows for "TC_01" from Excel
    Then all parameterized rows for "TC_01" should be verified

  @excel_param
  Scenario: Parameterized execution of TC_02 from Excel
    Given the RedBus website "https://www.redbus.in" is open
    When the user executes parameterized rows for "TC_02" from Excel
    Then all parameterized rows for "TC_02" should be verified

  @excel_param
  Scenario: Parameterized execution of TC_09 from Excel
    Given the RedBus website "https://www.redbus.in" is open
    When the user executes parameterized rows for "TC_09" from Excel
    Then all parameterized rows for "TC_09" should be verified

  @excel_param
  Scenario: Parameterized execution of TC_10 from Excel
    Given the RedBus website "https://www.redbus.in" is open
    When the user executes parameterized rows for "TC_10" from Excel
    Then all parameterized rows for "TC_10" should be verified

  @excel_param
  Scenario: Parameterized execution of TC_33 from Excel
    Given the RedBus website "https://www.redbus.in" is open
    When the user executes parameterized rows for "TC_33" from Excel
    Then all parameterized rows for "TC_33" should be verified

  @datatable
  Scenario: Data Table execution of TC_01 valid train search
    Given the RedBus website "https://www.redbus.in" is open
    When the user searches trains using the following data table:
      | FromStation | ToStation | JourneyDate |
      | Pune        | Bengaluru | 15-12-2026  |
      | Pune        | Mumbai    | 16-12-2026  |
    Then all data table search rows should be verified

  @datatable
  Scenario: Data Table execution of TC_02 same station validation
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates same station search using the following data table:
      | FromStation | ToStation | JourneyDate |
      | Pune        | Pune      | 15-12-2026  |
      | Bengaluru   | Bengaluru | 16-12-2026  |
    Then all data table search rows should be verified

  @datatable
  Scenario: Data Table execution of TC_09 missing destination station
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates missing destination search using the following data table:
      | FromStation | JourneyDate |
      | Pune        | 15-12-2026  |
      | Mumbai      | 16-12-2026  |
    Then all data table search rows should be verified

  @datatable
  Scenario: Data Table execution of TC_10 beyond 60 days booking limit
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates 60-day booking limit using the following data table:
      | FromStation | ToStation | DaysLimit |
      | Pune        | Bengaluru | 60        |
      | Mumbai      | Pune      | 60        |
    Then all data table search rows should be verified

  @datatable
  Scenario: Data Table execution of TC_33 expired offers check
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates expired offers using the following data table:
      | OfferCode | ValidTill |
      | CHHATH    | 22 Nov    |
      | DIWALI    | 05 Nov    |
    Then all data table search rows should be verified

  @TS_TRAIN_002
  Scenario: TS_TRAIN_002 - Station Selection & Quick Date Controls (5 Test Cases)
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_002 cases from data table:
      | CaseID     | FromStation | ToStation | Mode       |
      | TC_04      | Pune        | Bengaluru | Swap       |
      | TC_05      | Pune        | Bengaluru | Tomorrow   |
      | TC_06      | Pune        | Bengaluru | Day After  |
      | TC_07      | Pune        | Bengaluru | Suggestion |
      | TC_10_INV  | ABCXYZ      | Bengaluru | Invalid    |
    Then all 25 test cases should pass

  @TS_TRAIN_003
  Scenario: TS_TRAIN_003 - Train Results, Filters & Sorting (5 Test Cases)
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_003 cases from data table:
      | CaseID | FromStation | ToStation | Option         |
      | TC_11  | Pune        | Bengaluru | HeaderCount    |
      | TC_12  | Pune        | Bengaluru | CardDetails    |
      | TC_14  | Pune        | Bengaluru | AC 3 Tier (3A) |
      | TC_15  | Pune        | Bengaluru | Ladies quota   |
      | TC_19  | Pune        | Bengaluru | Duration       |
    Then all 25 test cases should pass

  @TS_TRAIN_004
  Scenario: TS_TRAIN_004 - PNR Status, Live Status & Railway Tools (5 Test Cases)
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_004 cases from data table:
      | CaseID | ToolName          | InputValue |
      | TC_21  | PNR status        |            |
      | TC_24  | Check PNR status  |            |
      | TC_25  | Check PNR status  | 123456789  |
      | TC_27  | Live train status | 11301      |
      | TC_29  | Train Schedule    | 11301      |
    Then all 25 test cases should pass

  @TS_TRAIN_005
  Scenario: TS_TRAIN_005 - Train Page Information, Banners & Navigation (5 Test Cases)
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_005 cases from data table:
      | CaseID | TargetLabel       |
      | TC_36  | Free Cancellation |
      | TC_41  | Train tickets     |
      | TC_46  | Top Train Routes  |
      | TC_48  | FAQ               |
      | TC_49  | Values            |
    Then all 25 test cases should pass