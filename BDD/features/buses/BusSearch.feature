
@Buses
Feature: Bus Search

  @201 @TC_04 @Positive
  Scenario: Swap source and destination cities
    Given User is on RedBus home page
    When User enters "Pune" in From field
    And User enters "Delhi" in To field
    And User clicks Swap icon
    Then From should be "Delhi" and To should be "Pune"
    When User clicks Search buses
    Then Results should show route from "Delhi" to "Pune"

  @202 @TC_12 @Negative
  Scenario: Attempt to select a past journey date
    Given User is on RedBus home page
    When User enters "Pune" in From field
    And User enters "Mumbai" in To field
    And User opens the Date picker
    Then Past journey date should not be selectable

  @203 @TC_01 @Positive
  Scenario Outline: Search buses using valid source and destination
    Given User is on RedBus home page
    When User enters "<from>" in From field
    And User enters "<to>" in To field
    And User selects journey date "<date>"
    And User clicks Search buses
    Then Results should show route from "<from>" to "<to>"

    Examples:
      | from | to     | date |
      | Pune | Mumbai | 15   |
      | Pune | Delhi  | 20   |

  @204 @TC_10 @Negative
  Scenario: Search using identical source and destination
    Given User is on RedBus home page
    When User enters "Pune" in From field
    And User types "Pune" in To field
    Then Application should not offer "Pune" as the destination when it is also the source
