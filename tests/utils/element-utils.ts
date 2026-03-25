import { Page, Locator, expect } from '@playwright/test';
import { Logger } from './logger';

export class ElementUtils {
  constructor(private page: Page, private logger: Logger) {}

  async waitForElement(selector: string, timeout = 10000): Promise<Locator> {
    this.logger.debug(`等待元素: ${selector}`, { timeout });
    
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'visible', timeout });
    
    this.logger.debug(`元素可见: ${selector}`);
    return element;
  }

  async waitForElementHidden(selector: string, timeout = 10000): Promise<void> {
    this.logger.debug(`等待元素隐藏: ${selector}`, { timeout });
    
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'hidden', timeout });
    
    this.logger.debug(`元素已隐藏: ${selector}`);
  }

  async clickElement(selector: string, description?: string): Promise<void> {
    const actionDescription = description || `点击元素: ${selector}`;
    this.logger.debug(actionDescription);
    
    const element = await this.waitForElement(selector);
    await element.click();
    
    this.logger.debug(`点击完成: ${selector}`);
  }

  async fillInput(selector: string, value: string, description?: string): Promise<void> {
    const actionDescription = description || `填写输入框: ${selector}`;
    this.logger.debug(actionDescription, { value });
    
    const element = await this.waitForElement(selector);
    await element.fill(value);
    
    this.logger.debug(`输入完成: ${selector}`, { value });
  }

  async selectOption(selector: string, optionText: string): Promise<void> {
    this.logger.debug(`选择下拉选项: ${selector} -> ${optionText}`);
    
    const dropdown = await this.waitForElement(selector);
    await dropdown.click();
    
    const option = this.page.locator(`.ant-select-item:has-text("${optionText}")`);
    await option.click();
    
    this.logger.debug(`选项选择完成: ${optionText}`);
  }

  async verifyText(selector: string, expectedText: string): Promise<void> {
    this.logger.debug(`验证文本: ${selector}`, { expectedText });
    
    const element = await this.waitForElement(selector);
    await expect(element).toContainText(expectedText);
    
    this.logger.debug(`文本验证通过: ${expectedText}`);
  }

  async verifyElementVisible(selector: string): Promise<void> {
    this.logger.debug(`验证元素可见: ${selector}`);
    
    const element = this.page.locator(selector);
    await expect(element).toBeVisible();
    
    this.logger.debug(`元素可见性验证通过: ${selector}`);
  }

  async verifyElementNotVisible(selector: string): Promise<void> {
    this.logger.debug(`验证元素不可见: ${selector}`);
    
    const element = this.page.locator(selector);
    await expect(element).not.toBeVisible();
    
    this.logger.debug(`元素不可见性验证通过: ${selector}`);
  }

  async getElementText(selector: string): Promise<string> {
    this.logger.debug(`获取元素文本: ${selector}`);
    
    const element = await this.waitForElement(selector);
    const text = await element.textContent();
    
    this.logger.debug(`获取到文本: ${text}`, { selector });
    return text?.trim() || '';
  }

  async getElementCount(selector: string): Promise<number> {
    this.logger.debug(`获取元素数量: ${selector}`);
    
    const elements = this.page.locator(selector);
    const count = await elements.count();
    
    this.logger.debug(`元素数量: ${count}`, { selector });
    return count;
  }

  async scrollToElement(selector: string): Promise<void> {
    this.logger.debug(`滚动到元素: ${selector}`);
    
    const element = await this.waitForElement(selector);
    await element.scrollIntoViewIfNeeded();
    
    this.logger.debug(`滚动完成: ${selector}`);
  }

  async takeElementScreenshot(selector: string, name: string): Promise<void> {
    this.logger.debug(`截取元素截图: ${selector}`, { name });
    
    const element = await this.waitForElement(selector);
    await element.screenshot({ path: `test-results/screenshots/${name}-${Date.now()}.png` });
    
    this.logger.debug(`元素截图完成: ${name}`);
  }

  async waitForNetworkIdle(): Promise<void> {
    this.logger.debug('等待网络空闲');
    
    await this.page.waitForLoadState('networkidle');
    
    this.logger.debug('网络空闲状态达到');
  }

  async waitForLoadingToComplete(): Promise<void> {
    this.logger.debug('等待加载完成');
    
    // 等待常见的加载指示器消失
    await this.waitForElementHidden('.ant-spin');
    await this.waitForElementHidden('.ant-skeleton');
    await this.waitForElementHidden('.loading');
    
    this.logger.debug('加载完成');
  }

  async handleAlert(accept = true): Promise<void> {
    this.logger.debug('处理弹窗', { accept });
    
    this.page.on('dialog', async (dialog) => {
      if (accept) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
      this.logger.debug('弹窗处理完成', { type: dialog.type(), message: dialog.message() });
    });
  }

  async uploadFile(selector: string, filePath: string): Promise<void> {
    this.logger.debug('上传文件', { selector, filePath });
    
    const fileInput = await this.waitForElement(selector);
    await fileInput.setInputFiles(filePath);
    
    this.logger.debug('文件上传完成', { filePath });
  }

  async dragAndDrop(sourceSelector: string, targetSelector: string): Promise<void> {
    this.logger.debug('拖放操作', { source: sourceSelector, target: targetSelector });
    
    const source = await this.waitForElement(sourceSelector);
    const target = await this.waitForElement(targetSelector);
    
    await source.dragTo(target);
    
    this.logger.debug('拖放操作完成');
  }

  async executeScript<T>(script: string, ...args: any[]): Promise<T> {
    this.logger.debug('执行脚本', { script, args });
    
    const result = await this.page.evaluate(script, ...args);
    
    this.logger.debug('脚本执行完成', { result });
    return result as T;
  }
}