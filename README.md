# Insurance Enterprise E2E Testing Framework

基于 TypeScript + Playwright 的企业级 React+Antd 应用自动化测试框架

## 🚀 框架概述

这是一个专为保险行业企业级 React+Antd 应用设计的端到端自动化测试框架。框架采用现代化的测试工具和最佳实践，提供完整的测试解决方案。

### 🏗️ 架构设计理念

经过深度优化，框架采用了**五层分离架构**，将页面对象封装、测试数据、用例组装和公共方法进行了清晰的分离：

1. **配置管理层** - 统一管理环境配置和用户凭证
2. **数据管理层** - 动态数据生成和静态数据管理  
3. **工作流程层** - 业务场景的可复用组装
4. **页面对象层** - 高度封装的页面元素操作
5. **工具层** - 通用的功能支持和增强基类

这种设计显著提高了代码的**可维护性、可复用性和可测试性**，为企业级项目提供了可持续的测试解决方案。

### 核心特性

#### 🏗️ 架构特性（优化后）
- ✅ **分层架构设计** - 配置/数据/工作流程/页面/工具五层分离
- ✅ **配置驱动测试** - 统一的环境配置和用户凭证管理
- ✅ **数据驱动测试** - 动态数据工厂和静态数据管理
- ✅ **工作流程封装** - 业务场景的可复用组装
- ✅ **页面对象优化** - 高度封装的页面元素操作

#### 🔧 技术特性
- ✅ **TypeScript 支持** - 完整的类型安全测试开发
- ✅ **Playwright 集成** - 现代化的浏览器自动化
- ✅ **Allure 报告** - 专业的测试报告和可视化分析
- ✅ **多级日志记录** - DEBUG/INFO/WARNING/ERROR 四级日志系统

#### 🚀 企业级特性
- ✅ **企业级架构** - 支持复杂的业务场景和角色权限
- ✅ **多环境配置** - 支持本地/预发/生产环境
- ✅ **可视化测试** - 截图对比和视觉回归测试
- ✅ **并行执行** - 高效的测试执行策略
- ✅ **高度可扩展** - 插件式架构，易于扩展新业务领域

## 📁 项目结构（优化后分层架构）

```
insurance-e2e-tests/
├── tests/
│   ├── config/                # 🎯 配置管理层
│   │   └── test-config.ts     # 测试配置管理（环境、超时、用户凭证）
│   ├── data/                  # 📊 数据管理层
│   │   └── test-data.ts       # 测试数据工厂和静态数据管理
│   ├── workflows/             # 🔄 工作流程层（用例组装）
│   │   ├── auth-workflows.ts  # 认证相关业务流程
│   │   └── policy-workflows.ts # 保单管理业务流程
│   ├── pages/                 # 🏠 页面对象层
│   │   ├── base-page.ts       # 基础页面类（抽象）
│   │   ├── login-page.ts      # 登录页面
│   │   ├── dashboard-page.ts  # 仪表板页面
│   │   └── policy-page.ts     # 保单管理页面
│   ├── utils/                 # 🛠️ 工具层
│   │   ├── logger.ts          # 多级日志记录系统
│   │   ├── element-utils.ts   # 增强的元素操作工具
│   │   ├── base-test.ts       # 基础测试类
│   │   └── enhanced-base-test.ts # 增强测试基类（推荐使用）
│   └── examples/              # 📋 示例测试用例
│       ├── login.spec.ts      # 登录测试示例
│       ├── policy-management.spec.ts # 保单管理测试
│       ├── allure-logging.spec.ts    # Allure日志示例
│       └── enhanced-policy-test.spec.ts # 增强架构示例（推荐）
├── allure-results/            # 📊 Allure 测试结果
│   └── environment.properties # 环境配置
├── docs/                      # 📚 文档目录
│   ├── allure-configuration.md # Allure配置指南
│   └── architecture-overview.md # 架构设计文档
├── logs/                      # 📝 日志文件目录
├── playwright.config.ts       # ⚙️ Playwright 配置
├── tsconfig.json             # 🔧 TypeScript 配置
├── package.json              # 📦 项目依赖
└── README.md                 # 📖 项目文档
```

