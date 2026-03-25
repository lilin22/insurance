# Insurance Enterprise E2E Testing Framework

基于 TypeScript + Playwright 的企业级 React+Antd 应用自动化测试框架

## 🚀 框架概述

这是一个专为保险行业企业级 React+Antd 应用设计的端到端自动化测试框架。框架采用现代化的测试工具和最佳实践，提供完整的测试解决方案。

### 核心特性

- ✅ **TypeScript 支持** - 完整的类型安全测试开发
- ✅ **Playwright 集成** - 现代化的浏览器自动化
- ✅ **Allure 报告** - 专业的测试报告和可视化分析
- ✅ **多级日志记录** - DEBUG/INFO/WARNING/ERROR 四级日志系统
- ✅ **企业级架构** - 支持复杂的业务场景和角色权限
- ✅ **页面对象模型** - 可维护的测试代码结构
- ✅ **多环境配置** - 支持本地、CI/CD 环境
- ✅ **可视化测试** - 截图对比和视觉回归测试
- ✅ **并行执行** - 高效的测试执行策略

## 📁 项目结构

```
insurance-e2e-tests/
├── tests/
│   ├── pages/                 # 页面对象模型
│   │   ├── base-page.ts       # 基础页面类
│   │   ├── login-page.ts      # 登录页面
│   │   ├── dashboard-page.ts  # 仪表板页面
│   │   └── policy-page.ts     # 保单管理页面
│   ├── utils/                 # 工具类
│   │   ├── test-helpers.ts    # 测试辅助函数
│   │   ├── auth-helper.ts     # 认证辅助类
│   │   ├── logger.ts          # 日志记录系统
│   │   └── base-test.ts       # 测试基类
│   ├── examples/              # 示例测试用例
│   │   ├── login.spec.ts      # 登录测试示例
│   │   ├── policy-management.spec.ts # 保单管理测试
│   │   └── allure-logging.spec.ts    # Allure日志示例
│   └── fixtures/              # 测试数据
├── allure-results/            # Allure 测试结果
│   └── environment.properties # 环境配置
├── docs/                      # 文档目录
│   └── allure-configuration.md # Allure配置指南
├── logs/                      # 日志文件目录
├── playwright.config.ts       # Playwright 配置
├── tsconfig.json             # TypeScript 配置
├── package.json              # 项目依赖
└── README.md                 # 项目文档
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

## 🔧 框架使用指南

### 页面对象模型 (Page Object Model)

框架采用页面对象模式，每个页面对应一个 TypeScript 类：

```typescript
// 示例：登录页面对象
import { LoginPage } from '../pages/login-page';

test('用户登录测试', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigateToLogin();
  await loginPage.login('admin@insurance.com', 'password');
  await loginPage.verifyLoginSuccess();
});
```

### 认证助手 (Auth Helper)

提供多角色登录支持：

```typescript
import { AuthHelper } from '../utils/auth-helper';

test('角色权限测试', async ({ page }) => {
  const authHelper = new AuthHelper(page);
  
  // 管理员登录
  await authHelper.login('admin');
  
  // 验证权限
  await authHelper.verifyUserHasAccess('admin');
});
```

### 测试数据管理

```typescript
// 使用 fixtures 管理测试数据
const testPolicy = {
  policyNumber: `POL-${Date.now()}`,
  customerName: '测试客户',
  policyType: '车险',
  premium: '1200'
};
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