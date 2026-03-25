import { allure } from 'allure-playwright';
import fs from 'fs';
import path from 'path';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR'
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  testName?: string;
}

export class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;
  private logFile: string;
  private testName: string = 'Unknown Test';

  private constructor() {
    this.logLevel = process.env.LOG_LEVEL as LogLevel || LogLevel.INFO;
    this.logFile = path.join(process.cwd(), 'logs', 'test-execution.log');
    this.ensureLogDirectory();
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  public setTestName(name: string): void {
    this.testName = name;
  }

  public setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  private ensureLogDirectory(): void {
    const logDir = path.dirname(this.logFile);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARNING, LogLevel.ERROR];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= currentLevelIndex;
  }

  private writeToFile(entry: LogEntry): void {
    const logLine = `${entry.timestamp} [${entry.level}] ${this.testName}: ${entry.message} ${entry.context ? JSON.stringify(entry.context) : ''}\n`;
    
    try {
      fs.appendFileSync(this.logFile, logLine, 'utf8');
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  private addToAllure(entry: LogEntry): void {
    try {
      if (entry.level === LogLevel.ERROR) {
        allure.severity('critical');
      } else if (entry.level === LogLevel.WARNING) {
        allure.severity('normal');
      }

      if (entry.context) {
        allure.attachment(
          `${entry.level}_${Date.now()}.json`,
          JSON.stringify(entry.context, null, 2),
          'application/json'
        );
      }

      if (entry.level === LogLevel.ERROR || entry.level === LogLevel.WARNING) {
        allure.step(entry.message, () => {
          allure.attachment('log_details', entry.message, 'text/plain');
        });
      }
    } catch (error) {
      console.error('Failed to add log to Allure:', error);
    }
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      testName: this.testName
    };

    const consoleMessage = `[${entry.timestamp}] [${level}] ${this.testName}: ${message}`;
    
    switch (level) {
      case LogLevel.DEBUG:
        console.debug(consoleMessage, context || '');
        break;
      case LogLevel.INFO:
        console.info(consoleMessage, context || '');
        break;
      case LogLevel.WARNING:
        console.warn(consoleMessage, context || '');
        break;
      case LogLevel.ERROR:
        console.error(consoleMessage, context || '');
        break;
    }

    this.writeToFile(entry);
    this.addToAllure(entry);
  }

  public debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  public info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context);
  }

  public warning(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARNING, message, context);
  }

  public error(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, context);
  }

  public step(stepName: string, action: () => Promise<void> | void): Promise<void> {
    return allure.step(stepName, async () => {
      this.info(`Starting step: ${stepName}`);
      const startTime = Date.now();
      
      try {
        await action();
        const duration = Date.now() - startTime;
        this.info(`Step completed: ${stepName} (${duration}ms)`);
      } catch (error) {
        const duration = Date.now() - startTime;
        this.error(`Step failed: ${stepName} (${duration}ms)`, { error: error instanceof Error ? error.message : String(error) });
        throw error;
      }
    });
  }

  public async captureScreenshot(name: string, page?: any): Promise<void> {
    if (page && page.screenshot) {
      try {
        const screenshot = await page.screenshot();
        allure.attachment(name, screenshot, 'image/png');
        this.info(`Screenshot captured: ${name}`);
      } catch (error) {
        this.warning(`Failed to capture screenshot: ${name}`, { error: error instanceof Error ? error.message : String(error) });
      }
    }
  }

  public getLogFilePath(): string {
    return this.logFile;
  }

  public clearLogs(): void {
    if (fs.existsSync(this.logFile)) {
      fs.unlinkSync(this.logFile);
    }
  }
}