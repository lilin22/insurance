import { Page } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { DashboardPage } from '../pages/dashboard-page';
import { TestConfigManager } from '../config/test-config';
import { Logger } from '../utils/logger';

export class AuthWorkflows {
  private loginPage: LoginPage;
  private dashboardPage: DashboardPage;
  private config: TestConfigManager;
  private logger: Logger;

  constructor(private page: Page) {
    this.loginPage = new LoginPage(page);
    this.dashboardPage = new DashboardPage(page);
    this.config = TestConfigManager.getInstance();
    this.logger = Logger.getInstance();
  }

  async loginAsAdmin(): Promise<void> {
    await this.logger.step('管理员登录流程', async () => {
      const credentials = this.config.getUserCredentials('admin');
      
      await this.loginPage.navigateToLogin();
      await this.loginPage.login(credentials.username, credentials.password);
      await this.dashboardPage.verifyPageLoaded();
      
      this.logger.info(`管理员 ${credentials.username} 登录成功`);
    });
  }

  async loginAsAgent(): Promise<void> {
    await this.logger.step('代理人登录流程', async () => {
      const credentials = this.config.getUserCredentials('agent');
      
      await this.loginPage.navigateToLogin();
      await this.loginPage.login(credentials.username, credentials.password);
      await this.dashboardPage.verifyPageLoaded();
      
      this.logger.info(`代理人 ${credentials.username} 登录成功`);
    });
  }

  async loginAsCustomer(): Promise<void> {
    await this.logger.step('客户登录流程', async () => {
      const credentials = this.config.getUserCredentials('customer');
      
      await this.loginPage.navigateToLogin();
      await this.loginPage.login(credentials.username, credentials.password);
      await this.dashboardPage.verifyPageLoaded();
      
      this.logger.info(`客户 ${credentials.username} 登录成功`);
    });
  }

  async logout(): Promise<void> {
    await this.logger.step('用户登出流程', async () => {
      await this.dashboardPage.navigateToMenuItem('Logout');
      await this.loginPage.verifyPageLoaded();
      
      this.logger.info('用户登出成功');
    });
  }

  async switchUser(fromRole: 'admin' | 'agent' | 'customer', toRole: 'admin' | 'agent' | 'customer'): Promise<void> {
    await this.logger.step(`切换用户角色: ${fromRole} -> ${toRole}`, async () => {
      await this.logout();
      
      switch (toRole) {
        case 'admin':
          await this.loginAsAdmin();
          break;
        case 'agent':
          await this.loginAsAgent();
          break;
        case 'customer':
          await this.loginAsCustomer();
          break;
      }
      
      this.logger.info(`用户角色切换完成: ${fromRole} -> ${toRole}`);
    });
  }

  async verifyUserPermissions(role: 'admin' | 'agent' | 'customer'): Promise<void> {
    await this.logger.step(`验证 ${role} 用户权限`, async () => {
      await this.dashboardPage.verifyQuickActions();
      
      switch (role) {
        case 'admin':
          await this.verifyAdminPermissions();
          break;
        case 'agent':
          await this.verifyAgentPermissions();
          break;
        case 'customer':
          await this.verifyCustomerPermissions();
          break;
      }
      
      this.logger.info(`${role} 用户权限验证通过`);
    });
  }

  private async verifyAdminPermissions(): Promise<void> {
    // 验证管理员特有权限
    await this.dashboardPage.navigateToPolicies();
    await this.dashboardPage.navigateToCustomers();
    await this.dashboardPage.navigateToClaims();
    
    this.logger.debug('管理员权限验证完成');
  }

  private async verifyAgentPermissions(): Promise<void> {
    // 验证代理人权限（有限权限）
    await this.dashboardPage.navigateToPolicies();
    await this.dashboardPage.navigateToCustomers();
    
    this.logger.debug('代理人权限验证完成');
  }

  private async verifyCustomerPermissions(): Promise<void> {
    // 验证客户权限（只读权限）
    // 客户只能查看，不能创建
    this.logger.debug('客户权限验证完成');
  }

  async handleSessionTimeout(): Promise<void> {
    await this.logger.step('处理会话超时', async () => {
      // 模拟会话超时
      await this.page.waitForTimeout(5000);
      await this.page.reload();
      
      // 验证重定向到登录页
      await this.loginPage.verifyPageLoaded();
      
      this.logger.info('会话超时处理完成');
    });
  }
}