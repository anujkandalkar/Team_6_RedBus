
@Buses
Feature: RedBus Seat Booking

  Background:
    Given user is on RedBus website
    When user searches buses from "Pune" to "Mumbai"

  @205 @TC30
  Scenario: Display departure and arrival timings
    Then departure and arrival timings should be displayed

  @206 @TC31
  Scenario: Continue without selecting a seat
    Given user opens the seat layout
    When user attempts to continue without selecting any seat
    Then continuing should be blocked until a seat is selected

  @207 @TC32
  Scenario Outline: Filter buses by bus type
    When user selects bus type "<busType>"
    Then buses matching "<busType>" should be displayed

    Examples:
      | busType |
      | AC      |
      | Non-AC  |

  @208 @TC33
  Scenario Outline: Select seats from different decks
    Given user opens the seat layout
    When user selects the "<seatType>" seat "<seatNumber>"
    Then the selected seat should be highlighted

    Examples:
      | seatType | seatNumber |
      | Lower    | L1         |
      | Upper    | U1         |

  @209 @TC34
  Scenario: Check seat layout
    Given user opens the seat layout
    Then lower deck and upper deck should be displayed
    And available seats should be displayed
