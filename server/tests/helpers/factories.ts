import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

export interface TestUserData {
  email: string;
  collegeEmail?: string;
  passwordHash: string;
  password: string;
  role: string;
  status: string;
  isVerified: boolean;
  uuid: string;
}

export interface TestCollegeData {
  name: string;
  slug: string;
  domain: string;
  location: string;
  status: string;
}

export interface TestProfileData {
  displayName: string;
  username: string;
  bio: string;
  department: string;
  year: number;
  skills: string[];
}

export async function createTestUser(overrides: Partial<TestUserData> = {}): Promise<TestUserData> {
  const password = overrides.password ?? 'Test@1234';
  const passwordHash = await bcrypt.hash(password, 10);
  const id = uuidv4().slice(0, 8);

  return {
    email: `test-${id}@example.com`,
    passwordHash,
    password,
    role: 'student',
    status: 'active',
    isVerified: true,
    uuid: uuidv4(),
    ...overrides,
  };
}

export function createTestCollege(overrides: Partial<TestCollegeData> = {}): TestCollegeData {
  const id = uuidv4().slice(0, 8);
  return {
    name: `Test College ${id}`,
    slug: `test-college-${id}`,
    domain: `test-${id}.edu`,
    location: 'Test City',
    status: 'active',
    ...overrides,
  };
}

export function createTestProfile(overrides: Partial<TestProfileData> = {}): TestProfileData {
  const id = uuidv4().slice(0, 8);
  return {
    displayName: `Test User ${id}`,
    username: `testuser_${id}`,
    bio: 'Test bio',
    department: 'Computer Science',
    year: 3,
    skills: ['javascript', 'typescript'],
    ...overrides,
  };
}
