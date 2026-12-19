# Team 6 — redBus Automation Framework

End-to-end **BDD (Cucumber.js)** and **TDD (`@playwright/test`)** test automation framework for **redBus (`https://www.redbus.in`)** covering **Buses, Hotels, Hotels2, Railways, and Trains**, built using JavaScript and the Page Object Model (POM).

---

## Quick Report Shortcuts

### Committed Extent Reports (`extent-report/`)

| Report | Direct Shortcut | Open via PowerShell |
| :--- | :--- | :--- |
| **All Modules (Common)** | [extent-report/common/ExtentReport.html](extent-report/common/ExtentReport.html) | `Start-Process extent-report\common\ExtentReport.html` |
| **Failed Scenarios Only** | [extent-report/failed/ExtentReport_failed.html](extent-report/failed/ExtentReport_failed.html) | `Start-Process extent-report\failed\ExtentReport_failed.html` |
| **Buses** | [extent-report/buses/ExtentReport_buses.html](extent-report/buses/ExtentReport_buses.html) | `Start-Process extent-report\buses\ExtentReport_buses.html` |
| **Hotels** | [extent-report/hotels/ExtentReport_hotels.html](extent-report/hotels/ExtentReport_hotels.html) | `Start-Process extent-report\hotels\ExtentReport_hotels.html` |
| **Hotels2** | [extent-report/hotels2/ExtentReport_hotels2.html](extent-report/hotels2/ExtentReport_hotels2.html) | `Start-Process extent-report\hotels2\ExtentReport_hotels2.html` |
| **Railways** | [extent-report/railways/ExtentReport_railways.html](extent-report/railways/ExtentReport_railways.html) | `Start-Process extent-report\railways\ExtentReport_railways.html` |
| **Trains** | [extent-report/trains/ExtentReport_trains.html](extent-report/trains/ExtentReport_trains.html) | `Start-Process extent-report\trains\ExtentReport_trains.html` |
| **Failure Screenshots** | [extent-report/screenshots/](extent-report/screenshots/) | `Start-Process extent-report\screenshots` |

### Latest Local Run Reports (`reports/` & `playwright-report/`)

- **Extent Report (Latest Run):** [reports/extent-report/common/ExtentReport.html](reports/extent-report/common/ExtentReport.html) (`Start-Process reports\extent-report\common\ExtentReport.html`)
- **Cucumber HTML Report:** `reports/cucumber-<browser>-report.html` (e.g. `Start-Process reports\cucumber-chromium-report.html`)
- **Scenario Screenshots & Videos:** `reports/<browser>/<feature>/<scenario>/screenshots/` and `videos/`
- **Playwright HTML Report:** `npx playwright show-report`

---

## Project Structure

```text
Team_6_RedBus/
├── BDD/
│   ├── features/
│   │   ├── buses/                        # 5 feature files (BusSearch, SeatBooking, BoardingAndDropping, PassengerDetails, BookingSummaryPayment)
│   │   ├── hotels/                       # 7 feature files (tc12–tc22 including CSV & Excel data-driven)
│   │   ├── hotels2/                      # 5 feature files (hotelSearch, hotelFilters, hotelDetails, hotelGuests, hotelBooking)
│   │   ├── railways/                     # 5 feature files (careers, irctcAadhaarLink, orderFood, railMadad, railway_information)
│   │   └── trains/                       # 3 feature files (trainSearch_datatable, trainSearch_excel, trainSearch_functional)
│   ├── Hooks/
│   │   └── hooks.js                      # Browser lifecycle, COMMON_TIMEOUT (90s), step screenshots & video recording
│   └── StepDefinitions/                  # Step definitions for buses, hotels, hotels2, railways, trains
├── extent-report/                        # Committed Extent HTML reports & failure screenshots
├── test-data/                            # CSV, Excel (.xlsx), and JSON test data per module
├── tests/
│   ├── BaseClass/
│   │   ├── BasePage.js                   # Shared Playwright wrappers with COMMON_TIMEOUT (90s)
│   │   ├── csvReader.js
│   │   └── excelReader.js
│   ├── PageObject/                       # Locators per module (buses, hotels, hotels2, railways, trains)
│   ├── PageAction/                       # Business flows & Playwright assertions per module
│   └── TestScript/                       # 27 TDD @playwright/test specs across all 5 modules
├── utils/
│   ├── cucumberExtentFormatter.js        # Cucumber Extent HTML formatter
│   ├── extentReport.js                   # Playwright Extent HTML reporter
│   └── run-cucumber.js                   # Multi-browser Cucumber runner (chromium, firefox, webkit, all)
├── cucumber.js                           # Cucumber configuration
├── playwright.config.js                  # Playwright Test configuration
└── package.json                          # All, module-wise, and feature-file-wise npm scripts
```

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **Google Chrome** (configured for `chromium` channel in `playwright.config.js` and `BDD/Hooks/hooks.js`)

