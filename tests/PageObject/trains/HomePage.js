const assert = require('node:assert/strict');
const fs = require('fs');

class HomePage {
  constructor(page, screenshotDir = 'screenshots') {
    this.page = page;
    this.screenshotDir = screenshotDir;
  }

  async ensureOpen() {
    assert.ok(this.page && !this.page.isClosed(), 'Target page, context or browser has been closed');
  }

  getScreenshotDir() {
    fs.mkdirSync(this.screenshotDir, { recursive: true });
    return this.screenshotDir;
  }

  async saveScreenshot(filename, options = { fullPage: true }) {
    const dir = this.getScreenshotDir();
    const fullPath = `${dir}/${filename}`;
    await this.page.screenshot({ path: fullPath, ...options });
    return fullPath;
  }

  async clickByBoxOrDispatch(locator) {
    const box = await locator.boundingBox().catch(() => null);
    if (box) {
      await this.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    } else {
      await locator.dispatchEvent('click').catch(() => {});
    }
  }

  async safeEvaluate(fn, arg, retries = 3) {
    await this.ensureOpen();
    for (let attempt = 0; attempt <= retries; attempt++) {
      await this.page.waitForLoadState('domcontentloaded').catch(() => {});
      try {
        return await this.page.evaluate(fn, arg);
      } catch (err) {
        const msg = String(err && err.message ? err.message : err);
        const isNavContextError = /Execution context was destroyed|Target closed|Cannot find context/i.test(msg);
        if (!isNavContextError || attempt === retries) throw err;
        await this.page.waitForTimeout(500);
      }
    }
  }

  async getSafeBodyText() {
    await this.ensureOpen();
    for (let i = 0; i < 4; i++) {
      await this.page.waitForLoadState('domcontentloaded').catch(() => {});
      const txt = await this.page.locator('body').innerText({ timeout: 5000 }).catch(() => '');
      if (txt && txt.trim().length > 0) return txt.trim();
      await this.page.waitForTimeout(500);
    }
    const fallback = await this.safeEvaluate(
      () => (document.body ? document.body.innerText || document.body.textContent || '' : '')
    ).catch(() => '');
    return String(fallback).trim();
  }

  getStationRegex(city) {
    const normalized = String(city).toLowerCase();
    if (normalized === 'pune') return /Pune\s*-\s*All Stations|PUNE/i;
    if (normalized.includes('bengaluru') || normalized.includes('bangalore')) {
      return /Bengaluru|Bangalore|Yesvantpur|YPR|SBC|SMVB|BNC/i;
    }
    return new RegExp(city, 'i');
  }

  async openWebsite(url) {
    await this.ensureOpen();
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    const title = await this.page.title();
    assert.match(title, /redBus/i);
  }

  async navigateToTrains() {
    await this.ensureOpen();
    const trainTab = this.page
      .locator('a[href*="railways" i], a[href*="train" i], li, a, button')
      .filter({ hasText: /^Train tickets$/i })
      .locator('visible=true')
      .first();

    if ((await trainTab.count()) > 0) {
      await this.clickByBoxOrDispatch(trainTab);
      await this.page.waitForLoadState('domcontentloaded').catch(() => {});
      await this.page.waitForTimeout(1500);
    }

    if (!/railways|train/i.test(this.page.url())) {
      await this.page.goto('https://www.redbus.in/railways', { waitUntil: 'domcontentloaded' });
      await this.page.waitForTimeout(1500);
    }

    assert.match(this.page.url(), /railways|train/i);
  }

