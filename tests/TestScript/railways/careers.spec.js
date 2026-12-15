const { test } = require('@playwright/test');
const { CareersActions } = require('../../PageAction/railways/CareersActions');
const careersData = require('../../../test-data/railways/careersData.json');

test.describe('redBus Careers Scenarios', () => {
  test('@1 Search Deputy Manager - Finance and verify open roles count', async ({ page }) => {
    const actions = new CareersActions(page);
    await actions.openCareersJobsFromRailways();
    await actions.searchByKeyword(careersData.searchScenario.keyword);
    await actions.verifyOpenRolesCount(careersData.searchScenario.expectedCount);
  });

  test('@2 Filter by Performance Marketing - Management and Bangalore', async ({ page }) => {
    const actions = new CareersActions(page);
    await actions.openCareersJobsFromRailways();
    await actions.applyFilters({
      department: careersData.deptLocationScenario.department,
      location: careersData.deptLocationScenario.location,
    });
    await actions.verifyOpenRolesCount(careersData.deptLocationScenario.expectedCount);
  });

  test('@3 Filter by experience 4 and verify Darwinbox login redirect', async ({ page }) => {
    const actions = new CareersActions(page);
    await actions.openCareersJobsFromRailways();
    await actions.applyFilters({
      experienceFrom: careersData.applyRedirectScenario.experienceFrom,
    });
    await actions.verifyOpenRolesCount(careersData.applyRedirectScenario.expectedCount);
    await actions.openFirstRoleAndVerifyDarwinboxLogin(
      careersData.applyRedirectScenario.expectedLoginUrl
    );
  });

  test('@4 Validate all 5 job search options from JSON', async ({ page }) => {
    const actions = new CareersActions(page);
    await actions.openCareersJobsFromRailways();
    for (const item of careersData.jobSearchOptions) {
      await actions.searchByKeyword(item.keyword);
      await actions.verifyOpenRolesCount(item.expectedCount);
      await actions.clearAllFilters();
    }
  });

  test('@5 Validate all 4 filter combinations from JSON', async ({ page }) => {
    const actions = new CareersActions(page);
    await actions.openCareersJobsFromRailways();
    for (const combo of careersData.filterCombinations) {
      await actions.applyFilters(combo);
      await actions.verifyOpenRolesCount(combo.expectedCount);
      await actions.clearAllFilters();
    }
  });
});