Install dependencies:

```powershell
npm install
npx playwright install
```

---

## Running Tests

### 1. Run All Tests

```powershell
npm run test:all            # Runs all BDD (chromium) + all TDD (chromium, firefox, webkit)
npm run test:bdd            # Runs all 25 BDD feature files (166 scenarios) on chromium
npm run test:bdd:all        # Runs all BDD feature files across chromium, firefox, and webkit
npm run test:tdd            # Runs all 27 TDD spec files across chromium, firefox, and webkit
```

### 2. Run Module-Wise (BDD)

```powershell
npm run test:buses
npm run test:hotels
npm run test:hotels2
npm run test:railways
npm run test:trains
```

### 3. Run Feature-File-Wise (BDD)

- **Buses:**
  - `npm run test:buses:busSearch`
  - `npm run test:buses:seatBooking`
  - `npm run test:buses:boardingAndDropping`
  - `npm run test:buses:passengerDetails`
  - `npm run test:buses:bookingSummaryPayment`
- **Hotels:**
  - `npm run test:hotels:tc12_to_tc16`
  - `npm run test:hotels:tc17_csv`
  - `npm run test:hotels:tc18_positive`
  - `npm run test:hotels:tc19_negative`
  - `npm run test:hotels:tc20_static`
  - `npm run test:hotels:tc21_parameterized`
  - `npm run test:hotels:tc22_excel`
- **Hotels2:**
  - `npm run test:hotels2:hotelSearch`
  - `npm run test:hotels2:hotelFilters`
  - `npm run test:hotels2:hotelDetails`
  - `npm run test:hotels2:hotelGuests`
  - `npm run test:hotels2:hotelBooking`
- **Railways:**
  - `npm run test:railways:careers`
  - `npm run test:railways:irctcAadhaar`
  - `npm run test:railways:orderFood`
  - `npm run test:railways:railMadad`
  - `npm run test:railways:railwayInfo`
- **Trains:**
  - `npm run test:trains:datatable`
  - `npm run test:trains:excel`
  - `npm run test:trains:functional`

### 4. Run TDD by Browser

```powershell
npm run test:tdd:chromium
npm run test:tdd:firefox
npm run test:tdd:webkit
```

---

## Timeout & Artifact Behavior

- **Common Timeouts:** `COMMON_TIMEOUT = 90000` (90s) for page actions, assertions, and navigation in [BasePage.js](tests/BaseClass/BasePage.js), [hooks.js](BDD/Hooks/hooks.js), and [playwright.config.js](playwright.config.js), with `180 * 1000` (180s) for Cucumber steps and Playwright tests. Execution proceeds immediately as soon as elements/pages are ready.
- **No Repeating Artifacts:** Re-running a scenario replaces its prior screenshots/videos under `reports/<browser>/<feature>/<scenario>/` and updates the single Extent HTML reports in-place.
