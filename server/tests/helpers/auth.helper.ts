import jwt from 'jsonwebtoken';

const TEST_ACCESS_SECRET = 'test-access-secret-that-is-at-least-32-chars';

export function getAuthToken(payload: {
  userId: number;
  uuid: string;
  email: string;
  role: string;
}): string {
  return jwt.sign(payload, TEST_ACCESS_SECRET, { expiresIn: '1h' });
}

export function getAuthHeader(payload: {
  userId: number;
  uuid: string;
  email: string;
  role: string;
}): { Authorization: string } {
  return { Authorization: `Bearer ${getAuthToken(payload)}` };
}

export function getAdminAuthHeader(): { Authorization: string } {
  return getAuthHeader({
    userId: 1,
    uuid: '00000000-0000-0000-0000-000000000001',
    email: 'admin@camet.com',
    role: 'super_admin',
  });
}

export function getStudentAuthHeader(id: number = 2): { Authorization: string } {
  return getAuthHeader({
    userId: id,
    uuid: `00000000-0000-0000-0000-00000000000${id}`,
    email: `student${id}@test.com`,
    role: 'student',
  });
}
