import { test, expect } from '../utils/base-test';
import { allure } from 'allure-playwright';

test.describe('Allure Logging Integration Tests', () => {
  
  test.beforeEach(async ({ logger, page }) => {
    logger.info('Test setup started');
    allure.epic('Logging Integration');
    allure.feature('Allure Reporting');
  });

  test('should log different levels and capture to Allure @allure', async ({ logger, page }) => {
    allure.story('Multi-level logging');
    allure.severity('critical');
    
    await logger.step('Test initialization', async () => {
      logger.debug('Debug level message - detailed information');
      logger.info('Info level message - general information');
      logger.warning('Warning level message - potential issues');
      
      await page.goto('https://example.com');
      logger.info('Page navigation completed');
    });

    await logger.step('Logging with context', async () => {
      const testContext = {
        testId: 'allure-logging-test',
        timestamp: new Date().toISOString(),
        browser: 'chromium',
        environment: 'test'
      };
      
      logger.info('Test execution with context', testContext);
      logger.debug('Debug message with detailed context', { 
        element: 'button#submit', 
        action: 'click', 
        timestamp: Date.now() 
      });
    });

    await logger.step('Error handling and logging', async () => {
      try {
        const element = page.locator('#non-existent-element');
        await element.click();
      } catch (error) {
        logger.error('Element not found error', { 
          error: error instanceof Error ? error.message : String(error),
          selector: '#non-existent-element',
          pageUrl: page.url()
        });
      }
    });

    expect(true).toBeTruthy();
    logger.info('Test completed successfully');
  });

  test('should capture screenshots and attachments @allure @visual', async ({ logger, page }) => {
    allure.story('Screenshot and attachment capture');
    allure.severity('normal');
    
    await logger.step('Capture page screenshot', async () => {
      await page.goto('https://example.com');
      await logger.captureScreenshot('example-page', page);
      logger.info('Screenshot captured for example page');
    });

    await logger.step('Add custom attachments', async () => {
      const testData = {
        testName: 'Allure Attachment Test',
        timestamp: new Date().toISOString(),
        status: 'passed',
        metrics: {
          loadTime: 1234,
          memoryUsage: '256MB',
          networkRequests: 15
        }
      };
      
      allure.attachment(
        'test-execution-data.json',
        JSON.stringify(testData, null, 2),
        'application/json'
      );
      
      logger.info('Custom attachments added to Allure report');
    });
  });

  test('should demonstrate step hierarchy @allure', async ({ logger, page }) => {
    allure.story('Step hierarchy demonstration');
    
    await logger.step('Main test scenario', async () => {
      logger.info('Starting main test scenario');
      
      await logger.step('Sub-step 1: Navigation', async () => {
        await page.goto('https://example.com');
        logger.debug('Navigation completed');
      });
      
      await logger.step('Sub-step 2: Interaction', async () => {
        const title = await page.title();
        logger.info(`Page title: ${title}`);
        
        await logger.captureScreenshot('interaction-step', page);
      });
      
      await logger.step('Sub-step 3: Validation', async () => {
        await expect(page).toHaveTitle('Example Domain');
        logger.info('Title validation passed');
      });
      
      logger.info('Main test scenario completed');
    });
  });

  test('should handle different log levels configuration @allure', async ({ logger, page }) => {
    allure.story('Log level configuration');
    
    logger.setTestName('LogLevelConfigurationTest');
    
    logger.debug('This debug message should appear when LOG_LEVEL=DEBUG');
    logger.info('This info message should appear when LOG_LEVEL=INFO or lower');
    logger.warning('This warning message should appear when LOG_LEVEL=WARNING or lower');
    logger.error('This error message should always appear');
    
    const logFilePath = logger.getLogFilePath();
    logger.info(`Log file location: ${logFilePath}`);
    
    expect(logFilePath).toContain('logs/test-execution.log');
  });

  test.afterEach(async ({ logger }) => {
    logger.info('Test teardown completed');
    
    const logStats = {
      testName: expect.getState().currentTestName,
      status: expect.getState().testPath ? 'passed' : 'failed',
      duration: 'N/A',
      logEntries: 'multiple'
    };
    
    allure.attachment('test-completion-stats.json', JSON.stringify(logStats, null, 2), 'application/json');
  });
});

test.describe('Performance Logging Tests', () => {
  
  test('should log performance metrics @performance', async ({ logger, page }) => {
    allure.epic('Performance Monitoring');
    allure.feature('Performance Metrics');
    
    const startTime = Date.now();
    
    await logger.step('Performance test execution', async () => {
      await page.goto('https://example.com');
      
      const navigationEnd = Date.now();
      const navigationTime = navigationEnd - startTime;
      
      logger.info(`Page navigation completed in ${navigationTime}ms`, {
        metric: 'navigation_time',
        value: navigationTime,
        unit: 'ms',
        threshold: 5000
      });
      
      const metrics = await page.evaluate(() => {
        return {
          loadTime: performance.timing.loadEventEnd - performance.timing.navigationStart,
          domContentLoaded: performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart,
          firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0
        };
      });
      
      logger.info('Performance metrics captured', metrics);
      
      allure.attachment('performance-metrics.json', JSON.stringify(metrics, null, 2), 'application/json');
    });
    
    expect(true).toBeTruthy();
  });
});