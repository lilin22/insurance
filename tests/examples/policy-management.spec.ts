import { test, expect } from '@playwright/test';
import { PolicyPage } from '../pages/policy-page';
import { AuthHelper } from '../utils/auth-helper';

test.describe('Policy Management Tests', () => {
  let policyPage: PolicyPage;
  let authHelper: AuthHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    policyPage = new PolicyPage(page);
    await authHelper.login('admin');
    await page.goto('/policies');
    await policyPage.verifyPageLoaded();
  });

  test('should display policies table with correct columns @smoke', async ({ page }) => {
    await policyPage.verifyTableHeaders([
      'Policy Number',
      'Customer Name',
      'Policy Type',
      'Premium',
      'Status',
      'Actions'
    ]);
  });

  test('should create new policy successfully @regression', async ({ page }) => {
    const policyData = {
      policyNumber: `POL-${Date.now()}`,
      customerName: 'John Smith',
      policyType: 'Auto Insurance',
      premium: '1200',
      startDate: '2024-01-01',
      endDate: '2024-12-31'
    };

    await policyPage.createNewPolicy(policyData);
    await policyPage.verifyPolicyInTable(policyData.policyNumber);
  });

  test('should search for existing policy', async ({ page }) => {
    const searchTerm = 'POL-12345';
    await policyPage.searchPolicy(searchTerm);
    
    const tableData = await policyPage.getTableData();
    const found = tableData.some(row => row.some(cell => cell.includes(searchTerm)));
    expect(found).toBeTruthy();
  });

  test('should filter policies by status', async ({ page }) => {
    await policyPage.filterByStatus('Active');
    
    const statusCells = page.locator('.ant-table-row .ant-tag');
    const count = await statusCells.count();
    
    for (let i = 0; i < count; i++) {
      await expect(statusCells.nth(i)).toContainText('Active');
    }
  });

  test('should edit existing policy', async ({ page }) => {
    const policyNumber = 'POL-12345';
    const newPremium = '1500';
    
    await policyPage.editPolicy(policyNumber, { premium: newPremium });
    
    const premiumCell = page.locator('tr').filter({ hasText: policyNumber }).locator('td').nth(3);
    await expect(premiumCell).toContainText(newPremium);
  });

  test('should view policy details', async ({ page }) => {
    const policyNumber = 'POL-12345';
    await policyPage.viewPolicyDetails(policyNumber);
    
    await expect(page).toHaveURL(`**/policies/${policyNumber}`);
    await expect(page.locator('h1')).toContainText(policyNumber);
  });

  test('should delete policy with confirmation', async ({ page }) => {
    const policyNumber = `POL-DELETE-${Date.now()}`;
    
    const policyData = {
      policyNumber: policyNumber,
      customerName: 'Test Customer',
      policyType: 'Test Policy',
      premium: '1000',
      startDate: '2024-01-01',
      endDate: '2024-12-31'
    };

    await policyPage.createNewPolicy(policyData);
    await policyPage.verifyPolicyInTable(policyNumber);
    
    const initialCount = await policyPage.getTotalPolicyCount();
    await policyPage.deletePolicy(policyNumber);
    
    await page.waitForTimeout(2000);
    const finalCount = await policyPage.getTotalPolicyCount();
    expect(finalCount).toBeLessThan(initialCount);
  });

  test('should export policies to CSV', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await policyPage.exportPolicies();
    const download = await downloadPromise;
    
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);
  });

  test('should validate policy form fields', async ({ page }) => {
    await policyPage.openCreatePolicyModal();
    await policyPage.submitForm();
    
    await expect(page.locator('.ant-form-item-explain-error')).toHaveCount(6);
  });

  test('should handle pagination correctly', async ({ page }) => {
    await policyPage.verifyPagination();
    
    const initialData = await policyPage.getTableData();
    await policyPage.paginateToNext();
    
    const newData = await policyPage.getTableData();
    expect(newData).not.toEqual(initialData);
  });
});

test.describe('Policy Management - Visual Tests', () => {
  test('should match policy page screenshot @visual', async ({ page }) => {
    const authHelper = new AuthHelper(page);
    await authHelper.login('admin');
    await page.goto('/policies');
    
    await expect(page).toHaveScreenshot('policy-page.png', {
      maxDiffPixels: 100,
      animations: 'disabled'
    });
  });

  test('should match create policy modal screenshot', async ({ page }) => {
    const authHelper = new AuthHelper(page);
    const policyPage = new PolicyPage(page);
    
    await authHelper.login('admin');
    await page.goto('/policies');
    await policyPage.openCreatePolicyModal();
    
    await expect(page.locator('.ant-modal')).toHaveScreenshot('create-policy-modal.png', {
      maxDiffPixels: 50
    });
  });
});