import { Page, Locator, expect } from '@playwright/test';
import { TestHelpers } from '../utils/test-helpers';
import { Logger } from '../utils/logger';

export abstract class BasePage {
  protected page: Page;
  protected helpers: TestHelpers;
  protected logger: Logger;

  constructor(page: Page) {
    this.page = page;
    this.helpers = new TestHelpers(page);
    this.logger = Logger.getInstance();
  }

  protected async waitForPageLoad(): Promise<void> {
    this.logger.debug('Waiting for page to load completely');
    await this.page.waitForLoadState('networkidle');
    await this.helpers.waitForLoadingToComplete();
    this.logger.debug('Page load completed');
  }

  protected async verifyPageTitle(expectedTitle: string): Promise<void> {
    this.logger.debug(`Verifying page title: ${expectedTitle}`);
    await expect(this.page).toHaveTitle(expectedTitle);
    this.logger.info(`Page title verified: ${expectedTitle}`);
  }

  protected async verifyBreadcrumb(path: string[]): Promise<void> {
    this.logger.debug(`Verifying breadcrumb path: ${path.join(' > ')}`);
    for (const item of path) {
      await expect(this.page.locator('.ant-breadcrumb').filter({ hasText: item })).toBeVisible();
    }
    this.logger.info(`Breadcrumb verified: ${path.join(' > ')}`);
  }

  protected async verifyPageHeader(expectedHeader: string): Promise<void> {
    this.logger.debug(`Verifying page header: ${expectedHeader}`);
    const header = this.page.locator('h1').first();
    await expect(header).toContainText(expectedHeader);
    this.logger.info(`Page header verified: ${expectedHeader}`);
  }

  protected async navigateToMenuItem(menuText: string): Promise<void> {
    this.logger.info(`Navigating to menu item: ${menuText}`);
    await this.page.locator('.ant-menu-item').filter({ hasText: menuText }).click();
    await this.waitForPageLoad();
    this.logger.info(`Navigation to ${menuText} completed`);
  }

  protected async verifySuccessMessage(expectedMessage: string): Promise<void> {
    this.logger.debug(`Waiting for success message: ${expectedMessage}`);
    await this.helpers.waitForAntdNotification();
    await this.helpers.verifyToastMessage(expectedMessage);
    this.logger.info(`Success message verified: ${expectedMessage}`);
  }

  protected async verifyErrorMessage(expectedMessage: string): Promise<void> {
    this.logger.debug(`Waiting for error message: ${expectedMessage}`);
    await this.helpers.waitForAntdNotification();
    await this.helpers.verifyToastMessage(expectedMessage);
    this.logger.warning(`Error message verified: ${expectedMessage}`);
  }

  protected async openModal(buttonText: string): Promise<void> {
    this.logger.info(`Opening modal with button: ${buttonText}`);
    await this.helpers.clickAntdButton(buttonText);
    await expect(this.page.locator('.ant-modal')).toBeVisible();
    this.logger.debug('Modal opened successfully');
  }

  protected async closeModal(): Promise<void> {
    this.logger.info('Closing modal');
    await this.page.locator('.ant-modal-close').click();
    await expect(this.page.locator('.ant-modal')).not.toBeVisible();
    this.logger.debug('Modal closed successfully');
  }

  protected async submitForm(): Promise<void> {
    this.logger.info('Submitting form');
    await this.page.locator('button[type="submit"]').click();
    await this.waitForPageLoad();
    this.logger.debug('Form submitted successfully');
  }

  protected async fillFormField(fieldName: string, value: string): Promise<void> {
    this.logger.debug(`Filling form field: ${fieldName} with value: ${value}`);
    await this.helpers.fillAntdFormField(fieldName, value);
    this.logger.debug(`Form field ${fieldName} filled successfully`);
  }

  protected async selectDropdownOption(dropdownName: string, optionText: string): Promise<void> {
    this.logger.debug(`Selecting dropdown option: ${optionText} from ${dropdownName}`);
    await this.helpers.selectAntdDropdown(dropdownName, optionText);
    this.logger.debug(`Dropdown option ${optionText} selected successfully`);
  }

  protected async verifyTableHeaders(expectedHeaders: string[]): Promise<void> {
    this.logger.debug(`Verifying table headers: ${expectedHeaders.join(', ')}`);
    for (const header of expectedHeaders) {
      await expect(this.page.locator('.ant-table-thead').filter({ hasText: header })).toBeVisible();
    }
    this.logger.info(`Table headers verified: ${expectedHeaders.join(', ')}`);
  }

  protected async getTableData(): Promise<string[][]> {
    this.logger.debug('Retrieving table data');
    const rows = this.page.locator('.ant-table-row');
    const rowCount = await rows.count();
    const tableData: string[][] = [];

    for (let i = 0; i < rowCount; i++) {
      const cells = rows.nth(i).locator('.ant-table-cell');
      const cellCount = await cells.count();
      const rowData: string[] = [];

      for (let j = 0; j < cellCount; j++) {
        const cellText = await cells.nth(j).textContent();
        rowData.push(cellText?.trim() || '');
      }
      tableData.push(rowData);
    }

    this.logger.debug(`Retrieved ${tableData.length} rows of table data`);
    return tableData;
  }

  protected async searchInTable(searchTerm: string): Promise<void> {
    this.logger.info(`Searching in table with term: ${searchTerm}`);
    await this.helpers.searchInTable(searchTerm);
    this.logger.debug(`Table search completed for term: ${searchTerm}`);
  }

  protected async verifySearchResults(expectedCount: number): Promise<void> {
    this.logger.debug(`Verifying search results count: expected ${expectedCount}`);
    const actualCount = await this.helpers.getTableRowCount();
    expect(actualCount).toBe(expectedCount);
    this.logger.info(`Search results verified: ${actualCount} items found`);
  }

  protected async takeScreenshot(name: string): Promise<void> {
    this.logger.debug(`Taking screenshot: ${name}`);
    await this.helpers.takeScreenshot(name);
    this.logger.info(`Screenshot captured: ${name}`);
  }

  abstract verifyPageLoaded(): Promise<void>;
}