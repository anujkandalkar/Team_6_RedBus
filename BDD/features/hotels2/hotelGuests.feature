Feature: Hotel rooms and guests

  @HT_10 @BDD @Positive
  Scenario: Increase the number of hotel rooms
    Given the hotel guest selector is open
    When the user increases the room count to 2
    Then the selected room count should be 2
