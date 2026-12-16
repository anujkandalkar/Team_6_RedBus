Feature: RedBus Hotel Search

  @TC_001 @Static
  Scenario: Verify Hotels option on homepage
    Given the user opens the RedBus homepage
    When the user opens the Hotels option
    Then the Hotels search page should be displayed

  @TC_002 @Parameterized @Positive
  Scenario Outline: Search hotels in multiple cities
    Given the user opens the Hotels search page
    When the user searches hotels in "<city>" for 2 adults
    Then hotel results with names and prices should be displayed for "<city>"

    Examples:
      | city     |
      | Pune     |
      | Mumbai   |
      | Delhi    |
      | Bangalore |

  @TC_003 @Positive
  Scenario: Search Pune hotels with valid dates and two adults
    Given the user opens the Hotels search page
    When the user searches hotels in "Pune" from "2026-12-20" to "2026-12-21" for 2 adults
    Then hotel results with names and prices should be displayed for "Pune"

  @TC_004 @Negative
  Scenario: Prevent an earlier date from becoming checkout
    Given the user opens the Hotels search page
    When the user selects check-in "2026-12-20"
    Then selecting an earlier date "2026-12-19" should restart check-in selection from "2026-12-20"

  @TC_005 @BDD @Positive
  Scenario: Complete a valid hotel search using BDD
    Given the user opens the Hotels search page
    When the user searches hotels in "Pune" from "2026-12-20" to "2026-12-21" for 2 adults
    Then hotel results with names and prices should be displayed for "Pune"

  @TC_006 @BDD @excel @data-driven @Parameterized
  Scenario Outline: Search hotel cities loaded from Excel
    Given the user opens the Hotels search page
    When the user searches hotels using this Excel data:
      | fileName             | sheetName   | cellRef   |
      | RedBus_TestData.xlsx | HotelSearch | <cellRef> |
    Then hotel results with names and prices should be displayed for the city loaded from Excel

    Examples:
      | cellRef |
      | A2      |
      | A3      |
      | A4      |
      | A5      |
