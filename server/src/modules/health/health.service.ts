import { PrismaService } from '../../common/database/index.js';
import { RedisService } from '../../common/cache/index.js';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  timestamp: string;
  checks: {
    database: { status: string; latency?: string };
    redis: { status: string; latency?: string };
    storage: { status: string };
    memory: {
      used: string;
      total: string;
      percentage: string;
    };
  };
}

export class HealthService {
  async getHealth(): Promise<{ status: string; timestamp: string; uptime: number }> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  async getReadiness(): Promise<HealthStatus> {
    const checks = await this.runAllChecks();

    const allHealthy = checks.database.status === 'up' && checks.redis.status === 'up';
    const status = allHealthy ? 'healthy' : checks.database.status === 'up' ? 'degraded' : 'unhealthy';

    return {
      status,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      checks,
    };
  }

  async getLiveness(): Promise<{ status: string; pid: number; uptime: number }> {
    return {
      status: 'alive',
      pid: process.pid,
      uptime: process.uptime(),
    };
  }

  private async runAllChecks(): Promise<HealthStatus['checks']> {
    const [dbCheck, redisCheck] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
    ]);

    const memUsage = process.memoryUsage();

    return {
      database: dbCheck,
      redis: redisCheck,
      storage: { status: 'up' },
      memory: {
        used: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
        percentage: `${Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100)}%`,
      },
    };
  }

  private async checkDatabase(): Promise<{ status: string; latency?: string }> {
    const start = Date.now();
    try {
      const isHealthy = await PrismaService.getInstance().healthCheck();
      const latency = `${Date.now() - start}ms`;
      return { status: isHealthy ? 'up' : 'down', latency };
    } catch {
      return { status: 'down', latency: `${Date.now() - start}ms` };
    }
  }

  private async checkRedis(): Promise<{ status: string; latency?: string }> {
    const start = Date.now();
    try {
      const isHealthy = await RedisService.getInstance().healthCheck();
      const latency = `${Date.now() - start}ms`;
      return { status: isHealthy ? 'up' : 'down', latency };
    } catch {
      return { status: 'down', latency: `${Date.now() - start}ms` };
    }
  }
}
