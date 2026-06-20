// Global test setup
// Set test environment variables before anything else
process.env.NODE_ENV = 'development';
process.env.PORT = '4001';
process.env.API_PREFIX = '/api/v1';
process.env.APP_NAME = 'CAMET-TEST';
process.env.APP_URL = 'http://localhost:4001';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/camet_test?schema=public';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.REDIS_PASSWORD = '';
process.env.REDIS_DB = '1';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-that-is-at-least-32-chars';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-that-is-at-least-32-chars';
process.env.JWT_ACCESS_EXPIRY = '15m';
process.env.JWT_REFRESH_EXPIRY = '7d';
process.env.COOKIE_SECRET = 'test-cookie-secret-that-is-at-least-32-chars';
process.env.COOKIE_DOMAIN = 'localhost';
process.env.COOKIE_SECURE = 'false';
process.env.RATE_LIMIT_WINDOW_MS = '900000';
process.env.RATE_LIMIT_MAX_REQUESTS = '1000';
process.env.AUTH_RATE_LIMIT_WINDOW_MS = '900000';
process.env.AUTH_RATE_LIMIT_MAX_REQUESTS = '100';
process.env.LOG_LEVEL = 'error';
process.env.LOG_DIR = 'logs';
process.env.STORAGE_PROVIDER = 'local';
process.env.STORAGE_LOCAL_PATH = './test-uploads';

export {};
