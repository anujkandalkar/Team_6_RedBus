const { Given, When, Then } = require('@cucumber/cucumber');
const { CareersActions } = require('../../../tests/PageAction/railways/CareersActions');
const careersData = require('../../../test-data/railways/careersData.json');

Given(
  'the user navigates from redBus Railways footer Careers link to Explore open roles',
  { timeout: 60 * 1000 },
  async function () {
    this.careersActions = new CareersActions(this.page);
    await this.careersActions.openCareersJobsFromRailways();
  }
);

When('the user searches for job keyword {string}', async function (keyword) {
  await this.careersActions.searchByKeyword(keyword);
});

Then('the displayed open roles count should be {string}', async function (expectedCount) {
  await this.careersActions.verifyOpenRolesCount(expectedCount);
});

When(
  'the user filters jobs by department {string} and location {string}',
  async function (department, location) {
    await this.careersActions.applyFilters({ department, location });
  }
);

When('the user filters jobs by experience from {string}', async function (experienceFrom) {
  await this.careersActions.applyFilters({ experienceFrom });
});

When(
  'the user opens the first job role, clicks Apply, and clicks Apply Now on Darwinbox',
  { timeout: 60 * 1000 },
  async function () {
    await this.careersActions.openFirstRoleAndVerifyDarwinboxLogin(
      careersData.applyRedirectScenario.expectedLoginUrl
    );
    this.page = this.careersActions.page;
  }
);

Then(
  'the user should be redirected to the Darwinbox login URL {string}',
  async function (expectedLoginUrl) {
    const currentUrl = this.page.url();
    if (!currentUrl.startsWith(expectedLoginUrl)) {
      throw new Error(`Expected Darwinbox login URL "${expectedLoginUrl}", got "${currentUrl}"`);
    }
  }
);

When(
  'the user searches all job keywords from careersData.json',
  { timeout: 120 * 1000 },
  async function () {
    this.jobSearchVerified = false;
    for (const item of careersData.jobSearchOptions) {
      await this.careersActions.searchByKeyword(item.keyword);
      await this.careersActions.verifyOpenRolesCount(item.expectedCount);
      await this.careersActions.clearAllFilters();
    }
    this.jobSearchVerified = true;
  }
);

Then('all job keyword search counts from careersData.json should match', async function () {
  if (!this.jobSearchVerified) {
    throw new Error('Job keyword search verification did not complete.');
  }
});

When(
  'the user applies all filter combinations from careersData.json',
  { timeout: 120 * 1000 },
  async function () {
    this.filterCombosVerified = false;
    for (const combo of careersData.filterCombinations) {
      await this.careersActions.applyFilters(combo);
      await this.careersActions.verifyOpenRolesCount(combo.expectedCount);
      await this.careersActions.clearAllFilters();
    }
    this.filterCombosVerified = true;
  }
);

Then('all filter combination counts from careersData.json should match', async function () {
  if (!this.filterCombosVerified) {
    throw new Error('Filter combination verification did not complete.');
  }
});
