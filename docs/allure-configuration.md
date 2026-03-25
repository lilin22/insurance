# Allure 报告和日志记录配置指南

## 📊 Allure 报告集成

### 安装 Allure 命令行工具

```bash
# 全局安装 Allure 命令行工具
npm install -g allure-commandline

# 或者使用项目依赖
npm install allure-commandline --save-dev
```

### 配置说明

#### Playwright 配置 (playwright.config.ts)

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results.json' }],
    ['junit', { outputFile: 'results.xml' }],
    ['allure-playwright']  // Allure 报告器
  ],
  // ... 其他配置
});
```

#### 环境配置 (allure-results/environment.properties)

```properties
# Allure 环境配置
browser.name=Chromium
browser.version=Latest
framework.name=Playwright
framework.version=1.40.0
test.language=TypeScript
project.name=Insurance Enterprise E2E Tests
project.version=1.0.0
base.url=http://localhost:3000
```

## 📝 日志记录系统

### 日志级别配置

支持四种日志级别（从详细到严重）：
- **DEBUG**: 详细调试信息
- **INFO**: 一般信息性消息
- **WARNING**: 警告信息
- **ERROR**: 错误信息

### 环境变量配置

```bash
# 设置日志级别 (默认: INFO)
export LOG_LEVEL=DEBUG

# 设置日志文件路径 (默认: logs/test-execution.log)
export LOG_FILE=./custom-logs/test.log
```

### 日志记录示例

```typescript
import { Logger, LogLevel } from '../utils/logger';

// 获取日志记录器实例
const logger = Logger.getInstance();

// 设置日志级别
logger.setLogLevel(LogLevel.DEBUG);

// 记录不同级别的日志
logger.debug('详细调试信息', { element: 'button#submit', action: 'click' });
logger.info('一般信息消息', { page: 'login', user: 'admin' });
logger.warning('警告信息', { issue: 'slow loading', timeout: 5000 });
logger.error('错误信息', { error: 'Element not found', selector: '#missing' });

// 使用步骤记录
await logger.step('用户登录流程', async () => {
  logger.info('开始登录流程');
  // 执行登录操作
  logger.info('登录流程完成');
});

// 捕获截图
await logger.captureScreenshot('login-page', page);
```

## 🚀 使用 Allure 报告

### 运行测试并生成报告

```bash
# 运行测试并生成 Allure 结果
npm run test:allure

# 生成 Allure 报告
npm run allure:generate

# 本地查看报告
npm run allure:serve

# 打开生成的报告
npm run allure:open

# 一键运行测试并生成报告
npm run test:allure:full
```

### Allure 注解使用

```typescript
import { allure } from 'allure-playwright';

// 添加测试元数据
test('用户登录测试', async () => {
  allure.epic('认证模块');
  allure.feature('用户登录');
  allure.story('成功登录场景');
  allure.severity('critical');
  
  // 添加附件
  allure.attachment('test-data.json', JSON.stringify(data, null, 2), 'application/json');
  
  // 添加步骤
  await allure.step('输入用户名', async () => {
    // 测试步骤
  });
});
```

## 🔧 高级配置

### 自定义日志格式

```typescript
// 在 logger.ts 中自定义日志格式
private formatLogEntry(entry: LogEntry): string {
  return `[${entry.timestamp}] [${entry.level}] [${entry.testName}] ${entry.message}`;
}
```

### 日志轮转配置

```typescript
// 添加日志文件轮转功能
private setupLogRotation(): void {
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (fs.existsSync(this.logFile) && fs.statSync(this.logFile).size > maxSize) {
    this.rotateLogFile();
  }
}
```

### Allure 自定义外观

在 `allure-report/widgets` 目录下可以自定义报告外观：
- `categories.json` - 测试分类配置
- `environment.json` - 环境信息配置
- `history-trend.json` - 历史趋势配置

## 📈 报告功能特性

### Allure 报告包含

1. **测试概览**
   - 通过率统计
   - 测试持续时间
   - 环境信息

2. **详细测试结果**
   - 测试步骤时间线
   - 截图和日志附件
   - 错误堆栈跟踪

3. **分类和标签**
   - 按功能模块分类
   - 严重程度标记
   - 自定义标签

4. **历史趋势**
   - 测试结果历史对比
   - 通过率趋势图
   - 失败模式分析

### 日志记录功能

1. **多级别日志**
   - DEBUG: 开发调试信息
   - INFO: 业务流程信息
   - WARNING: 潜在问题警告
   - ERROR: 错误和异常信息

2. **结构化日志**
   - JSON 格式上下文信息
   - 时间戳和测试名称
   - 浏览器控制台集成

3. **文件输出**
   - 自动创建日志目录
   - 实时写入日志文件
   - 支持日志轮转

## 🔍 故障排除

### 常见问题

1. **Allure 报告无法生成**
   ```bash
   # 检查依赖安装
   npm list allure-playwright
   
   # 检查结果目录权限
   chmod 755 allure-results
   ```

2. **日志文件无法写入**
   ```bash
   # 检查日志目录权限
   mkdir -p logs
   chmod 755 logs
   ```

3. **Allure 步骤不显示**
   ```typescript
   // 确保正确使用 async/await
   await allure.step('步骤名称', async () => {
     // 步骤内容
   });
   ```

### 性能优化建议

1. **日志级别管理**
   - 生产环境使用 INFO 或 WARNING
   - 开发环境使用 DEBUG 进行详细调试

2. **附件大小控制**
   - 限制截图大小和数量
   - 压缩大型 JSON 附件
   - 定期清理历史报告

3. **报告生成优化**
   - 使用增量报告生成
   - 配置合理的报告保留策略
   - 定期归档历史报告

## 🌐 CI/CD 集成

### GitHub Actions 配置

```yaml
name: E2E Tests with Allure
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
      
      - name: Run E2E Tests with Allure
        run: |
          npm run test:allure
          npm run allure:generate
        env:
          PLAYWRIGHT_TEST_BASE_URL: ${{ secrets.TEST_BASE_URL }}
          LOG_LEVEL: INFO
      
      - name: Upload Allure Report
        uses: actions/upload-artifact@v3
        with:
          name: allure-report
          path: allure-report/
          retention-days: 30
```

### Jenkins 配置

```groovy
pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npx playwright install --with-deps'
        sh 'npm run test:allure'
        sh 'npm run allure:generate'
      }
      post {
        always {
          allure([
            includeProperties: false,
            jdk: '',
            properties: [],
            reportBuildPolicy: 'ALWAYS',
            results: [[path: 'allure-results']]
          ])
        }
      }
    }
  }
}
```

这个配置指南提供了完整的 Allure 报告和日志记录系统的使用说明，帮助您充分利用这些强大的测试报告功能。