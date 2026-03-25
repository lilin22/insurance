import { faker } from '@faker-js/faker';

export interface PolicyData {
  policyNumber: string;
  customerName: string;
  policyType: string;
  premium: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'pending';
}

export interface CustomerData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: 'individual' | 'corporate';
}

export interface ClaimData {
  claimNumber: string;
  policyNumber: string;
  claimType: string;
  amount: number;
  description: string;
  status: 'submitted' | 'approved' | 'rejected' | 'processing';
}

export class TestDataFactory {
  
  static generatePolicyData(overrides: Partial<PolicyData> = {}): PolicyData {
    const baseData: PolicyData = {
      policyNumber: `POL-${faker.string.numeric(8)}`,
      customerName: faker.person.fullName(),
      policyType: faker.helpers.arrayElement(['Auto Insurance', 'Home Insurance', 'Life Insurance', 'Health Insurance']),
      premium: faker.number.int({ min: 500, max: 5000 }),
      startDate: faker.date.future().toISOString().split('T')[0],
      endDate: faker.date.future({ years: 1 }).toISOString().split('T')[0],
      status: faker.helpers.arrayElement(['active', 'inactive', 'pending'])
    };
    
    return { ...baseData, ...overrides };
  }

  static generateCustomerData(overrides: Partial<CustomerData> = {}): CustomerData {
    const baseData: CustomerData = {
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      address: faker.location.streetAddress(),
      type: faker.helpers.arrayElement(['individual', 'corporate'])
    };
    
    return { ...baseData, ...overrides };
  }

  static generateClaimData(overrides: Partial<ClaimData> = {}): ClaimData {
    const baseData: ClaimData = {
      claimNumber: `CLM-${faker.string.numeric(8)}`,
      policyNumber: `POL-${faker.string.numeric(8)}`,
      claimType: faker.helpers.arrayElement(['Accident', 'Theft', 'Damage', 'Medical']),
      amount: faker.number.int({ min: 100, max: 10000 }),
      description: faker.lorem.sentence(),
      status: faker.helpers.arrayElement(['submitted', 'approved', 'rejected', 'processing'])
    };
    
    return { ...baseData, ...overrides };
  }

  static generateBatchData<T>(generator: () => T, count: number): T[] {
    return Array.from({ length: count }, generator);
  }
}

export class StaticTestData {
  static readonly VALID_POLICIES: PolicyData[] = [
    {
      policyNumber: 'POL-12345678',
      customerName: 'John Smith',
      policyType: 'Auto Insurance',
      premium: 1200,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      status: 'active'
    },
    {
      policyNumber: 'POL-87654321',
      customerName: 'Jane Doe',
      policyType: 'Home Insurance',
      premium: 2500,
      startDate: '2024-02-01',
      endDate: '2025-01-31',
      status: 'active'
    }
  ];

  static readonly VALID_CUSTOMERS: CustomerData[] = [
    {
      id: 'CUST-001',
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
      phone: '+1-555-0101',
      address: '123 Main St, New York, NY',
      type: 'individual'
    },
    {
      id: 'CUST-002',
      name: 'Tech Corp Inc',
      email: 'info@techcorp.com',
      phone: '+1-555-0102',
      address: '456 Business Ave, San Francisco, CA',
      type: 'corporate'
    }
  ];

  static readonly TEST_CLAIMS: ClaimData[] = [
    {
      claimNumber: 'CLM-20240001',
      policyNumber: 'POL-12345678',
      claimType: 'Accident',
      amount: 3500,
      description: 'Car accident on highway',
      status: 'submitted'
    }
  ];

  static getPolicyByNumber(policyNumber: string): PolicyData | undefined {
    return this.VALID_POLICIES.find(policy => policy.policyNumber === policyNumber);
  }

  static getCustomerByName(name: string): CustomerData | undefined {
    return this.VALID_CUSTOMERS.find(customer => customer.name === name);
  }

  static getClaimsByStatus(status: ClaimData['status']): ClaimData[] {
    return this.TEST_CLAIMS.filter(claim => claim.status === status);
  }
}

export class DataValidator {
  static isValidPolicyData(data: any): data is PolicyData {
    return (
      typeof data.policyNumber === 'string' &&
      typeof data.customerName === 'string' &&
      typeof data.policyType === 'string' &&
      typeof data.premium === 'number' &&
      typeof data.startDate === 'string' &&
      typeof data.endDate === 'string' &&
      ['active', 'inactive', 'pending'].includes(data.status)
    );
  }

  static isValidCustomerData(data: any): data is CustomerData {
    return (
      typeof data.id === 'string' &&
      typeof data.name === 'string' &&
      typeof data.email === 'string' &&
      typeof data.phone === 'string' &&
      typeof data.address === 'string' &&
      ['individual', 'corporate'].includes(data.type)
    );
  }

  static validateRequiredFields(data: Record<string, any>, requiredFields: string[]): string[] {
    const missingFields: string[] = [];
    
    for (const field of requiredFields) {
      if (!data[field] || data[field] === '') {
        missingFields.push(field);
      }
    }
    
    return missingFields;
  }
}