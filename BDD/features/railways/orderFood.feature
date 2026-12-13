Feature: Order Food on IRCTC eCatering from redBus Railways
  As a traveler on redBus Railways
  I want to browse food options, test group booking validations, and visit vendor registration
  So that I can verify IRCTC eCatering workflows end to end

  Background:
    Given the user navigates to the redBus Railways page

  @TC_FOOD_01 @OrderFood
  Scenario: Verify Invalid PNR error when ordering Biryani
    When the user opens IRCTC eCatering from Order Food
    And the user searches for "biryani" and selects Biryani in Food
    And the user enters dummy PNR "1234567890" and clicks SUBMIT
    Then the invalid PNR error message "Invalid PNR. Please enter a valid PNR" should be visible

  @TC_FOOD_02 @OrderFood
  Scenario: Verify PNR prompt when adding Pizza from Bhopal restaurant
    When the user opens IRCTC eCatering from Order Food
    And the user searches for "pizza" and selects Pizza in Food
    And the user selects the first restaurant under Bhopal
    And the user clicks ADD on the first food item
    Then the modal heading "PNR needed to add items" should be displayed

  @TC_FOOD_03 @OrderFood
  Scenario: Verify Group Booking validation errors using CSV data
    When the user opens IRCTC eCatering from Order Food
    Then the user validates Group Booking callback errors for all CSV datasets
      | dataset     | description                  |
      | Invalid PNR | PNR 1013 with 20 passengers  |
      | Passengers  | PNR 1013 with 2 passengers   |

  @TC_FOOD_04 @OrderFood
  Scenario: Verify PNR prompt when ordering via Important Stations (Nagpur)
    When the user opens IRCTC eCatering from Order Food
    And the user navigates to Nagpur from Important Stations and opens the first restaurant
    Then the modal heading "PNR needed to add items" should be displayed after clicking ADD

  @TC_FOOD_05 @OrderFood
  Scenario: Verify Register as a Restaurant Owner navigation URL
    When the user opens IRCTC eCatering from Order Food
    And the user clicks REGISTER NOW on the vendor registration banner
    Then the vendor signup page should open with heading "Sign Up as a Vendor"
