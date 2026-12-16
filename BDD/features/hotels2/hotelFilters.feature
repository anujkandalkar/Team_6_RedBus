Feature: RedBus Hotel Search and Filters

  @HT_25 @BDD @Positive
  Scenario: Filter Pune hotel results to 4 stars and above
    Given the user has opened Pune hotel results
    When the user selects hotel ratings 4 stars and above
    Then only matching hotel results should be displayed

  @HT_26 @BDD @excel @data-driven @Parameterized
  Scenario Outline: Filter Pune hotel results using Excel rating data
    Given the user has opened Pune hotel results
    When the user selects the star rating loaded from Excel:
      | fileName             | sheetName    | cellRef   |
      | RedBus_TestData.xlsx | HotelFilters | <cellRef> |
    Then the displayed hotel results should match the Excel star rating

    Examples:
      | cellRef |
      | A2      |
      | A3      |
      | A4      |