## 🛠️ 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

### 安装步骤

1. **安装依赖**
   ```bash
   npm install
   ```

2. **安装 Playwright 浏览器**
   ```bash
   npx playwright install
   ```

3. **配置测试环境**
   ```bash
   # 设置测试基础URL（可选）
   export PLAYWRIGHT_TEST_BASE_URL=http://localhost:3000
   ```

### 运行测试

```bash
# 运行所有测试
npm test

# 运行带界面的测试
npm run test:headed

# 运行调试模式
npm run test:debug

# 运行UI模式
npm run test:ui

# 运行特定标签的测试
npm run test:smoke        # 冒烟测试
npm run test:regression   # 回归测试
npm run test:visual       # 视觉测试
npm run test:allure       # Allure 测试

# 生成测试报告
npm run test:report
npm run playwright:show-report

# Allure 报告相关命令
npm run test:allure:full  # 运行测试并生成Allure报告
npm run allure:generate   # 生成Allure报告
npm run allure:serve      # 本地查看Allure报告
npm run allure:open       # 打开生成的Allure报告
```

## 📋 测试分类

### 1. 冒烟测试 (@smoke)
- 核心业务流程验证
- 快速反馈关键功能状态
- 每次部署前必须通过

### 2. 回归测试 (@regression)
- 全面功能验证
- 确保新功能不影响现有功能
- 定期执行

### 3. 视觉测试 (@visual)
- UI 界面一致性验证
- 截图对比检测视觉变化
- 防止意外的样式变更

### 4. API 测试 (@api)
- 后端接口功能验证
- 数据一致性检查
- 性能基准测试

## 💡 使用示例（优化后架构）

### 传统方式 vs 优化后方式对比

**传统方式（紧耦合）:**
```typescript
// 所有逻辑混合在一起，难以维护和复用
test('创建保单', async ({ page }) => {
  // 登录操作
  await page.fill('[data-testid="username"]', 'admin@test.com');
  await page.fill('[data-testid="password"]', 'password');
  await page.click('[data-testid="login-button"]');
  
  // 数据生成
  const policyNumber = `POL-${Date.now()}`;
  
  // 创建保单
  await page.click('[data-testid="create-policy-button"]');
  await page.fill('[data-testid="policyNumber"]', policyNumber);
  // ...大量页面操作混合业务逻辑
});
```

**优化后方式（松耦合）:**
```typescript
import { describe, it } from './tests/utils/enhanced-base-test';

describe('保单管理测试', () => {
  it('应该成功创建新保单', async ({ 
    authWorkflows,     // 🎯 工作流程层：认证业务流程
    policyWorkflows,   // 🎯 工作流程层：保单管理业务流程
    testDataFactory    // 📊 数据层：测试数据生成
  }) => {
    // 1. 登录（工作流程层）
    await authWorkflows.loginAsAdmin();
    
    // 2. 生成测试数据（数据层）
    const policyData = testDataFactory.generatePolicyData({
      policyType: 'Auto Insurance',
      premium: 1500
    });
    
    // 3. 创建保单（工作流程层）
    const policyNumber = await policyWorkflows.createNewPolicy(policyData);
    
    // 4. 验证结果
    const found = await policyWorkflows.searchPolicy(policyNumber);
    expect(found).toBeTruthy();
  });
});
```

### 数据驱动测试示例

```typescript
import { describe, it } from './tests/utils/enhanced-base-test';

// 数据驱动测试用例
describe('数据驱动保单测试', () => {
  const testCases = [
    { name: '车险', type: 'Auto Insurance', premium: 1200 },
    { name: '家险', type: 'Home Insurance', premium: 2500 },
    { name: '寿险', type: 'Life Insurance', premium: 5000 }
  ];

  testCases.forEach(testCase => {
    it(`应该成功创建${testCase.name}保单`, async ({ 
      authWorkflows, 
      policyWorkflows 
    }) => {
      await authWorkflows.loginAsAdmin();
      
      const policyData = {
        policyType: testCase.type,
        premium: testCase.premium
      };
      
      const policyNumber = await policyWorkflows.createNewPolicy(policyData);
      const found = await policyWorkflows.searchPolicy(policyNumber);
      
      expect(found).toBeTruthy();
    });
  });
});
```

