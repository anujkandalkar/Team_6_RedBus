Feature: RedBus Hotel Booking and Payment

  @HT_20 @BDD @Positive
  Scenario: Select UPI as the hotel payment method
    Given the user is on the hotel guest details form
    When the user enters valid hotel guest details
    And the user proceeds to the hotel payment page
    And the user selects UPI as the payment method
    Then UPI should be displayed as the selected payment option
