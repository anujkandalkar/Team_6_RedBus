
@Buses
Feature: Passenger Details Validation

  Background:
    Given User opens RedBus website
    When User searches buses from "Pune" to "Mumbai"
    And User clicks Search Buses
    And Available buses are displayed
    And User opens View Seats of any bus
    And User selects available seats for passengers
    And User clicks Select boarding and dropping points button
    Then Boarding and Dropping point selection screen should be displayed
    When User selects boarding and dropping points
    And User clicks Fill Passenger Details
    Then Passenger Details page should be displayed

  @214 @TC_51 @Positive @Static
  Scenario: Submit valid details for one passenger
    When User enters valid details for one passenger
    And User clicks Continue
    Then Passenger details should be accepted

  @215 @TC_52 @Positive @DDT
  Scenario: Submit valid details for multiple passengers
    When User enters passenger details from Excel for TC_52
    And User clicks Continue
    Then Passenger details should be accepted

  @216 @TC_53 @Negative @DDT
  Scenario: Submit incomplete details for multiple passengers
    When User enters passenger details from Excel for TC_53
    And User clicks Continue
    Then Mandatory passenger fields should be highlighted

  @217 @TC_54 @Parameterized
  Scenario Outline: Validate passenger age
    When User enters passenger age "<age>"
    And User clicks Continue
    Then Passenger age validation should be "<result>"

    Examples:
      | age | result |
      | 25  | accepted |
      | 0   | rejected |
      | -1  | rejected |
      | 121 | rejected |

  @218 @TC_55 @Negative @Static
  Scenario: Submit passenger details without mobile number
    When User enters passenger details without mobile number
    And User clicks Continue
    Then Mobile number validation should be displayed