Feature: Hotel Parameterized City Search

  Background:
    Given the user navigates to the redBus Hotels page

  @Parameterized @TC_21
  Scenario Outline: TC_21_SelectLocationParameterized
    When the user searches hotels in "<City>"
    Then the hotel search URL should contain city "<City>"

    Examples:
      | City      |
      | Mumbai    |
      | Delhi     |
      | Bangalore |
      | Goa       |
      | Kolkata   |
