Feature: RedBus Hotel Details

  @HT_15 @BDD @Positive
  Scenario: Open details for a selected Pune hotel
    Given the user has searched hotels in "Pune"
    When the user opens the first hotel's details
    Then the selected hotel's details page should be displayed
