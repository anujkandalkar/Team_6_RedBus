# Team 6 — redBus Railways Automation Framework

End-to-end **BDD (Cucumber.js)** and **TDD (`@playwright/test`)** test automation framework for **redBus Railways (`https://www.redbus.in/railways`)**, built using JavaScript and the Page Object Model (POM).

---

## Project Structure

```text
Team_6_RedBus/
├── BDD/
│   ├── features/railways/
│   │   ├── irctcAadhaarLink.feature      # IRCTC Aadhaar guide video, Excel DataTable & negative validations
│   │   ├── orderFood.feature             # Order Food on Train scenarios
│   │   ├── railMadad.feature             # Rail Madad guest utility scenarios
│   │   └── railway_information.feature   # Premium Tatkal, Railway Stations & Tatkal Booking (TC01–TC05)
│   ├── Hooks/
│   │   └── hooks.js                      # Browser lifecycle, video recording & After screenshot capture
│   └── StepDefinitions/
│       ├── commonSteps.js
│       └── railways/
│           ├── irctcAadhaarSteps.js
│           ├── orderFoodSteps.js
│           ├── railMadadSteps.js
│           └── railwayInfoSteps.js
├── test-data/railways/
│   ├── group_booking_data.csv
│   ├── irctcAadhaarData.xlsx
│   ├── railMadadData.json
│   └── tatkalRoutes.json
├── tests/
│   ├── BaseClass/
│   │   ├── BasePage.js
│   │   ├── csvReader.js
│   │   └── excelReader.js
│   ├── PageObject/railways/              # Locators & low-level page helpers
│   ├── PageAction/railways/              # Business flows & Playwright assertions
│   └── TestScript/railways/              # TDD @playwright/test specs
│       ├── irctcAadhaarLink.spec.js
│       ├── orderFood.spec.js
│       ├── railMadad.spec.js
│       └── railwayInfo.spec.js
├── utils/
│   └── run-cucumber.js                   # Multi-browser Cucumber runner (chromium, firefox, webkit, all)
├── cucumber.js                           # Cucumber configuration
├── playwright.config.js                  # Playwright Test configuration
└── package.json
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

### 1. BDD (Cucumber.js)

Run all feature files:

```powershell
npm run test:bdd
```

Run a specific feature file:

```powershell
npm run test:bdd -- BDD/features/railways/railway_information.feature
npm run test:bdd -- BDD/features/railways/irctcAadhaarLink.feature
npm run test:bdd -- BDD/features/railways/orderFood.feature
npm run test:bdd -- BDD/features/railways/railMadad.feature
```

Run by Cucumber tags (PowerShell):

```powershell
npm run test:bdd -- --tags '@RailwayInfo'
npm run test:bdd -- --tags '@IrctcAadhaar'
npm run test:bdd -- --tags '@IrctcAadhaar and @Negative'
```

Run across browsers:

```powershell
npm run test:bdd:chromium
npm run test:bdd:firefox
npm run test:bdd:webkit
npm run test:bdd:all
```

### 2. TDD (`@playwright/test`)

Run all TDD specs:

```powershell
npm run test:tdd
npm run test:tdd:chromium
npm run test:tdd:firefox
npm run test:tdd:webkit
```

Run a specific TDD spec:

```powershell
npx playwright test tests/TestScript/railways/railwayInfo.spec.js --project=chromium
npx playwright test tests/TestScript/railways/irctcAadhaarLink.spec.js --project=chromium
npx playwright test tests/TestScript/railways/orderFood.spec.js --project=chromium
npx playwright test tests/TestScript/railways/railMadad.spec.js --project=chromium
```

---

## Reports & Artifacts

- **Cucumber HTML Report:** `reports/cucumber-<browser>-report.html`
- **Cucumber Screenshots & Videos:** `reports/screenshots/` and `reports/videos/`
- **Playwright HTML Report:** `playwright-report/` (`npx playwright show-report`)
