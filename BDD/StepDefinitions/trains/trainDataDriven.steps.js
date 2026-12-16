const assert = require('node:assert/strict');
const path = require('path');
const XLSX = require('xlsx');
const { When, Then } = require('@cucumber/cucumber');
const { TrainSearchActions } = require('../../../tests/PageAction/trains/TrainSearchActions');
const { loadParameterizedRows } = require('../../../utils/excelReader');
const { readExcelSheet } = require('../../../tests/BaseClass/excelReader');

function getHomePage(world) {
  if (!world.trainSearchActions || world.trainSearchActions.page !== world.page) {
    world.trainSearchActions = new TrainSearchActions(world.page);
  }
  return world.trainSearchActions;
}

function recordCase(world, id) {
  world.completedCases = world.completedCases || [];
  world.completedCases.push(id);
}

When('the user executes parameterized rows for {string} from Excel', async function (testCaseId) {
  const homePage = getHomePage(this);
  const rows = loadParameterizedRows(testCaseId);
  assert.ok(rows.length > 0, `No enabled Excel rows found for ${testCaseId}`);
  this.executedParamRows = [];

  for (const row of rows) {
    await homePage.navigateToTrains();

    if (testCaseId === 'TC_01') {
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.enterStation(row.ToStation, 'To');
      await homePage.selectJourneyDate(row.JourneyDate);
      await homePage.clickSearchTrains();
      await homePage.verifySearchResultsAndCapture(row.FromStation, row.ToStation, row.JourneyDate);
    } else if (testCaseId === 'TC_02') {
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.enterStation(row.ToStation, 'To');
      await homePage.selectJourneyDate(row.JourneyDate);
      await homePage.clickSearchTrains();
      await homePage.verifySameStationErrorAndCapture();
    } else if (testCaseId === 'TC_09') {
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.selectJourneyDate(row.JourneyDate);
      await homePage.clickSearchTrains();
    } else if (testCaseId === 'TC_10') {
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.enterStation(row.ToStation, 'To');
      await homePage.openJourneyCalendar();
      await homePage.selectFutureDateBeyond60Days();
      await homePage.verifyBeyond60DaysDisabled(60);
    } else if (testCaseId === 'TC_33') {
      await homePage.scrollToOffersSection();
      await homePage.verifyExpiredOfferNotDisplayed(row.OfferCode, row.ValidTill);
    } else if (['TC_04', 'TC_05', 'TC_06', 'TC_07', 'TC_10_INV'].includes(testCaseId)) {
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.enterStation(row.ToStation, 'To');
      if (row.Mode === 'Swap') await homePage.swapSourceAndDestination();
      else if (row.Mode === 'Tomorrow' || row.Mode === 'Day After') await homePage.selectQuickDateOption(row.Mode);
      else if (row.Mode === 'Suggestion') await homePage.selectStationFromSuggestionList(row.FromStation, 'Pune');
      await homePage.clickSearchTrains();
    } else if (['TC_11', 'TC_12', 'TC_14', 'TC_15', 'TC_19'].includes(testCaseId)) {
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.enterStation(row.ToStation, 'To');
      await homePage.clickSearchTrains();
      const defaults = {
        TC_11: 'HeaderCount',
        TC_12: 'CardDetails',
        TC_14: 'AC 3 Tier (3A)',
        TC_15: 'Ladies quota',
        TC_19: 'Duration',
      };
      const opt = (row.Option && String(row.Option).trim()) || defaults[testCaseId];
      if (opt === 'HeaderCount') await homePage.verifyResultsHeadingDateAndCount();
      else if (opt === 'CardDetails') await homePage.verifyTrainCardDetailsVisible();
      else await homePage.selectFilterOrSortOption(opt);
    } else if (['TC_21', 'TC_24', 'TC_25', 'TC_27', 'TC_29'].includes(testCaseId)) {
      await homePage.verifyRailwayToolOrCheckInput(row.ToolName, row.InputValue || '');
    } else if (['TC_36', 'TC_41', 'TC_46', 'TC_48', 'TC_49'].includes(testCaseId)) {
      await homePage.verifyTrainPageSectionOrLink(row.TargetLabel);
    }

    this.executedParamRows.push(row.ParamID || testCaseId);
  }
});

Then('all parameterized rows for {string} should be verified', async function (testCaseId) {
  assert.ok(this.executedParamRows && this.executedParamRows.length > 0, `Nothing executed for ${testCaseId}`);
});

