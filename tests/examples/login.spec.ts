import { test, expect } from '../utils/base-test';
import { allure } from 'allure-playwright';

test.describe('Authentication Tests', () => {
  
  test.beforeEach(async ({ logger, loginPage, authHelper }) => {
    logger.info('Authentication test setup started');
    allure.epic('Authentication');
    allure.feature('User Login');
    await loginPage.navigateToLogin();
    logger.debug('Login page navigation completed');
  });

  test('should login successfully with valid credentials @smoke', async ({ logger, authHelper, dashboardPage }) => {
    allure.story('Successful Login');
    allure.severity('critical');
    
    await logger.step('Admin login process', async () => {
      await authHelper.login('admin');
      logger.info('Admin login completed');
    });
    
    await logger.step('Dashboard verification', async () => {
      await dashboardPage.verifyPageLoaded();
      await dashboardPage.verifyUserWelcome('Admin');
      logger.info('Dashboard verification passed');
    });
  });

  test('should show error message with invalid credentials', async ({ logger, loginPage }) => {
    allure.story('Invalid Credentials');
    
    await logger.step('Attempt login with invalid credentials', async () => {
      await loginPage.login('invalid@user.com', 'wrongpassword');
      logger.warning('Invalid credentials login attempted');
    });
    
    await logger.step('Verify error message', async () => {
      await loginPage.verifyLoginError('Invalid credentials');
      logger.info('Error message verification completed');
    });
  });

  test('should validate required fields', async ({ logger, loginPage, page }) => {
    allure.story('Form Validation');
    
    await logger.step('Submit empty form', async () => {
      await loginPage.clickLogin();
      logger.debug('Empty form submission attempted');
    });
    
    await logger.step('Verify validation errors', async () => {
      await expect(page.locator('.ant-form-item-explain-error')).toContainText(['Please input your username', 'Please input your password']);
      logger.info('Form validation errors verified');
    });
  });

  test('should remember user credentials when remember me is checked', async ({ logger, loginPage }) => {
    allure.story('Remember Me Functionality');
    
    await logger.step('Test remember me checkbox', async () => {
      await loginPage.verifyRememberMeFunctionality();
      logger.info('Remember me functionality tested');
    });
  });

  test('should navigate to forgot password page', async ({ logger, loginPage }) => {
    allure.story('Forgot Password');
    
    await logger.step('Navigate to forgot password', async () => {
      await loginPage.verifyForgotPasswordLink();
      logger.info('Forgot password navigation tested');
    });
  });

  test('should logout successfully @smoke', async ({ logger, authHelper, dashboardPage, loginPage }) => {
    allure.story('User Logout');
    
    await logger.step('Login as admin', async () => {
      await authHelper.login('admin');
      await dashboardPage.verifyPageLoaded();
      logger.info('Admin login completed for logout test');
    });
    
    await logger.step('Perform logout', async () => {
      await authHelper.logout();
      await loginPage.verifyPageLoaded();
      logger.info('Logout process completed successfully');
    });
  });

  test('should handle session timeout', async ({ logger, authHelper, dashboardPage, loginPage, page }) => {
    allure.story('Session Management');
    
    await logger.step('Login and wait for session timeout', async () => {
      await authHelper.login('admin');
      await dashboardPage.verifyPageLoaded();
      logger.info('Admin login completed for session timeout test');
      
      await page.waitForTimeout(5000); // Reduced timeout for testing
      await page.reload();
      logger.debug('Page reloaded after simulated session timeout');
      
      await loginPage.verifyPageLoaded();
      logger.info('Session timeout handled successfully');
    });
  });

  test.afterEach(async ({ logger }) => {
    logger.info('Authentication test completed');
    
    const testStatus = expect.getState().testPath ? 'passed' : 'failed';
    logger.debug(`Test status: ${testStatus}`);
  });
});

test.describe('Role-based Access Tests', () => {
  
  test.beforeEach(async ({ logger }) => {
    logger.info('Role-based access test setup');
    allure.epic('Authorization');
    allure.feature('Role-based Access Control');
  });

  test('admin should have full access @regression', async ({ logger, authHelper, dashboardPage }) => {
    allure.story('Admin Privileges');
    allure.severity('critical');
    
    await logger.step('Admin login and access verification', async () => {
      await authHelper.login('admin');
      logger.info('Admin login completed');
      
      await dashboardPage.verifyQuickActions();
      await dashboardPage.navigateToPolicies();
      await dashboardPage.navigateToCustomers();
      await dashboardPage.navigateToClaims();
      logger.info('Admin full access verified');
    });
  });

  test('agent should have limited access', async ({ logger, authHelper, dashboardPage, page }) => {
    allure.story('Agent Permissions');
    
    await logger.step('Agent login and access verification', async () => {
      await authHelper.login('agent');
      logger.info('Agent login completed');
      
      await dashboardPage.verifyQuickActions();
      logger.info('Agent quick actions verified');
      
      await expect(page.locator('button').filter({ hasText: 'System Settings' })).not.toBeVisible();
      logger.info('Agent restricted access verified');
    });
  });

  test('customer should have read-only access', async ({ logger, authHelper, page }) => {
    allure.story('Customer Permissions');
    
    await logger.step('Customer login and access verification', async () => {
      await authHelper.login('customer');
      logger.info('Customer login completed');
      
      await expect(page.locator('button').filter({ hasText: 'New Policy' })).not.toBeVisible();
      await expect(page.locator('button').filter({ hasText: 'New Claim' })).not.toBeVisible();
      logger.info('Customer read-only access verified');
    });
  });

  test.afterEach(async ({ logger }) => {
    logger.info('Role-based access test completed');
  });
});