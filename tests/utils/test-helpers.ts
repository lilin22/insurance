import { Page, expect, Locator } from '@playwright/test';

export class TestHelpers {
  constructor(private page: Page) {}

  async waitForNetworkIdle(timeout = 5000): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  async waitForLoadingToComplete(): Promise<void> {
    await this.page.waitForSelector('.ant-spin', { state: 'detached', timeout: 10000 });
    await this.page.waitForSelector('.ant-skeleton', { state: 'detached', timeout: 10000 });
  }

  async waitForAntdTableToLoad(): Promise<void> {
    await this.page.waitForSelector('.ant-table-empty', { state: 'detached', timeout: 15000 });
    await this.page.waitForSelector('.ant-table-loading', { state: 'detached', timeout: 15000 });
  }

  async fillAntdFormField(fieldName: string, value: string): Promise<void> {
    const input = this.page.locator(`[data-testid="${fieldName}"]`);
    await input.fill(value);
  }

  async selectAntdDropdown(dropdownName: string, optionText: string): Promise<void> {
    const dropdown = this.page.locator(`[data-testid="${dropdownName}"]`);
    await dropdown.click();
    await this.page.locator(`.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item`).filter({ hasText: optionText }).click();
  }

  async clickAntdButton(buttonText: string): Promise<void> {
    await this.page.locator('button').filter({ hasText: buttonText }).click();
  }

  async verifyToastMessage(expectedMessage: string): Promise<void> {
    const toast = this.page.locator('.ant-message-notice');
    await expect(toast).toContainText(expectedMessage);
  }

  async verifyModalTitle(expectedTitle: string): Promise<void> {
    const modalTitle = this.page.locator('.ant-modal-title');
    await expect(modalTitle).toContainText(expectedTitle);
  }

  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ 
      path: `test-results/screenshots/${name}-${Date.now()}.png`,
      fullPage: true 
    });
  }

  async waitForAntdNotification(): Promise<void> {
    await this.page.waitForSelector('.ant-notification', { timeout: 5000 });
  }

  async getTableRowCount(): Promise<number> {
    return await this.page.locator('.ant-table-row').count();
  }

  async verifyTableHasData(): Promise<void> {
    await expect(this.page.locator('.ant-table-row')).not.toHaveCount(0);
  }

  async searchInTable(searchTerm: string): Promise<void> {
    const searchInput = this.page.locator('.ant-input-search input');
    await searchInput.fill(searchTerm);
    await searchInput.press('Enter');
    await this.waitForAntdTableToLoad();
  }

  async paginateToNext(): Promise<void> {
    await this.page.locator('.ant-pagination-next').click();
    await this.waitForAntdTableToLoad();
  }

  async verifyElementVisible(selector: string): Promise<void> {
    await expect(this.page.locator(selector)).toBeVisible();
  }

  async verifyElementNotVisible(selector: string): Promise<void> {
    await expect(this.page.locator(selector)).not.toBeVisible();
  }

  async waitForUrlToContain(path: string, timeout = 10000): Promise<void> {
    await this.page.waitForURL(`**${path}`, { timeout });
  }
}