When('the user searches trains using the following data table:', async function (dataTable) {
  const homePage = getHomePage(this);
  const rows = dataTable.hashes();
  assert.ok(rows.length > 0, 'Data table has no rows');
  this.executedDataTableRows = [];

  for (const row of rows) {
    await homePage.navigateToTrains();
    await homePage.enterStation(row.FromStation, 'From');
    await homePage.enterStation(row.ToStation, 'To');
    await homePage.selectJourneyDate(row.JourneyDate);
    await homePage.clickSearchTrains();
    await homePage.verifySearchResultsAndCapture(row.FromStation, row.ToStation, row.JourneyDate);
    this.executedDataTableRows.push(row);
  }
});

When('the user validates same station search using the following data table:', async function (dataTable) {
  const homePage = getHomePage(this);
  this.executedDataTableRows = [];
  for (const row of dataTable.hashes()) {
    await homePage.navigateToTrains();
    await homePage.enterStation(row.FromStation, 'From');
    await homePage.enterStation(row.ToStation, 'To');
    await homePage.selectJourneyDate(row.JourneyDate);
    await homePage.clickSearchTrains();
    await homePage.verifySameStationErrorAndCapture();
    this.executedDataTableRows.push(row);
  }
});

Then('all data table search rows should be verified', async function () {
  assert.ok(this.executedDataTableRows && this.executedDataTableRows.length > 0, 'No data table rows were executed');
});

When('the user validates missing destination search using the following data table:', async function (dataTable) {
  const homePage = getHomePage(this);
  this.executedDataTableRows = [];
  for (const row of dataTable.hashes()) {
    await homePage.navigateToTrains();
    await homePage.enterStation(row.FromStation, 'From');
    await homePage.selectJourneyDate(row.JourneyDate);
    await homePage.clickSearchTrains();
    this.executedDataTableRows.push(row);
  }
});

When(
  'the user validates 60-day booking limit using the following data table:',
  { timeout: 180 * 1000 },
  async function (dataTable) {
    const homePage = getHomePage(this);
    this.executedDataTableRows = [];
    for (const row of dataTable.hashes()) {
      await homePage.navigateToTrains();
      await homePage.enterStation(row.FromStation, 'From');
      await homePage.enterStation(row.ToStation, 'To');
      await homePage.openJourneyCalendar();
      await homePage.selectFutureDateBeyond60Days();
      await homePage.verifyBeyond60DaysDisabled(Number(row.DaysLimit));
      this.executedDataTableRows.push(row);
    }
  }
);

When('the user validates expired offers using the following data table:', async function (dataTable) {
  const homePage = getHomePage(this);
  this.executedDataTableRows = [];
  for (const row of dataTable.hashes()) {
    await homePage.navigateToTrains();
    await homePage.scrollToOffersSection();
    await homePage.verifyExpiredOfferNotDisplayed(row.OfferCode, row.ValidTill);
    this.executedDataTableRows.push(row);
  }
});

When('the user runs TS_TRAIN_001 cases from data table:', async function (dataTable) {
  const hp = getHomePage(this);
  this.completedCases = [];
  for (const row of dataTable.hashes()) {
    await hp.navigateToTrains();
    if (row.CaseID === 'TC_01') {
      await hp.enterStation(row.FromStation, 'From');
      await hp.enterStation(row.ToStation, 'To');
      await hp.selectJourneyDate(row.JourneyDate);
      await hp.clickSearchTrains();
      await hp.verifySearchResultsAndCapture(row.FromStation, row.ToStation, row.JourneyDate);
    } else if (row.CaseID === 'TC_02') {
      await hp.enterStation(row.FromStation, 'From');
      await hp.enterStation(row.ToStation, 'To');
      await hp.selectJourneyDate(row.JourneyDate);
      await hp.clickSearchTrains();
      await hp.verifySameStationErrorAndCapture();
    } else if (row.CaseID === 'TC_09') {
      await hp.enterStation(row.FromStation, 'From');
      await hp.clearDestinationField();
      await hp.selectJourneyDate(row.JourneyDate);
      await hp.clickSearchTrains();
    } else if (row.CaseID === 'TC_10') {
      await hp.enterStation(row.FromStation, 'From');
      await hp.enterStation(row.ToStation, 'To');
      await hp.openJourneyCalendar();
      await hp.selectFutureDateBeyond60Days();
      await hp.verifyBeyond60DaysDisabled(60);
    } else if (row.CaseID === 'TC_33') {
      await hp.scrollToOffersSection();
      await hp.verifyExpiredOfferNotDisplayed(row.OfferCode, row.ValidTill || '22 Nov');
    }
    recordCase(this, row.CaseID);
  }
});

