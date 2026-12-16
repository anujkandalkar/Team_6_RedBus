Feature: Train Search Access, Filters and Validation

  @filtered_run @positive @train-search @data-driven @excel @parameterized
  Scenario: User can search trains dynamically from Excel file, sheet, and cell reference
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    Then executing train search from Excel cells in the data table should validate results
      | fileName                      | sheetName | cellRef |
      | Parameterized_Data_Part1.xlsx | Sheet1    | A2      |
      | Parameterized_Data_Part1.xlsx | Sheet1    | A3      |
      | Parameterized_Data_Part2.xlsx | Sheet1    | A2      |

  @filtered_run @positive @train-search
  Scenario: Valid source, destination, and journey date displays available trains
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Bengaluru" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    Then available trains should be displayed for "Pune" to "Bengaluru" on "15-12-2026"

  @filtered_run @negative @train-search @parameterized
  Scenario: Same source and destination stations do not proceed with train search
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user enters "Pune" in the To station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    Then the search should not proceed and an error message should appear

  @filtered_run @negative @train-search @parameterized
  Scenario: Missing destination station prevents train search
    Given the RedBus website "https://www.redbus.in" is open
    When the user navigates to the Trains booking section
    And the user enters "Pune" in the From station field
    And the user selects the journey date "15-12-2026"
    And the user clicks on the Search button
    Then the search should not proceed and an error message should appear