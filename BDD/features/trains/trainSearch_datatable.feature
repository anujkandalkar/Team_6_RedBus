Feature: Train Booking - Data Table Execution

  @datatable @TS_TRAIN_001
  Scenario: Data Table execution of TC_01 valid train search
    Given the RedBus website "https://www.redbus.in" is open
    When the user searches trains using the following data table:
      | FromStation | ToStation | JourneyDate |
      | Pune        | Bengaluru | 15-12-2026  |
      | Pune        | Mumbai    | 16-12-2026  |
    Then all data table search rows should be verified

  @datatable @TS_TRAIN_001
  Scenario: Data Table execution of TC_02 same station validation
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates same station search using the following data table:
      | FromStation | ToStation | JourneyDate |
      | Pune        | Pune      | 15-12-2026  |
      | Bengaluru   | Bengaluru | 16-12-2026  |
    Then all data table search rows should be verified

  @datatable @TS_TRAIN_001
  Scenario: Data Table execution of TC_09 missing destination station
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates missing destination search using the following data table:
      | FromStation | JourneyDate |
      | Pune        | 15-12-2026  |
      | Mumbai      | 16-12-2026  |
    Then all data table search rows should be verified

  @datatable @TS_TRAIN_001
  Scenario: Data Table execution of TC_10 beyond 60 days booking limit
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates 60-day booking limit using the following data table:
      | FromStation | ToStation | DaysLimit |
      | Pune        | Bengaluru | 60        |
      | Mumbai      | Pune      | 60        |
    Then all data table search rows should be verified

  @datatable @TS_TRAIN_001
  Scenario: Data Table execution of TC_33 expired offers check
    Given the RedBus website "https://www.redbus.in" is open
    When the user validates expired offers using the following data table:
      | OfferCode | ValidTill |
      | CHHATH    | 22 Nov    |
      | DIWALI    | 05 Nov    |
    Then all data table search rows should be verified

  @datatable @TS_TRAIN_002
  Scenario: Data Table execution of TS_TRAIN_002 station and quick date controls
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_002 cases from data table:
      | CaseID     | FromStation | ToStation | Mode       |
      | TC_04      | Pune        | Bengaluru | Swap       |
      | TC_05      | Pune        | Bengaluru | Tomorrow   |
      | TC_06      | Pune        | Bengaluru | Day After  |
      | TC_07      | Pune        | Bengaluru | Suggestion |
      | TC_10_INV  | ABCXYZ      | Bengaluru | Invalid    |
    Then all TS_TRAIN_002 data table rows should be verified

  @datatable @TS_TRAIN_003
  Scenario: Data Table execution of TS_TRAIN_003 results, filters and sorting
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_003 cases from data table:
      | CaseID | FromStation | ToStation | Option         |
      | TC_11  | Pune        | Bengaluru | HeaderCount    |
      | TC_12  | Pune        | Bengaluru | CardDetails    |
      | TC_14  | Pune        | Bengaluru | AC 3 Tier (3A) |
      | TC_15  | Pune        | Bengaluru | Ladies quota   |
      | TC_19  | Pune        | Bengaluru | Duration       |
    Then all TS_TRAIN_003 data table rows should be verified

  @datatable @TS_TRAIN_004
  Scenario: Data Table execution of TS_TRAIN_004 PNR, live status and tools
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_004 cases from data table:
      | CaseID | ToolName          | InputValue |
      | TC_21  | PNR status        |            |
      | TC_24  | Check PNR status  |            |
      | TC_25  | Check PNR status  | 123456789  |
      | TC_27  | Live train status | 11301      |
      | TC_29  | Train Schedule    | 11301      |
    Then all TS_TRAIN_004 data table rows should be verified

  @datatable @TS_TRAIN_005
  Scenario: Data Table execution of TS_TRAIN_005 page info, banners and navigation
    Given the RedBus website "https://www.redbus.in" is open
    When the user runs TS_TRAIN_005 cases from data table:
      | CaseID | TargetLabel       |
      | TC_36  | Free Cancellation |
      | TC_41  | Train tickets     |
      | TC_46  | Top Train Routes  |
      | TC_48  | FAQ               |
      | TC_49  | Values            |
    Then all TS_TRAIN_005 data table rows should be verified