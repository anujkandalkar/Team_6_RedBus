Feature: Hotel Search - CSV Data-Driven Multiple Locations

  Background:
    Given the user navigates to the redBus Hotels page

  @DataDriven @TC_17
  Scenario Outline: TC_17_SearchHotels_CSVDataDriven
    When the user searches hotels in "<City>"
    Then the hotel search URL should contain city "<ExpectedCity>"

    Examples:
      | City      | ExpectedCity |
      | Mumbai    | Mumbai       |
      | Delhi     | Delhi        |
      | Bangalore | Bangalore    |
      | Goa       | Goa          |
      | Kolkata   | Kolkata      |
