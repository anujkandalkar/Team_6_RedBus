Feature: Hotel Positive Scenarios

  Background:
    Given the user navigates to the redBus Hotels page

  @Positive @TC_18
  Scenario: TC_18_01_HotelsLandingPageOpens
    Then the Hotels page feature sections should be visible

  @Positive @TC_18
  Scenario: TC_18_02_SelectMumbaiLocation
    When the user searches hotels in "Mumbai"
    Then the hotel location should show "Mumbai"

  @Positive @TC_18
  Scenario: TC_18_03_SelectFutureDateRange
    When the user selects a check-in date and check-out date
    Then the future date range should be selected

  @Positive @TC_18
  Scenario: TC_18_04_IncreaseRoomAndAdultCounts
    When the user changes the room and adult options
    Then the room and adult counts should increase

  @Positive @TC_18
  Scenario: TC_18_05_SearchHotelsInMumbai
    When the user searches hotels in "Mumbai"
    Then the hotel search URL should contain city "Mumbai"
