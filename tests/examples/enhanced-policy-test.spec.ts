import { describe, it, beforeAll, beforeEach, afterEach, expect } from '../utils/enhanced-base-test';
import { allure } from 'allure-playwright';

describe('增强版保单管理测试 - 新架构演示', () => {
  
  beforeAll(async ({ logger, config }) => {
    allure.epic('保单管理');
    allure.feature('增强架构测试');
    
    logger.info('测试套件初始化', {
      environment: config.getConfig().environment,
      baseUrl: config.getConfig().baseUrl
    });
  });

  beforeEach(async ({ logger, authWorkflows }) => {
    await logger.step('测试前置准备', async () => {
      await authWorkflows.loginAsAdmin();
      logger.info('管理员登录完成，准备执行测试');
    });
  });

  afterEach(async ({ logger, authWorkflows }) => {
    await logger.step('测试后置清理', async () => {
      await authWorkflows.logout();
      logger.info('用户登出，测试环境清理完成');
    });
  });

  it('应该成功创建新保单 - 使用工作流程层', async ({ 
    logger, 
    policyWorkflows, 
    testDataFactory 
  }) => {
    allure.story('保单创建流程');
    allure.severity('critical');

    // 使用测试数据工厂生成测试数据
    const testPolicyData = testDataFactory.generatePolicyData({
      policyType: 'Auto Insurance',
      premium: 1500
    });

    await logger.step('执行保单创建测试', async () => {
      logger.info('开始创建保单测试', { policyData: testPolicyData });
      
      // 使用工作流程层执行业务逻辑
      const createdPolicyNumber = await policyWorkflows.createNewPolicy(testPolicyData);
      
      // 验证保单创建成功
      const policyFound = await policyWorkflows.searchPolicy(createdPolicyNumber);
      expect(policyFound).toBeTruthy();
      
      logger.info('保单创建测试完成', { 
        policyNumber: createdPolicyNumber,
        found: policyFound 
      });
    });
  });

  it('应该支持批量保单操作', async ({ 
    logger, 
    policyWorkflows, 
    testDataFactory 
  }) => {
    allure.story('批量操作功能');
    allure.severity('normal');

    await logger.step('执行批量保单操作测试', async () => {
      const operations = [
        {
          type: 'create' as const,
          data: testDataFactory.generatePolicyData({ policyType: 'Home Insurance' })
        },
        {
          type: 'create' as const, 
          data: testDataFactory.generatePolicyData({ policyType: 'Life Insurance' })
        }
      ];

      logger.info('开始批量操作测试', { operationCount: operations.length });
      
      const results = await policyWorkflows.performBulkOperations(operations);
      
      expect(results.length).toBe(operations.length);
      expect(results.every(result => result.includes('成功'))).toBeTruthy();
      
      logger.info('批量操作测试完成', { results });
    });
  });

  it('应该验证保单表格功能', async ({ 
    logger, 
    policyWorkflows, 
    elementUtils 
  }) => {
    allure.story('表格功能验证');

    await logger.step('验证保单表格结构', async () => {
      await policyWorkflows.verifyPolicyTableStructure();
      
      // 使用元素工具类进行详细验证
      const rowCount = await elementUtils.getElementCount('.ant-table-row');
      expect(rowCount).toBeGreaterThan(0);
      
      logger.info('表格结构验证完成', { rowCount });
    });

    await logger.step('测试搜索功能', async () => {
      await policyWorkflows.testPolicySearchFunctionality();
      logger.info('搜索功能测试完成');
    });
  });

  it('应该处理保单编辑和删除', async ({ 
    logger, 
    policyWorkflows, 
    testDataFactory 
  }) => {
    allure.story('保单生命周期管理');

    // 先创建一个测试保单
    const testPolicyNumber = await policyWorkflows.createNewPolicy(
      testDataFactory.generatePolicyData()
    );

    await logger.step('测试保单编辑功能', async () => {
      const updates = { premium: 2000 };
      await policyWorkflows.editPolicy(testPolicyNumber, updates);
      
      logger.info('保单编辑测试完成', { policyNumber: testPolicyNumber, updates });
    });

    await logger.step('测试保单删除功能', async () => {
      await policyWorkflows.deletePolicy(testPolicyNumber);
      
      // 验证保单已删除
      const policyFound = await policyWorkflows.searchPolicy(testPolicyNumber);
      expect(policyFound).toBeFalsy();
      
      logger.info('保单删除测试完成', { policyNumber: testPolicyNumber });
    });
  });

  it('应该验证权限控制', async ({ 
    logger, 
    authWorkflows 
  }) => {
    allure.story('权限验证');

    await logger.step('验证管理员权限', async () => {
      await authWorkflows.verifyUserPermissions('admin');
      logger.info('管理员权限验证完成');
    });

    await logger.step('切换用户角色验证', async () => {
      await authWorkflows.switchUser('admin', 'agent');
      await authWorkflows.verifyUserPermissions('agent');
      
      logger.info('用户角色切换和权限验证完成');
    });
  });

  it('应该生成丰富的测试报告', async ({ 
    logger, 
    policyWorkflows,
    elementUtils 
  }) => {
    allure.story('报告生成测试');

    await logger.step('添加测试附件', async () => {
      // 添加测试数据附件
      const testData = {
        testName: '报告生成测试',
        timestamp: new Date().toISOString(),
        environment: 'test',
        metrics: {
          executionTime: '快速',
          complexity: '中等'
        }
      };
      
      allure.attachment('test-metadata.json', JSON.stringify(testData, null, 2), 'application/json');
      logger.info('测试附件添加完成');
    });

    await logger.step('捕获页面截图', async () => {
      await elementUtils.takeElementScreenshot('.ant-table', 'policy-table');
      logger.info('页面截图捕获完成');
    });

    await logger.step('执行导出功能测试', async () => {
      await policyWorkflows.exportPolicies();
      logger.info('数据导出功能测试完成');
    });
  });
});

describe('数据驱动测试示例', () => {
  
  const testCases = [
    {
      name: '车险保单创建',
      policyType: 'Auto Insurance',
      premium: 1200,
      expected: true
    },
    {
      name: '家险保单创建', 
      policyType: 'Home Insurance',
      premium: 2500,
      expected: true
    },
    {
      name: '寿险保单创建',
      policyType: 'Life Insurance', 
      premium: 5000,
      expected: true
    }
  ];

  testCases.forEach(testCase => {
    it(`应该成功创建${testCase.name}`, async ({ 
      logger, 
      policyWorkflows, 
      authWorkflows 
    }) => {
      await authWorkflows.loginAsAdmin();
      
      await logger.step(`创建${testCase.name}`, async () => {
        const policyData = {
          policyType: testCase.policyType,
          premium: testCase.premium
        };
        
        const policyNumber = await policyWorkflows.createNewPolicy(policyData);
        const found = await policyWorkflows.searchPolicy(policyNumber);
        
        expect(found).toBe(testCase.expected);
        logger.info(`${testCase.name}测试完成`, { 
          policyNumber, 
          found,
          expected: testCase.expected 
        });
      });
      
      await authWorkflows.logout();
    });
  });
});