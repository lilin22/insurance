import { Page, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class PolicyPage extends BasePage {
  private readonly policyTable = '.ant-table';
  private readonly createPolicyButton = '[data-testid="create-policy-button"]';
  private readonly searchInput = '.ant-input-search input';
  private readonly filterDropdown = '[data-testid="policy-status-filter"]';

  constructor(page: Page) {
    super(page);
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/.*policies/);
    await expect(this.page.locator(this.policyTable)).toBeVisible();
    await expect(this.page.locator(this.createPolicyButton)).toBeVisible();
  }

  async openCreatePolicyModal(): Promise<void> {
    await this.page.click(this.createPolicyButton);
    await expect(this.page.locator('.ant-modal')).toBeVisible();
  }

  async createNewPolicy(policyData: {
    policyNumber: string;
    customerName: string;
    policyType: string;
    premium: string;
    startDate: string;
    endDate: string;
  }): Promise<void> {
    await this.openCreatePolicyModal();
    
    await this.fillFormField('policyNumber', policyData.policyNumber);
    await this.fillFormField('customerName', policyData.customerName);
    await this.selectDropdownOption('policyType', policyData.policyType);
    await this.fillFormField('premium', policyData.premium);
    await this.fillFormField('startDate', policyData.startDate);
    await this.fillFormField('endDate', policyData.endDate);
    
    await this.submitForm();
    await this.verifySuccessMessage('Policy created successfully');
  }

  async searchPolicy(policyNumber: string): Promise<void> {
    await this.page.fill(this.searchInput, policyNumber);
    await this.page.press(this.searchInput, 'Enter');
    await this.waitForPageLoad();
  }

  async verifyPolicyInTable(policyNumber: string): Promise<void> {
    const policyRow = this.page.locator(this.policyTable).locator('tr').filter({ hasText: policyNumber });
    await expect(policyRow).toBeVisible();
  }

  async filterByStatus(status: string): Promise<void> {
    await this.page.click(this.filterDropdown);
    await this.page.locator('.ant-select-item').filter({ hasText: status }).click();
    await this.waitForPageLoad();
  }

  async viewPolicyDetails(policyNumber: string): Promise<void> {
    const viewButton = this.page.locator('tr').filter({ hasText: policyNumber }).locator('button').filter({ hasText: 'View' });
    await viewButton.click();
    await this.page.waitForURL(`**/policies/${policyNumber}`);
  }

  async editPolicy(policyNumber: string, updatedData: { premium?: string }): Promise<void> {
    const editButton = this.page.locator('tr').filter({ hasText: policyNumber }).locator('button').filter({ hasText: 'Edit' });
    await editButton.click();
    
    if (updatedData.premium) {
      await this.fillFormField('premium', updatedData.premium);
    }
    
    await this.submitForm();
    await this.verifySuccessMessage('Policy updated successfully');
  }

  async deletePolicy(policyNumber: string): Promise<void> {
    const deleteButton = this.page.locator('tr').filter({ hasText: policyNumber }).locator('button').filter({ hasText: 'Delete' });
    await deleteButton.click();
    
    await this.page.click('.ant-modal .ant-btn-danger');
    await this.verifySuccessMessage('Policy deleted successfully');
  }

  async verifyPolicyStatus(policyNumber: string, expectedStatus: string): Promise<void> {
    const statusCell = this.page.locator('tr').filter({ hasText: policyNumber }).locator('.ant-tag');
    await expect(statusCell).toContainText(expectedStatus);
  }

  async exportPolicies(): Promise<void> {
    await this.page.click('button').filter({ hasText: 'Export' });
    await this.page.waitForEvent('download');
  }

  async verifyPagination(): Promise<void> {
    const pagination = this.page.locator('.ant-pagination');
    await expect(pagination).toBeVisible();
  }

  async getTotalPolicyCount(): Promise<number> {
    const totalText = await this.page.locator('.ant-pagination-total-text').textContent();
    const match = totalText?.match(/Total (\d+) items/);
    return match ? parseInt(match[1]) : 0;
  }
}