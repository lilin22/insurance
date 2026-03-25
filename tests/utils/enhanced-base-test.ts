import { test as base, expect, Page } from '@playwright/test';
import { Logger, LogLevel } from './logger';
import { ElementUtils } from './element-utils';
import { TestConfigManager } from '../config/test-config';
import { AuthWorkflows } from '../workflows/auth-workflows';
import { PolicyWorkflows } from '../workflows/policy-workflows';
import { TestDataFactory, StaticTestData } from '../data/test-data';

export interface EnhancedTestFixtures {
  // 核心工具
  logger: Logger;
  elementUtils: ElementUtils;
  config: TestConfigManager;
  
  // 工作流程
  authWorkflows: AuthWorkflows;
  policyWorkflows: PolicyWorkflows;
  
  // 测试数据
  testDataFactory: typeof TestDataFactory;
  staticTestData: typeof StaticTestData;
  
  // 配置选项
  logLevel: LogLevel;
  testEnvironment: string;
}

export const enhancedTest = base.extend<EnhancedTestFixtures>({
  // 配置选项
  logLevel: [LogLevel.INFO, { option: true }],
  testEnvironment: ['local', { option: true }],

  // 核心工具
  config: async ({}, use) => {
    const config = TestConfigManager.getInstance();
    await use(config);
  },

  logger: async ({ page, logLevel }, use) => {
    const logger = Logger.getInstance();
    logger.setLogLevel(logLevel);
    
    // 设置测试名称
    const testName = expect.getState().currentTestName || 'Unknown Test';
    logger.setTestName(testName);
    
    await use(logger);
  },

  elementUtils: async ({ page, logger }, use) => {
    const elementUtils = new ElementUtils(page, logger);
    await use(elementUtils);
  },

  // 工作流程
  authWorkflows: async ({ page, logger, config }, use) => {
    const authWorkflows = new AuthWorkflows(page);
    await use(authWorkflows);
  },

  policyWorkflows: async ({ page, logger, config }, use) => {
    const policyWorkflows = new PolicyWorkflows(page);
    await use(policyWorkflows);
  },

  // 测试数据
  testDataFactory: async ({}, use) => {
    await use(TestDataFactory);
  },

  staticTestData: async ({}, use) => {
    await use(StaticTestData);
  },

  // 增强的页面配置
  page: async ({ page, logger }, use) => {
    // 浏览器控制台监听
    page.on('console', msg => {
      switch (msg.type()) {
        case 'error':
          logger.error('浏览器控制台错误', { 
            text: msg.text(),
            location: msg.location()
          });
          break;
        case 'warning':
          logger.warning('浏览器控制台警告', { 
            text: msg.text(),
            location: msg.location()
          });
          break;
        case 'info':
          logger.debug('浏览器控制台信息', { 
            text: msg.text(),
            location: msg.location()
          });
          break;
      }
    });

    // 页面错误监听
    page.on('pageerror', error => {
      logger.error('页面错误', { 
        error: error.message,
        stack: error.stack
      });
    });

    // 请求失败监听
    page.on('requestfailed', request => {
      logger.error('请求失败', {
        url: request.url(),
        method: request.method(),
        failure: request.failure()?.errorText
      });
    });

    // 响应监听（用于性能监控）
    page.on('response', response => {
      if (response.status() >= 400) {
        logger.warning('HTTP错误响应', {
          url: response.url(),
          status: response.status(),
          method: response.request().method()
        });
      }
    });

    await use(page);
  }
});

// 导出增强的测试函数
export { expect } from '@playwright/test';

// 增强的测试组织函数
export function describe(name: string, fn: () => void) {
  enhancedTest.describe(name, fn);
}

export function it(name: string, fn: (params: any) => Promise<void>) {
  enhancedTest(name, fn);
}

export function beforeAll(fn: (params: any) => Promise<void>) {
  enhancedTest.beforeAll(fn);
}

export function beforeEach(fn: (params: any) => Promise<void>) {
  enhancedTest.beforeEach(fn);
}

export function afterEach(fn: (params: any) => Promise<void>) {
  enhancedTest.afterEach(fn);
}

export function afterAll(fn: (params: any) => Promise<void>) {
  enhancedTest.afterAll(fn);
}

// 测试装饰器
export function smokeTest(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;
  descriptor.value = function (...args: any[]) {
    return enhancedTest(propertyKey, async () => {
      await originalMethod.apply(this, args);
    });
  };
  return descriptor;
}

export function regressionTest(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;
  descriptor.value = function (...args: any[]) {
    return enhancedTest(propertyKey, async () => {
      await originalMethod.apply(this, args);
    });
  };
  return descriptor;
}

// 测试辅助函数
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError!;
}

export function generateTestId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}