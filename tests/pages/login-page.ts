import { Page, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class LoginPage extends BasePage {
  private readonly usernameInput = '[data-testid="username"]';
  private readonly passwordInput = '[data-testid="password"]';
  private readonly loginButton = '[data-testid="login-button"]';
  private readonly errorMessage = '.ant-alert-error';

  constructor(page: Page) {
    super(page);
  }

  async navigateToLogin(): Promise<void> {
    await this.page.goto('/login');
    await this.verifyPageLoaded();
  }

  async fillUsername(username: string): Promise<void> {
    await this.page.fill(this.usernameInput, username);
  }

  async fillPassword(password: string): Promise<void> {
    await this.page.fill(this.passwordInput, password);
  }

  async clickLogin(): Promise<void> {
    await this.page.click(this.loginButton);
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLogin();
    await this.page.waitForURL('**/dashboard', { timeout: 15000 });
  }

  async verifyLoginSuccess(): Promise<void> {
    await expect(this.page).toHaveURL(/.*dashboard/);
    await expect(this.page.locator('[data-testid="user-menu"]')).toBeVisible();
  }

  async verifyLoginError(expectedError: string): Promise<void> {
    await expect(this.page.locator(this.errorMessage)).toContainText(expectedError);
  }

  async verifyPageLoaded(): Promise<void> {
    await expect(this.page.locator(this.usernameInput)).toBeVisible();
    await expect(this.page.locator(this.passwordInput)).toBeVisible();
    await expect(this.page.locator(this.loginButton)).toBeVisible();
    await expect(this.page).toHaveURL(/.*login/);
  }

  async verifyRememberMeFunctionality(): Promise<void> {
    const rememberMeCheckbox = this.page.locator('.ant-checkbox-wrapper');
    await rememberMeCheckbox.click();
    await expect(rememberMeCheckbox.locator('.ant-checkbox-checked')).toBeVisible();
  }

  async verifyForgotPasswordLink(): Promise<void> {
    const forgotPasswordLink = this.page.locator('a').filter({ hasText: 'Forgot Password' });
    await expect(forgotPasswordLink).toBeVisible();
    await forgotPasswordLink.click();
    await expect(this.page).toHaveURL(/.*forgot-password/);
  }
}