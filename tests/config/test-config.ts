export interface TestConfig {
  baseUrl: string;
  timeout: {
    short: number;
    medium: number;
    long: number;
  };
  users: {
    admin: UserCredentials;
    agent: UserCredentials;
    customer: UserCredentials;
  };
  environment: 'local' | 'staging' | 'production';
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export interface UserCredentials {
  username: string;
  password: string;
  role: string;
}

export class TestConfigManager {
  private static instance: TestConfigManager;
  private config: TestConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): TestConfigManager {
    if (!TestConfigManager.instance) {
      TestConfigManager.instance = new TestConfigManager();
    }
    return TestConfigManager.instance;
  }

  private loadConfig(): TestConfig {
    return {
      baseUrl: process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000',
      timeout: {
        short: 5000,
        medium: 15000,
        long: 30000
      },
      users: {
        admin: {
          username: process.env.TEST_ADMIN_USERNAME || 'admin@insurance.com',
          password: process.env.TEST_ADMIN_PASSWORD || 'Admin123!',
          role: 'admin'
        },
        agent: {
          username: process.env.TEST_AGENT_USERNAME || 'agent@insurance.com',
          password: process.env.TEST_AGENT_PASSWORD || 'Agent123!',
          role: 'agent'
        },
        customer: {
          username: process.env.TEST_CUSTOMER_USERNAME || 'customer@insurance.com',
          password: process.env.TEST_CUSTOMER_PASSWORD || 'Customer123!',
          role: 'customer'
        }
      },
      environment: (process.env.TEST_ENV as 'local' | 'staging' | 'production') || 'local',
      logLevel: (process.env.LOG_LEVEL as 'debug' | 'info' | 'warn' | 'error') || 'info'
    };
  }

  public getConfig(): TestConfig {
    return { ...this.config };
  }

  public updateConfig(updates: Partial<TestConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  public getUserCredentials(role: keyof TestConfig['users']): UserCredentials {
    return { ...this.config.users[role] };
  }

  public getTimeout(type: keyof TestConfig['timeout']): number {
    return this.config.timeout[type];
  }

  public isProduction(): boolean {
    return this.config.environment === 'production';
  }

  public isStaging(): boolean {
    return this.config.environment === 'staging';
  }

  public isLocal(): boolean {
    return this.config.environment === 'local';
  }
}