### 批量操作示例

```typescript
import { describe, it } from './tests/utils/enhanced-base-test';

describe('批量保单操作测试', () => {
  it('应该支持批量保单操作', async ({ 
    policyWorkflows, 
    testDataFactory 
  }) => {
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

    const results = await policyWorkflows.performBulkOperations(operations);
    
    expect(results.length).toBe(operations.length);
    expect(results.every(result => result.includes('成功'))).toBeTruthy();
  });
});
```

## 🔧 框架使用指南（优化后架构）

### 🎯 推荐使用方式：增强测试基类

**强烈推荐使用新的增强测试基类**，它集成了所有优化后的组件：

```typescript
// 使用增强测试基类（推荐）
import { describe, it } from '../utils/enhanced-base-test';

describe('保单管理测试', () => {
  it('应该成功创建新保单', async ({ 
    authWorkflows,     // 认证工作流程
    policyWorkflows,   // 保单管理工作流程
    testDataFactory,   // 测试数据工厂
    elementUtils,      // 元素操作工具
    logger,           // 日志记录器
    config            // 配置管理器
  }) => {
    // 所有组件自动注入，开箱即用
    await authWorkflows.loginAsAdmin();
    
    const policyData = testDataFactory.generatePolicyData();
    const policyNumber = await policyWorkflows.createNewPolicy(policyData);
    
    logger.info('保单创建测试完成', { policyNumber });
  });
});
```

### 🏗️ 分层架构使用指南

#### 1. 配置管理层 (config/)

```typescript
import { TestConfigManager } from '../config/test-config';

// 获取配置实例
const config = TestConfigManager.getInstance();

// 使用配置
const baseUrl = config.getConfig().baseUrl;
const adminCredentials = config.getUserCredentials('admin');
const timeout = config.getTimeout('medium');

// 动态更新配置
config.updateConfig({ logLevel: 'debug' });
```

#### 2. 数据管理层 (data/)

```typescript
import { TestDataFactory, StaticTestData } from '../data/test-data';

// 动态生成测试数据
const dynamicPolicy = TestDataFactory.generatePolicyData({
  policyType: 'Auto Insurance',
  premium: 1500
});

// 使用静态测试数据
const staticPolicy = StaticTestData.VALID_POLICIES[0];

// 批量生成数据
const batchPolicies = TestDataFactory.generateBatchData(
  () => TestDataFactory.generatePolicyData(), 
  10
);

// 数据验证
const isValid = DataValidator.isValidPolicyData(dynamicPolicy);
```

#### 3. 工作流程层 (workflows/)

```typescript
import { AuthWorkflows, PolicyWorkflows } from '../workflows';

// 认证工作流程
await authWorkflows.loginAsAdmin();
await authWorkflows.verifyUserPermissions('admin');
await authWorkflows.switchUser('admin', 'agent');

// 保单管理工作流程
const policyNumber = await policyWorkflows.createNewPolicy(policyData);
await policyWorkflows.editPolicy(policyNumber, { premium: 2000 });
await policyWorkflows.deletePolicy(policyNumber);

// 批量操作
const results = await policyWorkflows.performBulkOperations(operations);
```

#### 4. 页面对象层 (pages/)

```typescript
import { LoginPage, DashboardPage, PolicyPage } from '../pages';

// 页面对象使用（在工作流程层内部使用）
const loginPage = new LoginPage(page);
await loginPage.navigateToLogin();
await loginPage.login('username', 'password');

// 推荐：通过工作流程层间接使用页面对象
```

#### 5. 工具层 (utils/)

