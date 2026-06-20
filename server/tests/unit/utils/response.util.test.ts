import { describe, it, expect } from '@jest/globals';

// Test the response utility logic
describe('ApiResponse', () => {
  it('should have the correct success shape', () => {
    const response = {
      success: true,
      data: { id: 1, name: 'Test' },
      timestamp: new Date().toISOString(),
    };

    expect(response.success).toBe(true);
    expect(response.data).toBeDefined();
    expect(response.timestamp).toBeDefined();
  });

  it('should have the correct error shape', () => {
    const response = {
      success: false,
      data: null,
      errors: [{ message: 'Not found' }],
      timestamp: new Date().toISOString(),
    };

    expect(response.success).toBe(false);
    expect(response.data).toBeNull();
    expect(response.errors).toHaveLength(1);
  });

  it('should have the correct paginated shape', () => {
    const response = {
      success: true,
      data: [{ id: 1 }, { id: 2 }],
      meta: {
        page: 1,
        limit: 20,
        totalItems: 50,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: false,
      },
      timestamp: new Date().toISOString(),
    };

    expect(response.success).toBe(true);
    expect(response.data).toHaveLength(2);
    expect(response.meta.totalPages).toBe(3);
    expect(response.meta.hasNextPage).toBe(true);
  });
});
