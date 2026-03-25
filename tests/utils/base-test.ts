import { test as base, expect, Page } from '@playwright/test';
import { Logger, LogLevel } from './logger';
import { LoginPage } from '../pages/login-page';
import { DashboardPage } from '../pages/dashboard-page';
import { PolicyPage } from '../pages/policy-page';
import { AuthHelper } from './auth-helper';

export interface TestFixtures {
  logger: Logger;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  policyPage: PolicyPage;
  authHelper: AuthHelper;
  logLevel: LogLevel;
}

export const test = base.extend<TestFixtures>({
  logLevel: [LogLevel.INFO, { option: true }],

  logger: async ({ page, logLevel }, use) => {
    const logger = Logger.getInstance();
    logger.setLogLevel(logLevel);
    
    await use(logger);
  },

  loginPage: async ({ page, logger }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  dashboardPage: async ({ page, logger }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  policyPage: async ({ page, logger }, use) => {
    const policyPage = new PolicyPage(page);
    await use(policyPage);
  },

  authHelper: async ({ page, logger }, use) => {
    const authHelper = new AuthHelper(page);
    await use(authHelper);
  },

  page: async ({ page, logger }, use) => {
    page.on('console', msg => {
      if (msg.type() === 'error') {
        logger.error('Browser console error', { 
          text: msg.text(),
          location: msg.location()
        });
      } else if (msg.type() === 'warning') {
        logger.warning('Browser console warning', { 
          text: msg.text(),
          location: msg.location()
        });
      }
    });

    page.on('pageerror', error => {
      logger.error('Page error occurred', { 
        error: error.message,
        stack: error.stack
      });
    });

    page.on('requestfailed', request => {
      logger.error('Request failed', {
        url: request.url(),
        method: request.method(),
        failure: request.failure()?.errorText
      });
    });

    await use(page);
  }
});

export { expect } from '@playwright/test';

export function describe(name: string, fn: () => void) {
  test.describe(name, fn);
}

export function it(name: string, fn: (params: any) => Promise<void>) {
  test(name, fn);
}

export function beforeAll(fn: (params: any) => Promise<void>) {
  test.beforeAll(fn);
}

export function beforeEach(fn: (params: any) => Promise<void>) {
  test.beforeEach(fn);
}

export function afterEach(fn: (params: any) => Promise<void>) {
  test.afterEach(fn);
}

export function afterAll(fn: (params: any) => Promise<void>) {
  test.afterAll(fn);
}