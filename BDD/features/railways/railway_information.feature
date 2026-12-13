Feature: Railway Information, Premium Tatkal, Railway Stations & Tatkal Booking on redRail
  As a traveler on redBus Railways
  I want to validate Premium Tatkal search validations, Railway Station train availability, and Tatkal Ticket Booking
  So that I can verify both negative edge cases and positive train availability flows

  @Negative @RailwayInfo @TC01
  Scenario: TC01 - Premium Tatkal search with identical source and destination navigates to No Trains found
    Given the user navigates to "https://www.redbus.in/railways" and scrolls to "redRail is featured on"
    When the user expands "Railway Information" dropdown and clicks "Premium Tatkal" to open "https://www.redbus.in/train-tickets/premium-tatkal-reservation"
    And the user selects "New Delhi" as both source and destination, checks the checkbox, and clicks "Search Trains"
    Then a validation popup stating "Source and destination cannot be same" should be displayed
    But the browser navigates to the search results page displaying "No Trains found"

  @Negative @RailwayInfo @TC02
  Scenario: TC02 - Premium Tatkal search without selecting the checkbox navigates to results page
    Given the user navigates to "https://www.redbus.in/railways" and scrolls to "redRail is featured on"
    When the user expands "Railway Information" dropdown and clicks "Premium Tatkal" to open "https://www.redbus.in/train-tickets/premium-tatkal-reservation"
    And the user selects source "Kalyan Jn" and destination "Pune Jn" without checking the checkbox and clicks "Search Trains"
    Then a validation popup prompting to select the checkbox should be displayed
    But the browser navigates directly to the train search results page without showing a popup

  @Positive @RailwayInfo @TC03
  Scenario: TC03 - Verify train availability for Patna Junction from Railway Stations
    Given the user navigates to "https://www.redbus.in/railways" and scrolls to "Railway Stations"
    When the user expands "Railway Stations" dropdown and clicks "Patna Junction" to open "https://www.redbus.in/trains/stations/patna-junction-pnbe"
    And the user clicks "Show availability" for train "12365" and selects date "16" from the calendar
    Then the train results page for "PNBE" to "RNC" should open and display available trains

  @Positive @RailwayInfo @TC04
  Scenario: TC04 - Verify train availability for Howrah Junction from Railway Stations
    Given the user navigates to "https://www.redbus.in/railways" and scrolls to "Railway Stations"
    When the user expands "Railway Stations" dropdown and clicks "Howrah Junction" to open "https://www.redbus.in/trains/stations/howrah-junction-hwh"
    And the user clicks "Show availability" for train "12863" and selects date "17" from the calendar
    Then the train results page for "HWH" to "YPR" should open and display available trains

  @DataDriven @RailwayInfo @TC05
  Scenario: TC05 - Data-driven Tatkal Ticket Booking search across 3 routes from JSON
    Given the user navigates to "https://www.redbus.in/railways" and scrolls to "Railway Information"
    When the user expands "Railway Information" dropdown, clicks "Tatkal Ticket Booking" to open "https://www.redbus.in/train-tickets/tatkal-reservation", and searches trains using JSON data for the following routes:
      | routeKey |
      | route1   |
      | route2   |
      | route3   |
    Then each Tatkal route search from JSON should load the corresponding search results page cleanly
