Feature: Order Food and Rail Madad Guest Utilities on redRail
  As a guest traveler on redBus Railways
  I want to access Order Food and Rail Madad utilities without logging in
  So that I can browse food options, track concerns, and switch portal languages

  @Positive @OrderFoodAndRailMadad
  Scenario: Redirect from redRail to Order Food and verify the hero UI
    Given the user navigates to the redBus Railways page
    When the user opens Order Food from redRail
    Then the IRCTC eCatering hero UI and Travel Advisory banner should be visible

  @Positive @OrderFoodAndRailMadad
  Scenario: Search food on IRCTC eCatering using the Biryani trending chip
    Given the user opens the IRCTC eCatering home page
    When the user opens the food search modal and selects "Biryani"
    Then restaurant results for "Biryani" should be displayed

  @Static @OrderFoodAndRailMadad
  Scenario: Verify below-the-fold sections on IRCTC eCatering
    Given the user opens the IRCTC eCatering home page
    Then the Group Booking, Popular Stations, and Vendor Registration sections should be visible

  @Positive @OrderFoodAndRailMadad
  Scenario: Redirect from redRail to Rail Madad and verify the header and Train tab
    Given the user navigates to the redBus Railways page
    When the user opens Rail Madad from redRail
    Then the Rail Madad helpline badge and default Train grievance heading should be visible

  @Positive @OrderFoodAndRailMadad
  Scenario: Switch to the Station tab on Rail Madad and verify dynamic form fields
    Given the user opens the Rail Madad home page
    When the user switches to the Station tab
    Then the Station Grievance Detail heading and file upload control should be visible

  @Positive @OrderFoodAndRailMadad
  Scenario: Submit a sample reference number on Track Your Concern
    Given the user opens the Rail Madad home page
    When the user opens Track Your Concern and submits reference number "RM2026000099"
    Then the Rail Madad page should respond cleanly without crashing

  @Positive @OrderFoodAndRailMadad
  Scenario: Toggle Rail Madad language to Hindi and reset the Suggestions form
    Given the user opens the Rail Madad home page
    Then the user can switch language to Hindi, return to English, and reset the Suggestions form
