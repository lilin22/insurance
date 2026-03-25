import { Page, expect } from '@playwright/test';

export interface UserCredentials {
  username: string;
  password: string;
  role: string;
}

export class AuthHelper {
  constructor(private page: Page) {}

  private readonly testUsers: Record<string, UserCredentials> = {
    admin: {
      username: 'admin@insurance.com',
      password: 'Admin123!',
      role: 'admin'
    },
    agent: {
      username: 'agent@insurance.com',
      password: 'Agent123!',
      role: 'agent'
    },
    customer: {
      username: 'customer@insurance.com',
      password: 'Customer123!',
      role: 'customer'
    }
  };

  async login(role: keyof typeof this.testUsers = 'admin'): Promise<void> {
    const user = this.testUsers[role];
    
    await this.page.goto('/login');
    
    await this.page.fill('[data-testid="username"]', user.username);
    await this.page.fill('[data-testid="password"]', user.password);
    await this.page.click('[data-testid="login-button"]');
    
    await this.page.waitForURL('**/dashboard', { timeout: 15000 });
    await expect(this.page).toHaveURL(/.*dashboard/);
  }

  async logout(): Promise<void> {
    await this.page.click('[data-testid="user-menu"]');
    await this.page.click('[data-testid="logout-button"]');
    
    await this.page.waitForURL('**/login', { timeout: 10000 });
    await expect(this.page).toHaveURL(/.*login/);
  }

  async isLoggedIn(): Promise<boolean> {
    try {
      await this.page.waitForSelector('[data-testid="user-menu"]', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async getCurrentUserRole(): Promise<string> {
    const userMenu = this.page.locator('[data-testid="user-menu"]');
    return await userMenu.getAttribute('data-role') || '';
  }

  async switchUser(role: keyof typeof this.testUsers): Promise<void> {
    if (await this.isLoggedIn()) {
      await this.logout();
    }
    await this.login(role);
  }

  async verifyUserHasAccess(requiredRole: string): Promise<void> {
    const currentRole = await this.getCurrentUserRole();
    
    const roleHierarchy = ['customer', 'agent', 'admin'];
    const currentIndex = roleHierarchy.indexOf(currentRole);
    const requiredIndex = roleHierarchy.indexOf(requiredRole);
    
    if (currentIndex < requiredIndex) {
      throw new Error(`User with role ${currentRole} does not have access to ${requiredRole} resources`);
    }
  }

  async navigateToProtectedRoute(route: string, requiredRole: string): Promise<void> {
    await this.verifyUserHasAccess(requiredRole);
    await this.page.goto(route);
    await this.page.waitForLoadState('networkidle');
  }
}