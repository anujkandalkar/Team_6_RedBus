# Team 6 — redBus End-to-End Automation Framework

A unified **BDD (Cucumber.js)** and **TDD (`@playwright/test`)** automation framework for **[redBus](https://www.redbus.in)**, built with JavaScript and the **Page Object Model (POM)**. The suite covers **5 core modules** (**Buses**, **Hotels**, **Hotels2**, **Railways**, and **Trains**) with **25 BDD feature files (166 scenarios)** and **27 TDD Playwright specs (438 cross-browser tests)**.

---

## Quick Access — Reports & Test Documentation

### 1. Extent HTML Dashboards (`extent-report/`)

| Scope | Clickable Shortcut | PowerShell Quick Open |
| :--- | :--- | :--- |
| **All Modules (Common)** | [extent-report/common/ExtentReport.html](extent-report/common/ExtentReport.html) | `Start-Process extent-report\common\ExtentReport.html` |
| **Failed Scenarios Only** | [extent-report/failed/ExtentReport_failed.html](extent-report/failed/ExtentReport_failed.html) | `Start-Process extent-report\failed\ExtentReport_failed.html` |
| **Buses Module** | [extent-report/buses/ExtentReport_buses.html](extent-report/buses/ExtentReport_buses.html) | `Start-Process extent-report\buses\ExtentReport_buses.html` |
| **Hotels Module** | [extent-report/hotels/ExtentReport_hotels.html](extent-report/hotels/ExtentReport_hotels.html) | `Start-Process extent-report\hotels\ExtentReport_hotels.html` |
| **Hotels2 Module** | [extent-report/hotels2/ExtentReport_hotels2.html](extent-report/hotels2/ExtentReport_hotels2.html) | `Start-Process extent-report\hotels2\ExtentReport_hotels2.html` |
| **Railways Module** | [extent-report/railways/ExtentReport_railways.html](extent-report/railways/ExtentReport_railways.html) | `Start-Process extent-report\railways\ExtentReport_railways.html` |
| **Trains Module** | [extent-report/trains/ExtentReport_trains.html](extent-report/trains/ExtentReport_trains.html) | `Start-Process extent-report\trains\ExtentReport_trains.html` |
| **Failure Screenshots** | [extent-report/screenshots/](extent-report/screenshots/) | `Start-Process extent-report\screenshots` |

### 2. Local Run Reports & Manual Test Artifacts

- **Latest Local Extent Report:** [reports/extent-report/common/ExtentReport.html](reports/extent-report/common/ExtentReport.html) (`Start-Process reports\extent-report\common\ExtentReport.html`)
- **Cucumber HTML Report:** `reports/cucumber-<browser>-report.html` (`Start-Process reports\cucumber-chromium-report.html`)
- **Scenario Videos & Step Screenshots:** `reports/<browser>/<feature>/<scenario>/`
- **Playwright HTML Report:** `npx playwright show-report`
- **Manual Test Cases, RTM, Defects & Summary Workbook:** [Team6_redbus_TestCase.xlsx](Team6_redbus_TestCase.xlsx)

---

## Tech Stack & Key Features

| Area | Implementation |
| :--- | :--- |
| **BDD Runner** | `@cucumber/cucumber` (`v13.3.0`) with Gherkin `.feature` files |
| **TDD & Browser Engine** | `@playwright/test` (`v1.66.0`) across **Chromium**, **Firefox**, and **WebKit** |
| **Design Pattern** | Page Object Model (`PageObject` locators + `PageAction` flows + `BasePage` wrappers) |
| **Data-Driven Testing** | CSV, Excel (`xlsx`), JSON, and Gherkin `DataTable` / `Scenario Outline` |
| **Reporting** | Custom Extent HTML dashboards (`common`, `module`, `failed`), Cucumber HTML, Playwright HTML |
| **Artifact Hygiene** | Non-repeating reports and automatic cleanup of prior scenario screenshots/videos on re-run |
| **Timeout Strategy** | `COMMON_TIMEOUT = 90000` (90s) for actions/assertions/navigation; `180s` per step/test (proceeds immediately when ready) |

---

## Project Structure

```text
Team_6_RedBus/
├── BDD/
│   ├── features/
│   │   ├── buses/                  # 5 features (Search, SeatBooking, BoardingAndDropping, PassengerDetails, Payment)
│   │   ├── hotels/                 # 7 features (tc12–tc22, CSV & Excel data-driven)
│   │   ├── hotels2/                # 5 features (Search, Filters, Details, Guests, Booking)
│   │   ├── railways/               # 5 features (Careers, IRCTC Aadhaar, Order Food, Rail Madad, Railway Info)
│   │   └── trains/                 # 3 features (DataTable, Excel, Functional)
│   ├── Hooks/
│   │   └── hooks.js                # Browser setup, 90s COMMON_TIMEOUT, step screenshots & video recording
│   └── StepDefinitions/            # Step definitions organized by module
├── extent-report/                  # Committed Extent HTML dashboards & failure screenshots
├── test-data/                      # CSV, Excel (.xlsx), and JSON datasets per module
├── tests/
│   ├── BaseClass/                  # BasePage.js (90s COMMON_TIMEOUT), csvReader.js, excelReader.js
│   ├── PageObject/                 # Module-wise Playwright locators
│   ├── PageAction/                 # Module-wise business actions & assertions
│   └── TestScript/                 # 27 TDD Playwright spec files across all 5 modules
├── utils/
│   ├── cucumberExtentFormatter.js  # Cucumber Extent HTML formatter
│   ├── extentReport.js             # Playwright Extent HTML reporter
│   └── run-cucumber.js             # Multi-browser Cucumber CLI runner
├── Team6_redbus_TestCase.xlsx      # Master manual test cases, RTM, Defect Report & Execution Summary
├── cucumber.js                     # Cucumber configuration
├── playwright.config.js            # Playwright Test configuration
└── package.json                    # Unified npm scripts (all, module-wise, feature-wise)
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **Google Chrome** (used by default for `chromium` runs)

### Installation

```powershell
npm install
npx playwright install
```

---

## Test Execution Guide

### Run All Suites

```powershell
npm run test:all        # All BDD (Chromium) + all TDD (Chromium, Firefox, WebKit)
npm run test:bdd        # All 25 BDD feature files (166 scenarios) on Chromium
npm run test:bdd:all    # All 25 BDD feature files across Chromium, Firefox, and WebKit
npm run test:tdd        # All 27 TDD spec files across Chromium, Firefox, and WebKit
```

### Run by Module (BDD)

```powershell
npm run test:buses
npm run test:hotels
npm run test:hotels2
npm run test:railways
npm run test:trains
```

### Run by Feature File (BDD)

<details>
<summary>Expand all 25 feature-file-wise npm scripts</summary>

- **Buses**
  - `npm run test:buses:busSearch`
  - `npm run test:buses:seatBooking`
  - `npm run test:buses:boardingAndDropping`
  - `npm run test:buses:passengerDetails`
  - `npm run test:buses:bookingSummaryPayment`
- **Hotels**
  - `npm run test:hotels:tc12_to_tc16`
  - `npm run test:hotels:tc17_csv`
  - `npm run test:hotels:tc18_positive`
  - `npm run test:hotels:tc19_negative`
  - `npm run test:hotels:tc20_static`
  - `npm run test:hotels:tc21_parameterized`
  - `npm run test:hotels:tc22_excel`
- **Hotels2**
  - `npm run test:hotels2:hotelSearch`
  - `npm run test:hotels2:hotelFilters`
  - `npm run test:hotels2:hotelDetails`
  - `npm run test:hotels2:hotelGuests`
  - `npm run test:hotels2:hotelBooking`
- **Railways**
  - `npm run test:railways:careers`
  - `npm run test:railways:irctcAadhaar`
  - `npm run test:railways:orderFood`
  - `npm run test:railways:railMadad`
  - `npm run test:railways:railwayInfo`
- **Trains**
  - `npm run test:trains:datatable`
  - `npm run test:trains:excel`
  - `npm run test:trains:functional`

</details>

### Run by Browser

```powershell
npm run test:bdd:chromium
npm run test:bdd:firefox
npm run test:bdd:webkit

npm run test:tdd:chromium
npm run test:tdd:firefox
npm run test:tdd:webkit
```
