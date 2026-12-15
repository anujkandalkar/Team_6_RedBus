const { expect } = require('@playwright/test');
const { CareersPage } = require('../../PageObject/railways/CareersPage');

class CareersActions {
  constructor(page) {
    this.page = page;
    this.careersPage = new CareersPage(page);
  }

  async openCareersJobsFromRailways() {
    await this.careersPage.navigate('https://www.redbus.in/railways');
    await this.careersPage.careersFooterLink.waitFor({ state: 'visible', timeout: 15000 });
    await this.careersPage.careersFooterLink.evaluate((el) => {
      el.removeAttribute('target');
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
    });
    await this.careersPage.careersFooterLink.click();
    await this.page.waitForLoadState('domcontentloaded');

    await this.careersPage.exploreOpenRolesBtn.waitFor({ state: 'visible', timeout: 15000 });
    await this.careersPage.exploreOpenRolesBtn.click();
    await expect(this.page).toHaveURL(/\/careers\/jobs/, { timeout: 20000 });
    await this.careersPage.searchInput.waitFor({ state: 'visible', timeout: 20000 });
    await this.careersPage.openRolesCount.waitFor({ state: 'visible', timeout: 15000 });
  }

  async searchByKeyword(keyword) {
    await this.careersPage.searchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.careersPage.searchInput.click();
    await this.careersPage.searchInput.fill('');
    await this.careersPage.searchInput.fill(keyword);
    await this.careersPage.searchButton.click();
    await this.page.waitForTimeout(800);
  }

  async selectFromReactDropdown(dropdownLocator, optionText) {
    if (!optionText) return;
    await dropdownLocator.waitFor({ state: 'visible', timeout: 10000 });
    await dropdownLocator.scrollIntoViewIfNeeded();
    await dropdownLocator.click();

    const option = this.careersPage.dropdownOption(optionText);
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
    await this.page.waitForTimeout(500);
  }

  async applyFilters({ department = '', location = '', experienceFrom = '', experienceTo = '' }) {
    if (department) {
      await this.selectFromReactDropdown(this.careersPage.departmentsDropdown, department);
    }
    if (location) {
      await this.selectFromReactDropdown(this.careersPage.locationsDropdown, location);
    }
    if (experienceFrom) {
      await this.selectFromReactDropdown(this.careersPage.experienceFromDropdown, experienceFrom);
    }
    if (experienceTo) {
      await this.selectFromReactDropdown(this.careersPage.experienceToDropdown, experienceTo);
    }
    await this.page.waitForTimeout(800);
  }

  async clearAllFilters() {
    if (await this.careersPage.clearAllBtn.isVisible().catch(() => false)) {
      await this.careersPage.clearAllBtn.click();
      await this.page.waitForTimeout(500);
    } else {
      await this.careersPage.navigate('https://www.redbus.in/careers/jobs');
      await this.careersPage.searchInput.waitFor({ state: 'visible', timeout: 15000 });
      await this.careersPage.openRolesCount.waitFor({ state: 'visible', timeout: 15000 });
    }
    await this.careersPage.searchInput.fill('');
    await this.page.waitForTimeout(400);
  }

  async getOpenRolesCountText() {
    await this.careersPage.openRolesCount.waitFor({ state: 'visible', timeout: 15000 });
    return (await this.careersPage.openRolesCount.innerText()).trim();
  }

  async verifyOpenRolesCount(expectedCount) {
    await expect(this.careersPage.openRolesCount).toHaveText(expectedCount, { timeout: 15000 });
  }

  async openFirstRoleAndVerifyDarwinboxLogin(expectedLoginUrl) {
    await this.careersPage.firstJobCard.waitFor({ state: 'visible', timeout: 15000 });
    await this.careersPage.firstJobCard.scrollIntoViewIfNeeded();
    await this.careersPage.firstJobCard.click();

    await this.careersPage.modalApplyBtn.waitFor({ state: 'visible', timeout: 15000 });
    const context = this.page.context();
    const [darwinboxPage] = await Promise.all([
      context.waitForEvent('page', { timeout: 15000 }).catch(() => null),
      this.careersPage.modalApplyBtn.click(),
    ]);

    const activePage = darwinboxPage || this.page;
    await activePage.waitForLoadState('domcontentloaded', { timeout: 30000 });
    this.careersPage.initLocators(activePage);
    this.page = activePage;

    await this.careersPage.darwinboxApplyNowBtn.waitFor({ state: 'visible', timeout: 20000 });
    await this.careersPage.darwinboxApplyNowBtn.click();
    await expect(this.page).toHaveURL(new RegExp(expectedLoginUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), {
      timeout: 20000,
    });
  }
}

module.exports = { CareersActions };
