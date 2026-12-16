Feature: Hotel Static UI Scenarios

  Background:
    Given the user navigates to the redBus Hotels page

  @Static @TC_20
  Scenario: TC_20_01_MainHotelsHeadingVisible
    Then the main Hotels heading should be visible

  @Static @TC_20
  Scenario: TC_20_02_SearchFormControlsVisible
    Then the Hotels search form controls should be visible

  @Static @TC_20
  Scenario: TC_20_03_FlashDealsDisplayed
    Then the Flash Deals section and hotel cards should be visible

  @Static @TC_20
  Scenario: TC_20_04_CollectionsDisplayed
    Then the Budget Collection and Value Stays sections should be visible

  @Static @TC_20
  Scenario: TC_20_05_BrandsAndOffersDisplayed
    Then the hotel brands and exclusive offers should be visible
