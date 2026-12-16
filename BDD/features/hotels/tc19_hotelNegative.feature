Feature: Hotel Negative Scenarios

  Background:
    Given the user navigates to the redBus Hotels page

  @Negative @TC_19
  Scenario: TC_19_01_UnknownLocation
    When the user enters unknown hotel location "NoSuchHotelCity999"
    Then no matching hotel location option should be displayed

  @Negative @TC_19
  Scenario: TC_19_02_PastDatesUnavailable
    When the user opens the hotel check-in calendar
    Then yesterday should be unavailable

  @Negative @TC_19
  Scenario: TC_19_03_RoomCountCannotGoBelowOne
    When the user opens the hotel guest selector
    Then the room count cannot go below one

  @Negative @TC_19
  Scenario: TC_19_04_AdultCountCannotGoBelowOne
    When the user opens the hotel guest selector
    Then the adult count cannot go below one

  @Negative @TC_19
  Scenario: TC_19_05_SameDayRangeIsBlocked
    When the user tries to select the same hotel check-in and check-out day
    Then the zero-night stay should not complete