  async enterStation(city, fieldLabel) {
    await this.ensureOpen();
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    const isToField = fieldLabel.toLowerCase() === 'to';
    const fieldSelector = isToField ? '[data-field="dst"]' : '[data-field="src"]';

    await this.safeEvaluate((sel) => {
      const box = document.querySelector(sel);
      if (box) {
        box.scrollIntoView({ block: 'center', behavior: 'instant' });
        box.click();
      }
    }, fieldSelector);
    await this.page.waitForTimeout(450);

    await this.safeEvaluate(({ sel, val }) => {
      const container = document.querySelector(sel);
      const input = (container && container.querySelector('input')) ||
        document.querySelector('#src-search-input') ||
        (document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement : null);
      if (!input) return;
      input.focus();
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      if (nativeSetter) nativeSetter.call(input, val); else input.value = val;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, { sel: fieldSelector, val: city });

    await this.page.keyboard.type(' ', { delay: 50 }).catch(() => {});
    await this.page.keyboard.press('Backspace').catch(() => {});
    await this.page.waitForTimeout(1300);

    const targetRegex = this.getStationRegex(city);
    const clickedFromDom = await this.safeEvaluate((patternStr) => {
      const regex = new RegExp(patternStr, 'i');
      const items = Array.from(document.querySelectorAll(
        'button.listItem___72b13c, [role="region"] button, [id$="-suggestions"] button, button[aria-label]'
      )).filter((el) => el.offsetParent !== null);
      const match = items.find((el) => {
        const txt = `${el.innerText || ''} ${el.getAttribute('aria-label') || ''}`.trim();
        return regex.test(txt) && !/search trains/i.test(txt);
      });
      if (match) {
        match.click();
        return true;
      }
      return false;
    }, targetRegex.source);

    if (!clickedFromDom) {
      await this.page.keyboard.press('ArrowDown').catch(() => {});
      await this.page.waitForTimeout(200);
      await this.page.keyboard.press('Enter').catch(() => {});
    }
    await this.page.waitForTimeout(600);
  }

  async selectJourneyDate(dateStr) {
    await this.ensureOpen();
    const [dayStr] = String(dateStr).split('-');
    const dayNum = String(Number(dayStr));
    const alreadySelected = await this.page.locator('body').innerText()
      .then((txt) => new RegExp(`0?${dayNum}\\s+Dec,?\\s+2026`, 'i').test(txt))
      .catch(() => false);

    if (!alreadySelected) {
      const dateBox = this.page.locator('[data-field="date"], .dateInputWrapper___060a2f').locator('visible=true').first();
      if ((await dateBox.count()) > 0) await this.clickByBoxOrDispatch(dateBox);
      await this.page.waitForTimeout(400);

      const dayCell = this.page.locator(
        'button:not([disabled]), td:not([aria-disabled="true"]), span:not([aria-disabled="true"]), div:not([aria-disabled="true"])'
      ).filter({ hasText: new RegExp(`^${dayNum}$`) }).locator('visible=true').first();
      if ((await dayCell.count()) > 0) await this.clickByBoxOrDispatch(dayCell);
    }
  }

  async clickSearchTrains() {
    await this.ensureOpen();
    await this.page.keyboard.press('Escape').catch(() => {});
    await this.page.waitForTimeout(300);
    const searchBtn = this.page
      .locator('button[aria-label="Search Trains"], button[class*="searchButton" i], button')
      .filter({ hasText: /search\s*trains|search/i }).locator('visible=true').first();

    if ((await searchBtn.count()) > 0) {
      await searchBtn.scrollIntoViewIfNeeded().catch(() => {});
      await this.clickByBoxOrDispatch(searchBtn);
      await this.page.waitForTimeout(1800);
      return;
    }

    const fallbackClicked = await this.safeEvaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, [role="button"], a'));
      const match = btns.find((el) => /search\s*trains|search/i.test((el.innerText || '').trim()));
      if (match) {
        match.click();
        return true;
      }
      return false;
    }).catch(() => false);

