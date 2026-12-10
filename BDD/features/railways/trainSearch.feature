Feature: Train Ticket Search on redBus Railways
  As a traveler
  I want to search for trains between stations on redBus Railways
  So that I can view available trains for my journey

  Background:
    Given the user navigates to the redBus Railways page

  @Positive @TrainSearch
  Scenario: Search trains with a valid route and travel date
    When the user searches trains from "Pune" station "Pune Jn" to "Mumbai" station "Mumbai CST" for "Tomorrow"
    Then the search results URL should contain src "PUNE" and dst "CSMT" with train count

  @Negative @TrainSearch
  Scenario: Prevent searching when origin and destination stations are the same
    When the user searches trains from "Pune" station "Pune Jn" to "Pune" station "Pune Jn" without selecting date
    Then navigation to search results should be blocked

  @DataDriven @TrainSearch
  Scenario Outline: Search trains across multiple popular routes and dates
    When the user searches trains from "<FromCity>" station "<FromStation>" to "<ToCity>" station "<ToStation>" for "<DateChip>"
    Then the search results URL should contain src "<FromCode>" and dst "<ToCode>"

    Examples:
      | FromCity  | FromStation         | FromCode | ToCity    | ToStation      | ToCode | DateChip  |
      | Chennai   | MGR Chennai Central | MAS      | Bangalore | Bengaluru City | SBC    | Tomorrow  |
      | Bangalore | Bengaluru City      | SBC      | Mysuru    | Mysuru Jn      | MYS    | Day After |
      | Mumbai    | Mumbai CST          | CSMT     | Pune      | Pune Jn        | PUNE   | Tomorrow  |
