Feature: redBus Careers Open Roles Search, Filters & Darwinbox Application
  As a candidate visiting redBus Railways
  I want to search open roles, filter by department/location/experience, and apply via Darwinbox
  So that I can verify role counts and the application redirect flow

  Background:
    Given the user navigates from redBus Railways footer Careers link to Explore open roles

  @Careers @TC_Careers_01
  Scenario: TC_Careers_01 Search for Deputy Manager - Finance and verify 1 Open roles
    When the user searches for job keyword "Deputy Manager - Finance"
    Then the displayed open roles count should be "1 Open roles"

  @Careers @TC_Careers_02
  Scenario: TC_Careers_02 Filter by department Performance Marketing - Management and location Bangalore
    When the user filters jobs by department "Performance Marketing - Management" and location "Bangalore"
    Then the displayed open roles count should be "3 Open roles"

  @Careers @TC_Careers_03
  Scenario: TC_Careers_03 Filter by experience 4, apply on first role, and verify Darwinbox login redirect
    When the user filters jobs by experience from "4"
    And the user opens the first job role, clicks Apply, and clicks Apply Now on Darwinbox
    Then the user should be redirected to the Darwinbox login URL "https://gommt.darwinbox.in/ms/candidatev2/main/auth/login"

  @Careers @DataDriven @TC_Careers_04
  Scenario: TC_Careers_04 Data-driven validation of 5 job search keywords from JSON
    When the user searches all job keywords from careersData.json
    Then all job keyword search counts from careersData.json should match

  @Careers @DataDriven @TC_Careers_05
  Scenario: TC_Careers_05 Data-driven validation of 4 filter combinations from JSON
    When the user applies all filter combinations from careersData.json
    Then all filter combination counts from careersData.json should match
