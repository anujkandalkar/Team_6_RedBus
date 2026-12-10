Feature: Live Train Running Status on redBus Railways
  As a traveler
  I want to check live train running status and related information on redRail
  So that I can track my train in real time

  Background:
    Given the user navigates to the redBus Railways page

  @Positive @LiveTrainStatus
  Scenario: Enter a valid train number in the live train status search input
    When the user opens the Live train status tab
    And the user enters train number "12124" into the live status search input
    Then the live status search input should hold the value "12124"

  @Negative @LiveTrainStatus
  Scenario: Do not display valid train results for a non-existent train number
    When the user opens the Live train status tab
    And the user enters train number "00000" into the live status search input
    Then the train result "Deccan Queen" should not be displayed

  @DataDriven @LiveTrainStatus
  Scenario Outline: Enter multiple sample train numbers into the live status search input
    When the user opens the Live train status tab
    And the user enters train number "<trainNo>" into the live status search input
    Then the live status search input should hold the value "<trainNo>"

    Examples:
      | trainNo |
      | 12124   |
      | 11008   |

  @Static @LiveTrainStatus
  Scenario: Verify static live train running status text and FAQ heading on redRail
    Then the Live Train Running Status informational text and FAQ heading should be visible

  @Parameterized @LiveTrainStatus
  Scenario: Enter a parameterized train number into the live train status search input
    When the user opens the Live train status tab
    And the user enters the parameterized train number into the live status search input
    Then the live status search input should reflect the parameterized train number
