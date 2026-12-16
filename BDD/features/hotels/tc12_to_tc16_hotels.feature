Feature: Hotel Search and Selection

  Background:
    Given the user navigates to the redBus Hotels page

  @Positive @TC_12
  Scenario: TC_12_SearchHotels_ByLocation_Positive
    When the user searches hotels in "Mumbai"
    Then the hotel search URL should contain city "Mumbai"

  @Positive @TC_13
  Scenario: TC_13_SelectCheckInAndCheckOutDates_Positive
    When the user selects a check-in date and check-out date

  @Positive @TC_14
  Scenario: TC_14_VerifyHotelsPageFeatureSections_Positive
    Then the Hotels page feature sections should be visible

  @Positive @TC_15
  Scenario: TC_15_ChangeRoomAndAdultOptions_Positive
    When the user changes the room and adult options

  @DataDriven @TC_16
  Scenario: TC_16_SearchHotels_MultipleLocations_DataDriven
    When the user searches hotels for each location in the following table
      | City      | ExpectedCity |
      | Mumbai    | Mumbai       |
      | Delhi     | Delhi        |
      | Bangalore | Bangalore    |