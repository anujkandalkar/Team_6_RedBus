
@Buses
Feature: Boarding and Dropping Point Selection

  Background:
    Given User opens RedBus website
    When User searches buses from "Pune" to "Mumbai"
    And User clicks Search Buses
    And Available buses are displayed
    And User opens View Seats of any bus
    And User selects an available seat
    And User clicks Select boarding and dropping points button
    Then Boarding and Dropping point selection screen should be displayed

  @210 @TC_30 @Positive
  Scenario: Display available boarding points
    Then Available boarding points should be displayed

  @211 @TC_33 @Positive
  Scenario: Change selected boarding point
    When User selects a boarding point
    And User changes it to another available boarding point
    Then Newly selected boarding point should be highlighted

  @212 @TC_34 @Positive
  Scenario: Continue after selecting both boarding and dropping points
    When User selects a boarding point
    And User selects a dropping point
    And User clicks Fill passenger details
    Then User should proceed to Passenger Details page

  @213 @TC_36 @Negative
  Scenario: Continue without selecting a dropping point
    When User selects only a boarding point
    And User leaves dropping point blank
    And User clicks Fill passenger details
    Then Validation message for dropping point should be printed in console