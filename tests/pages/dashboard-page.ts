import { Page, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class DashboardPage extends BasePage {
  private readonly welcomeMessage = '[data-testid="welcome-message"]';
  private readonly quickStats = '[data-testid="quick-stats"]';
  private readonly recentActivities = '[data-testid="recent-activities"]';
  private readonly policySummary = '[data-testid="policy-summary"]';

  constructor(page: Page) {
    super(page);
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/.*dashboard/);
    await expect(this.page.locator(this.welcomeMessage)).toBeVisible();
    await expect(this.page.locator(this.quickStats)).toBeVisible();
  }

  async verifyUserWelcome(username: string): Promise<void> {
    const welcomeText = await this.page.locator(this.welcomeMessage).textContent();
    expect(welcomeText).toContain(username);
  }

  async verifyQuickStats(): Promise<void> {
    const stats = this.page.locator(this.quickStats).locator('.ant-statistic');
    const count = await stats.count();
    expect(count).toBeGreaterThan(0);
    
    for (let i = 0; i < count; i++) {
      await expect(stats.nth(i)).toBeVisible();
    }
  }

  async navigateToPolicies(): Promise<void> {
    await this.navigateToMenuItem('Policies');
    await this.page.waitForURL('**/policies');
  }

  async navigateToCustomers(): Promise<void> {
    await this.navigateToMenuItem('Customers');
    await this.page.waitForURL('**/customers');
  }

  async navigateToClaims(): Promise<void> {
    await this.navigateToMenuItem('Claims');
    await this.page.waitForURL('**/claims');
  }

  async verifyRecentActivities(): Promise<void> {
    await expect(this.page.locator(this.recentActivities)).toBeVisible();
    const activities = this.page.locator(this.recentActivities).locator('.ant-list-item');
    const count = await activities.count();
    expect(count).toBeGreaterThan(0);
  }

  async verifyPolicySummary(): Promise<void> {
    await expect(this.page.locator(this.policySummary)).toBeVisible();
  }

  async clickQuickAction(actionText: string): Promise<void> {
    await this.page.locator('button').filter({ hasText: actionText }).click();
    await this.waitForPageLoad();
  }

  async verifyQuickActions(): Promise<void> {
    const actions = ['New Policy', 'New Claim', 'New Customer'];
    for (const action of actions) {
      await expect(this.page.locator('button').filter({ hasText: action })).toBeVisible();
    }
  }

  async searchInDashboard(searchTerm: string): Promise<void> {
    const searchInput = this.page.locator('.ant-input-search input');
    await searchInput.fill(searchTerm);
    await searchInput.press('Enter');
    await this.waitForPageLoad();
  }
}