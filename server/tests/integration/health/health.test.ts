import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import { getTestApp } from '../../helpers/test-app.js';

describe('Health Endpoints', () => {
  const app = getTestApp();

  describe('GET /api/v1/health', () => {
    it('should return 200 with health status', async () => {
      const response = await request(app).get('/api/v1/health');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('ok');
      expect(response.body.data.uptime).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/v1/health/live', () => {
    it('should return 200 with liveness status', async () => {
      const response = await request(app).get('/api/v1/health/live');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('alive');
      expect(response.body.data.pid).toBeDefined();
    });
  });
});
