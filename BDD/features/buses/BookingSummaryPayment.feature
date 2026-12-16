
@Buses
Feature: Booking Summary and Payment Validation

  Background:
    Given User opens RedBus website
    When User searches buses from "Pune" to "Mumbai"
    And User clicks Search Buses
    And Available buses are displayed
    And User opens View Seats of any bus
    And User selects an available seat
    And User clicks Select boarding and dropping points button
    Then Boarding and Dropping point selection screen should be displayed
    When User selects boarding and dropping points
    And User clicks Fill Passenger Details
    Then Passenger Details page should be displayed
    When User enters valid details for one passenger
    And User clicks Continue
    Then Passenger details should be accepted
    And Booking Summary and Payment page should be displayed

  @219 @TC_61 @Positive @Static
  Scenario: Verify Booking Summary and Fare Breakup details
    Then Fare breakup should display Base Fare, GST, redDeal discount, and Total Payable
    And Trip summary should display operator, boarding, dropping, and passenger details

  @220 @TC_62 @Negative @Static
  Scenario: Apply an invalid coupon code on Payment page
    When User expands coupon section and enters invalid coupon "INVALID99"
    And User clicks Apply coupon button
    Then Coupon error message should be displayed

  @221 @TC_63 @DDT @Excel
  Scenario: Validate multiple coupon codes from Excel sheet
    When User tests coupon codes from Excel for TC_63
    Then Coupon validation result should match expected Excel data

  @222 @TC_64 @Parameterized
  Scenario Outline: Validate Gift Card code and PIN inputs
    When User opens Gift Card redemption modal
    And User enters gift card code "<cardCode>" and PIN "<pin>"
    And User clicks Redeem gift card button
    Then Gift card redemption should be "<status>"

    Examples:
      | cardCode         | pin    | status   |
      | 1234567890123456 | 123456 | accepted |
      | INVALIDCARD      | 0000   | rejected |
      |                  |        | rejected |

  @223 @TC_65 @DDT @Excel @Negative
  Scenario: Validate Credit or Debit Card fields using Excel data
    When User opens Add Credit or Debit Card form
    And User enters card details from Excel for TC_65
    And User validates the card form
    Then Card validation errors should be displayed
    And Payment should not be submitted