```typescript
import { ElementUtils, Logger } from '../utils';

// 元素操作工具
await elementUtils.waitForElement('#submit-button');
await elementUtils.clickElement('#submit-button', '点击提交按钮');
await elementUtils.fillInput('#username', 'testuser');
await elementUtils.verifyText('.success-message', '操作成功');

// 日志记录
logger.debug('详细调试信息', { element: 'button#submit' });
logger.info('一般信息', { user: 'admin', action: 'login' });
logger.warning('警告信息', { issue: 'slow loading' });
logger.error('错误信息', { error: 'Element not found' });

// 步骤记录
await logger.step('用户登录流程', async () => {
  logger.info('开始登录');
  // 执行登录操作
  logger.info('登录完成');
});
```

## ⚙️ 配置说明

### Playwright 配置

框架支持多浏览器测试和并行执行：

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,      // 完全并行执行
  retries: process.env.CI ? 2 : 0,  // CI环境重试机制
  workers: process.env.CI ? 1 : undefined,  // 工作进程数
  
  // 多浏览器支持
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ]
});
```

### 环境变量配置

```bash
# .env 文件示例
PLAYWRIGHT_TEST_BASE_URL=http://localhost:3000
TEST_USERNAME=admin@insurance.com
TEST_PASSWORD=Admin123!
CI=false
```

## 🎯 最佳实践

### 1. 测试编写规范

- **描述性测试名称**: 清晰说明测试目的
- **单一职责**: 每个测试只验证一个功能点
- **数据驱动**: 使用参数化测试减少重复代码
- **断言明确**: 使用具体的断言消息

### 2. 测试组织策略

```typescript
// 使用 describe 组织相关测试
test.describe('保单管理', () => {
  test.beforeEach(async ({ page }) => {
    // 公共前置条件
  });
  
  test('创建新保单', async () => {
    // 测试逻辑
  });
  
  test('搜索保单', async () => {
    // 测试逻辑
  });
});
```

### 3. 错误处理

```typescript
// 优雅的错误处理
test('处理网络错误', async ({ page }) => {
  await page.route('**/api/policies', route => {
    route.abort(); // 模拟网络错误
  });
  
  await expect(page.locator('.ant-alert-error')).toBeVisible();
});
```

## 🔄 CI/CD 集成

### GitHub Actions 示例

```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Run E2E Tests
        run: npm run test:ci
        env:
          PLAYWRIGHT_TEST_BASE_URL: ${{ secrets.TEST_BASE_URL }}
      
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

### Jenkins 集成

```groovy
pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npx playwright install --with-deps'
        sh 'npm run test:ci'
      }
      post {
        always {
          publishHTML([
            allowMissing: false,
            alwaysLinkToLastBuild: true,
            keepAll: true,
            reportDir: 'playwright-report',
            reportFiles: 'index.html',
            reportName: 'Playwright Report'
          ])
        }
      }
    }
  }
}
```

## 📊 测试报告

框架生成多种格式的测试报告：

- **HTML 报告**: 详细的测试结果和截图
- **JSON 报告**: 机器可读的测试数据
- **JUnit 报告**: CI/CD 工具集成

查看报告：
```bash
npm run playwright:show-report
```

## 🐛 故障排除

### 常见问题

1. **浏览器启动失败**
   ```bash
   npx playwright install
   ```

2. **测试超时**
   - 检查网络连接
   - 增加超时配置
   - 验证测试环境可用性

3. **元素定位失败**
   - 使用 Playwright 的代码生成器
   - 验证页面加载状态
   - 检查元素选择器

### 调试技巧

```bash
# 生成测试代码
npm run playwright:codegen

# 调试模式
npm run test:debug

# 查看浏览器日志
DEBUG=pw:api npm test
```

## 🤝 贡献指南

### 开发流程

1. Fork 项目仓库
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 编写清晰的测试描述
- 添加必要的注释

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

感谢以下开源项目：

- [Playwright](https://playwright.dev/) - 现代化的浏览器自动化
- [TypeScript](https://www.typescriptlang.org/) - 类型安全的 JavaScript
- [Ant Design](https://ant.design/) - 企业级 UI 设计语言

---

**开始使用**: 查看 [examples](./tests/examples/) 目录获取完整的测试示例。

**有问题?** 请创建 Issue 或联系开发团队。