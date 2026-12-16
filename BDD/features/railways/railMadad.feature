Feature: Rail Madad Guest Utilities on redRail
  As a guest traveler on redBus Railways
  I want to access Rail Madad utilities without logging in
  So that I can verify grievance tabs, OTP tracking, language switching, and form validations

  @Positive @RailMadad @131
  Scenario: Verify default Rail Madad home page header and Train tab
    Given the user navigates to the redBus Railways page
    When the user opens Rail Madad from redRail
    Then the Rail Madad helpline badge "139", default "TRAIN" tab, and "Grievance/Assistance Detail" heading should be visible

  @Positive @RailMadad @132
  Scenario: Switch to the Station tab and verify dynamic file upload control
    Given the user opens the Rail Madad home page
    When the user switches to the "STATION" tab
    Then the Station "Grievance/Assistance Detail" heading, file upload rule label, and file input element should be ready

  @Positive @RailMadad @133
  Scenario: Submit reference number on Track Your Concern and verify VALIDATE OTP modal
    Given the user opens the Rail Madad home page
    When the user opens "TRACK YOUR CONCERN" and submits reference number "RM2026000099"
    Then the "VALIDATE OTP" modal should open cleanly and close via the close button

  @Positive @RailMadad @134
  Scenario: Toggle portal language between Hindi and English
    Given the user opens the Rail Madad home page
    When the user switches the portal language to Hindi and verifies "रेलमदद" and "ट्रेन"
    Then switching the language back to "English" should restore the "TRAIN" tab

  @Positive @RailMadad @135
  Scenario: Select a suggestion category and reset the Suggestions form
    Given the user opens the Rail Madad home page
    When the user opens "SUGGESTIONS", selects "New Train", and clicks Reset
    Then the Suggestion dropdown should reset back to "--Select--"

  @Negative @RailMadad @136
  Scenario: Submit an empty reference number on Track Your Concern
    Given the user opens the Rail Madad home page
    When the user opens "TRACK YOUR CONCERN" and submits an empty reference number
    Then the native HTML5 validation message should appear and the "VALIDATE OTP" modal should remain hidden
