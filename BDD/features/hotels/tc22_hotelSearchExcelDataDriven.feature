Feature: Hotel Search - Excel Data-Driven Multiple Locations

  @DataDriven @TC_22
  Scenario: TC_22_SearchHotels_ExcelDataDriven
    Given the user navigates to the redBus Hotels page
    And the hotel test data workbook is "test-data/hotels/hotelSearchData.xlsx"
    When the user searches hotels for every location in the Excel workbook