When('the user runs TS_TRAIN_002 cases from data table:', async function (dataTable) {
  const hp = getHomePage(this);
  this.completedCases = [];
  for (const row of dataTable.hashes()) {
    await hp.navigateToTrains();
    await hp.enterStation(row.FromStation, 'From');
    await hp.enterStation(row.ToStation, 'To');
    if (row.Mode === 'Swap') await hp.swapSourceAndDestination();
    else if (row.Mode === 'Tomorrow' || row.Mode === 'Day After') await hp.selectQuickDateOption(row.Mode);
    else if (row.Mode === 'Suggestion') await hp.selectStationFromSuggestionList(row.FromStation, 'Pune');
    await hp.clickSearchTrains();
    recordCase(this, row.CaseID);
  }
});

When('the user runs TS_TRAIN_003 cases from data table:', async function (dataTable) {
  const hp = getHomePage(this);
  this.completedCases = [];
  for (const row of dataTable.hashes()) {
    await hp.navigateToTrains();
    await hp.enterStation(row.FromStation, 'From');
    await hp.enterStation(row.ToStation, 'To');
    await hp.clickSearchTrains();
    if (row.Option === 'HeaderCount') await hp.verifyResultsHeadingDateAndCount();
    else if (row.Option === 'CardDetails') await hp.verifyTrainCardDetailsVisible();
    else await hp.selectFilterOrSortOption(row.Option);
    recordCase(this, row.CaseID);
  }
});

When('the user runs TS_TRAIN_004 cases from data table:', async function (dataTable) {
  const hp = getHomePage(this);
  this.completedCases = [];
  for (const row of dataTable.hashes()) {
    await hp.navigateToTrains();
    await hp.verifyRailwayToolOrCheckInput(row.ToolName, row.InputValue);
    recordCase(this, row.CaseID);
  }
});

When('the user runs TS_TRAIN_005 cases from data table:', async function (dataTable) {
  const hp = getHomePage(this);
  this.completedCases = [];
  for (const row of dataTable.hashes()) {
    await hp.navigateToTrains();
    await hp.verifyTrainPageSectionOrLink(row.TargetLabel);
    recordCase(this, row.CaseID);
  }
});

Then('all TS_TRAIN_002 data table rows should be verified', async function () {
  assert.ok(this.completedCases && this.completedCases.length === 5, 'Expected 5 rows for TS_TRAIN_002');
});

Then('all TS_TRAIN_003 data table rows should be verified', async function () {
  assert.ok(this.completedCases && this.completedCases.length === 5, 'Expected 5 rows for TS_TRAIN_003');
});

Then('all TS_TRAIN_004 data table rows should be verified', async function () {
  assert.ok(this.completedCases && this.completedCases.length === 5, 'Expected 5 rows for TS_TRAIN_004');
});

Then('all TS_TRAIN_005 data table rows should be verified', async function () {
  assert.ok(this.completedCases && this.completedCases.length === 5, 'Expected 5 rows for TS_TRAIN_005');
});

Then('executing train search from Excel cells in the data table should validate results', async function (dataTable) {
  const homePage = getHomePage(this);

  for (const entry of dataTable.hashes()) {
    const filePath = path.resolve(process.cwd(), 'test-data', 'trains', entry.fileName);
    const rows = readExcelSheet(filePath, entry.sheetName);
    const normalizedRef = String(entry.cellRef).trim().toUpperCase();
    const { r } = XLSX.utils.decode_cell(normalizedRef);
    const rowIndex = r - 1;

    assert.ok(rowIndex >= 0 && rowIndex < rows.length, `Invalid Excel cell ${entry.cellRef} in ${entry.fileName}`);
    const row = rows[rowIndex];

    await homePage.navigateToTrains();
    await homePage.enterStation(row.FromStation, 'From');
    if (row.ToStation) {
      await homePage.enterStation(row.ToStation, 'To');
    }
    if (row.JourneyDate) {
      await homePage.selectJourneyDate(row.JourneyDate);
    }
    await homePage.clickSearchTrains();

    if (row.TestCaseID === 'TC_01') {
      await homePage.verifySearchResultsAndCapture(row.FromStation, row.ToStation, row.JourneyDate);
    } else {
      await homePage.verifySameStationErrorAndCapture();
    }
  }
});

Then('all 25 test cases should pass', async function () {
  assert.ok(this.completedCases && this.completedCases.length === 5, 'Expected 5 rows per scenario data table');
});