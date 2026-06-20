import { env } from '../config/index.js';

export const swaggerConfig = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'CAMET API',
      version: '1.0.0',
      description:
        'Multi-campus talent marketplace API. Students can offer freelance services, hire students, join startups, build portfolios, earn money, and collaborate across universities.',
      contact: {
        name: 'CAMET Team',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: `${env.APP_URL}${env.API_PREFIX}`,
        description: `${env.NODE_ENV} server`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http' as const,
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token',
        },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'object', nullable: true },
            meta: { type: 'object', nullable: true },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                  code: { type: 'string' },
                },
              },
              nullable: true,
            },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        RegisterInput: {
          type: 'object',
          required: ['email', 'password', 'confirmPassword'],
          properties: {
            email: { type: 'string', format: 'email' },
            collegeEmail: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            confirmPassword: { type: 'string' },
            displayName: { type: 'string' },
            username: { type: 'string' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        RefreshTokenInput: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },
        ForgotPasswordInput: {
          type: 'object',
          required: ['email'],
          properties: {
            email: { type: 'string', format: 'email' },
          },
        },
        ResetPasswordInput: {
          type: 'object',
          required: ['token', 'password', 'confirmPassword'],
          properties: {
            token: { type: 'string' },
            password: { type: 'string', minLength: 8 },
            confirmPassword: { type: 'string' },
          },
        },
        UpdateProfileInput: {
          type: 'object',
          properties: {
            displayName: { type: 'string' },
            username: { type: 'string' },
            bio: { type: 'string' },
            department: { type: 'string' },
            year: { type: 'integer' },
            collegeId: { type: 'integer' },
            location: { type: 'string' },
            socialLinks: { type: 'object' },
            skills: { type: 'array', items: { type: 'string' } },
            portfolioLinks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  url: { type: 'string', format: 'uri' },
                },
              },
            },
          },
        },
        CreateCollegeInput: {
          type: 'object',
          required: ['name', 'slug', 'domain'],
          properties: {
            name: { type: 'string' },
            slug: { type: 'string' },
            domain: { type: 'string' },
            logo: { type: 'string', format: 'uri' },
            location: { type: 'string' },
            status: { type: 'string', enum: ['active', 'inactive', 'pending'] },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            totalItems: { type: 'integer' },
            totalPages: { type: 'integer' },
            hasNextPage: { type: 'boolean' },
            hasPreviousPage: { type: 'boolean' },
          },
        },
      },
    },
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management endpoints' },
      { name: 'Profiles', description: 'Profile management endpoints' },
      { name: 'Colleges', description: 'College management endpoints' },
    ],
  },
  apis: [
    './src/modules/**/**.controller.ts',
    './src/modules/**/**.routes.ts',
  ],
};