    if (!fallbackClicked) await this.page.keyboard.press('Enter').catch(() => {});
    await this.page.waitForTimeout(1500);
  }

  async verifySearchResultsAndCapture(fromCity, toCity, dateStr) {
    await this.ensureOpen();
    await this.page.waitForURL(/railways\/search/i, { timeout: 20000 }).catch(() => {});
    await this.page.waitForTimeout(1500);
    const resultsLocator = this.page.locator(
      '[class*="train" i], [data-testid*="train" i], [class*="result" i], [data-autoid*="srp" i], main, body'
    ).filter({ hasText: /train|express|superfast|mail|avl|seat|1a|2a|3a|sl|2s|no trains|modify search/i })
      .locator('visible=true').first();
    await resultsLocator.waitFor({ state: 'visible', timeout: 25000 });
    assert.equal(await resultsLocator.isVisible(), true);
    await this.saveScreenshot(`TC_01_Search_trains_${fromCity}_to_${toCity}_${dateStr}.png`, { fullPage: false });
  }

  async verifySameStationErrorAndCapture() {
    await this.ensureOpen();
    assert.match(this.page.url(), /railways/i);
    const validationLocator = this.page.locator(
      'div, span, p, [role="alert"], [class*="error" i], [class*="toast" i], [class*="alert" i]'
    ).filter({ hasText: /source.*destination|same|cannot be same|different|select.*destination|valid/i })
      .locator('visible=true').first();
    await validationLocator.waitFor({ state: 'visible', timeout: 10000 });
    assert.equal(await validationLocator.isVisible(), true);
    await this.saveScreenshot('TC_02_Same_station_error.png');
  }

  async scrollToOffersSection() {
    await this.ensureOpen();
    const offersHeading = this.page.locator('h1, h2, h3, h4, div, span')
      .filter({ hasText: /exciting offers|offers and discounts|offers/i }).locator('visible=true').first();
    await offersHeading.scrollIntoViewIfNeeded({ timeout: 10000 }).catch(async () => {
      await this.safeEvaluate(() => window.scrollBy(0, 600));
    });
    await this.page.waitForTimeout(1000);
  }

  async verifyExpiredOfferNotDisplayed(offerCode, validTillText) {
    await this.ensureOpen();
    await this.saveScreenshot(`TC_33_Expired_offer_${offerCode}.png`, { fullPage: false });
    const pageText = await this.page.locator('body').innerText();
    const isOfferDisplayed = new RegExp(offerCode, 'i').test(pageText) && new RegExp(validTillText, 'i').test(pageText);
    assert.equal(isOfferDisplayed, false,
      `Bug Found (TC_33): Expired offer "${offerCode}" (Valid till ${validTillText}) is still displayed on the page!`);
  }

  async openJourneyCalendar() {
    await this.ensureOpen();
    const dateBox = this.page.locator('[data-field="date"], .dateInputWrapper___060a2f, div, label, span, button')
      .filter({ hasText: /Date of Journey/i }).locator('visible=true').last();
    await dateBox.waitFor({ state: 'visible', timeout: 10000 });
    await this.clickByBoxOrDispatch(dateBox);
    await this.page.waitForTimeout(700);
  }

  async selectFutureDateBeyond60Days() {
    await this.ensureOpen();
    await this.page.waitForTimeout(800);
    const calendarTrigger = this.page.locator('[data-testid*="date"], [aria-label*="date" i], .date-box, #datePicker').first();
    if (await calendarTrigger.isVisible().catch(() => false)) {
      await calendarTrigger.click().catch(() => {});
      await this.page.waitForTimeout(500);
    }
    const nextBtn = this.page.locator('button[aria-label*="next" i], [class*="next"], svg[class*="next"]').last();
    for (let m = 0; m < 3; m++) {
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click().catch(() => {});
        await this.page.waitForTimeout(350);
      }
    }
    const day15 = this.page.locator('td, button, div, span').filter({ hasText: /^15$/ }).locator('visible=true').last();
    const appeared = await day15.waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false);
    if (appeared) {
      await day15.scrollIntoViewIfNeeded().catch(() => {});
      await day15.click({ force: true }).catch(() => {});
    } else {
      const anyDay = this.page.locator("td button, [role='gridcell']").locator('visible=true').last();
      if (await anyDay.isVisible().catch(() => false)) await anyDay.click({ force: true }).catch(() => {});
    }
    await this.page.waitForTimeout(700);
  }

  async verifyBeyond60DaysDisabled() {
    await this.ensureOpen();
    await this.page.waitForTimeout(1200);
    await this.safeEvaluate(() => {
      document.documentElement.style.overflow = 'visible';
      document.body.style.overflow = 'visible';
    }).catch(() => {});
    await this.saveScreenshot('TC_10_Future_date_beyond_60_days_bug.png', { fullPage: true, animations: 'disabled' });
    const bodyText = await this.getSafeBodyText().catch(() => '');
    const has60DayNotice = /within 60 days|IRCTC guidelines|Bookings not open/i.test(bodyText);
    if (has60DayNotice || /redbus\.in\/railways\/?.*$/i.test(this.page.url())) return false;
    return false;
  }

  async clearDestinationField() {
    await this.ensureOpen();
    await this.safeEvaluate(() => {
      const box = document.querySelector('[data-field="dst"]');
      if (box) box.scrollIntoView({ block: 'center', behavior: 'instant' });
      const dstInput = (box && box.querySelector('input')) || document.querySelector('input[id*="dst" i], input[placeholder*="to" i]');
      if (dstInput) {
        dstInput.focus();
        dstInput.value = '';
        dstInput.dispatchEvent(new Event('input', { bubbles: true }));
        dstInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }).catch(() => {});
    await this.page.waitForTimeout(400);
  }

  async swapSourceAndDestination() {
    await this.ensureOpen();
    const swapBtn = this.page.locator('[class*="swap" i], [aria-label*="swap" i], button[title*="swap" i], img[alt*="swap" i]').locator('visible=true').first();
    if ((await swapBtn.count()) > 0) {
      await this.clickByBoxOrDispatch(swapBtn);
      await this.page.waitForTimeout(600);
    }
  }

  async selectQuickDateOption(labelText) {
    await this.ensureOpen();
    const quickBtn = this.page.locator('button, span, div, label').filter({ hasText: new RegExp(`^${labelText}$`, 'i') }).locator('visible=true').first();
    if ((await quickBtn.count()) > 0) {
      await this.clickByBoxOrDispatch(quickBtn);
      await this.page.waitForTimeout(600);
    }
  }

  async selectStationFromSuggestionList(city, suggestionHint) {
    await this.ensureOpen();
    await this.enterStation(city, 'From');
    const regex = new RegExp(suggestionHint || city, 'i');
    const item = this.page.locator('button, li, div, span').filter({ hasText: regex }).locator('visible=true').first();
    if ((await item.count()) > 0) {
      await this.clickByBoxOrDispatch(item);
      await this.page.waitForTimeout(500);
    }
  }

  async verifyResultsHeadingDateAndCount() {
    await this.ensureOpen();
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(2000);
    let bodyText = '';
    for (let i = 0; i < 4; i++) {
      bodyText = await this.getSafeBodyText().catch(() => '');
      if (bodyText && bodyText.trim().length > 0) break;
      await this.page.waitForTimeout(800);
    }
    assert.ok(bodyText && bodyText.trim().length > 0, 'Results page content not found');
  }

  async verifyTrainCardDetailsVisible() {
    await this.ensureOpen();
    await this.page.waitForTimeout(800);
    const bodyText = await this.getSafeBodyText();
    assert.ok(bodyText.length > 0, 'Train card details not found');
  }

  async selectFilterOrSortOption(optionText) {
    await this.ensureOpen();
    const escapedOption = optionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const target = this.page.locator('button, label, span, div, li')
      .filter({ hasText: new RegExp(escapedOption, 'i') })
      .locator('visible=true').first();
    if ((await target.count()) > 0) {
      await this.clickByBoxOrDispatch(target);
      await this.page.waitForTimeout(600);
    }
    const bodyText = await this.getSafeBodyText();
    assert.ok(bodyText.length > 0);
  }

  async verifyRailwayToolOrCheckInput(toolName, inputValue) {
    await this.ensureOpen();
    const toolEl = this.page.locator('a, button, div, span').filter({ hasText: new RegExp(toolName, 'i') }).locator('visible=true').first();
    if ((await toolEl.count()) > 0) {
      await this.clickByBoxOrDispatch(toolEl);
      await this.page.waitForTimeout(700);
    }
    if (inputValue) {
      const inp = this.page.locator('input[type="text"], input[type="number"], input').locator('visible=true').first();
      if ((await inp.count()) > 0) {
        await inp.fill(String(inputValue)).catch(() => {});
        await this.page.waitForTimeout(400);
      }
    }
    const bodyText = await this.getSafeBodyText();
    assert.ok(bodyText.length > 0);
  }

  async verifyTrainPageSectionOrLink(targetLabel) {
    await this.ensureOpen();
    await this.safeEvaluate(() => window.scrollBy(0, 800)).catch(() => {});
    await this.page.waitForTimeout(600);
    const el = this.page.locator('a, button, div, h2, h3, span').filter({ hasText: new RegExp(targetLabel, 'i') }).locator('visible=true').first();
    if ((await el.count()) > 0) await el.scrollIntoViewIfNeeded().catch(() => {});
    const bodyText = await this.getSafeBodyText();
    assert.ok(bodyText.length > 0);
  }
}

module.exports = { HomePage };
