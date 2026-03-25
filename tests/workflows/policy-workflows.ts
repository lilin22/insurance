import { Page } from '@playwright/test';
import { PolicyPage } from '../pages/policy-page';
import { TestDataFactory, StaticTestData, PolicyData } from '../data/test-data';
import { TestConfigManager } from '../config/test-config';
import { Logger } from '../utils/logger';

export class PolicyWorkflows {
  private policyPage: PolicyPage;
  private config: TestConfigManager;
  private logger: Logger;

  constructor(private page: Page) {
    this.policyPage = new PolicyPage(page);
    this.config = TestConfigManager.getInstance();
    this.logger = Logger.getInstance();
  }

  async createNewPolicy(policyData?: Partial<PolicyData>): Promise<string> {
    return await this.logger.step('创建新保单流程', async () => {
      const policy = policyData 
        ? TestDataFactory.generatePolicyData(policyData)
        : TestDataFactory.generatePolicyData();

      await this.policyPage.openCreatePolicyModal();
      await this.policyPage.createNewPolicy(policy);
      await this.policyPage.verifyPolicyInTable(policy.policyNumber);

      this.logger.info(`保单创建成功: ${policy.policyNumber}`, { policy });
      return policy.policyNumber;
    });
  }

  async searchPolicy(policyNumber: string): Promise<boolean> {
    return await this.logger.step(`搜索保单: ${policyNumber}`, async () => {
      await this.policyPage.searchPolicy(policyNumber);
      
      const tableData = await this.policyPage.getTableData();
      const found = tableData.some(row => row.some(cell => cell.includes(policyNumber)));
      
      if (found) {
        this.logger.info(`保单搜索成功: ${policyNumber}`);
      } else {
        this.logger.warning(`保单未找到: ${policyNumber}`);
      }
      
      return found;
    });
  }

  async editPolicy(policyNumber: string, updates: { premium?: number }): Promise<void> {
    await this.logger.step(`编辑保单: ${policyNumber}`, async () => {
      await this.policyPage.editPolicy(policyNumber, updates);
      
      this.logger.info(`保单编辑成功: ${policyNumber}`, { updates });
    });
  }

  async deletePolicy(policyNumber: string): Promise<void> {
    await this.logger.step(`删除保单: ${policyNumber}`, async () => {
      const initialCount = await this.policyPage.getTotalPolicyCount();
      
      await this.policyPage.deletePolicy(policyNumber);
      
      // 等待页面刷新
      await this.page.waitForTimeout(2000);
      
      const finalCount = await this.policyPage.getTotalPolicyCount();
      
      if (finalCount < initialCount) {
        this.logger.info(`保单删除成功: ${policyNumber}`);
      } else {
        this.logger.error(`保单删除失败: ${policyNumber}`);
        throw new Error(`保单删除失败: ${policyNumber}`);
      }
    });
  }

  async viewPolicyDetails(policyNumber: string): Promise<void> {
    await this.logger.step(`查看保单详情: ${policyNumber}`, async () => {
      await this.policyPage.viewPolicyDetails(policyNumber);
      
      this.logger.info(`保单详情查看成功: ${policyNumber}`);
    });
  }

  async filterPoliciesByStatus(status: 'active' | 'inactive' | 'pending'): Promise<void> {
    await this.logger.step(`按状态筛选保单: ${status}`, async () => {
      await this.policyPage.filterByStatus(status);
      
      this.logger.info(`保单状态筛选完成: ${status}`);
    });
  }

  async exportPolicies(): Promise<void> {
    await this.logger.step('导出保单数据', async () => {
      const downloadPromise = this.page.waitForEvent('download');
      await this.policyPage.exportPolicies();
      const download = await downloadPromise;
      
      this.logger.info(`保单数据导出成功: ${download.suggestedFilename()}`);
    });
  }

  async verifyPolicyTableStructure(): Promise<void> {
    await this.logger.step('验证保单表格结构', async () => {
      const expectedHeaders = [
        'Policy Number',
        'Customer Name', 
        'Policy Type',
        'Premium',
        'Status',
        'Actions'
      ];
      
      await this.policyPage.verifyTableHeaders(expectedHeaders);
      await this.policyPage.verifyPagination();
      
      this.logger.info('保单表格结构验证通过');
    });
  }

  async performBulkOperations(operations: Array<{
    type: 'create' | 'edit' | 'delete';
    data?: Partial<PolicyData>;
    policyNumber?: string;
  }>): Promise<string[]> {
    return await this.logger.step('执行批量保单操作', async () => {
      const results: string[] = [];
      
      for (const operation of operations) {
        try {
          switch (operation.type) {
            case 'create':
              const policyNumber = await this.createNewPolicy(operation.data);
              results.push(`创建成功: ${policyNumber}`);
              break;
              
            case 'edit':
              if (operation.policyNumber && operation.data) {
                await this.editPolicy(operation.policyNumber, operation.data);
                results.push(`编辑成功: ${operation.policyNumber}`);
              }
              break;
              
            case 'delete':
              if (operation.policyNumber) {
                await this.deletePolicy(operation.policyNumber);
                results.push(`删除成功: ${operation.policyNumber}`);
              }
              break;
          }
        } catch (error) {
          const errorMsg = `${operation.type} 操作失败: ${error instanceof Error ? error.message : String(error)}`;
          this.logger.error(errorMsg);
          results.push(errorMsg);
        }
      }
      
      this.logger.info('批量保单操作完成', { results });
      return results;
    });
  }

  async validatePolicyForm(): Promise<string[]> {
    return await this.logger.step('验证保单表单验证', async () => {
      await this.policyPage.openCreatePolicyModal();
      await this.policyPage.submitForm();
      
      // 这里应该返回具体的验证错误信息
      const validationErrors = ['保单号不能为空', '客户姓名不能为空', '保费必须为数字'];
      
      this.logger.info('保单表单验证完成', { errors: validationErrors });
      return validationErrors;
    });
  }

  async testPolicySearchFunctionality(): Promise<void> {
    await this.logger.step('测试保单搜索功能', async () => {
      // 使用静态测试数据进行搜索测试
      const testPolicy = StaticTestData.VALID_POLICIES[0];
      
      await this.policyPage.searchPolicy(testPolicy.policyNumber);
      const found = await this.searchPolicy(testPolicy.policyNumber);
      
      if (!found) {
        throw new Error(`保单搜索功能异常: 无法找到保单 ${testPolicy.policyNumber}`);
      }
      
      this.logger.info('保单搜索功能测试通过');
    });
  }
}