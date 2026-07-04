import { PrismaService } from '../../common/database/index.js';
import { RedisService } from '../../common/cache/index.js';
import { env } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';
import type { FeatureFlagScope } from '@prisma/client';

const CACHE_PREFIX = 'ff:';
const CACHE_ALL = 'ff:all';

export interface FlagEvaluationContext {
  userId?: number;
  campusId?: number;
  role?: string;
  email?: string;
}

export interface FeatureFlagDef {
  key: string;
  name: string;
  isEnabled: boolean;
  scope: FeatureFlagScope;
  rolloutPercent: number;
  allowedRoles: string[];
  killSwitch: boolean;
  environment: string;
}

export class FeatureFlagsService {
  private db = PrismaService.getInstance().client;
  private redis = RedisService.getInstance();
  private ttl = env.FEATURE_FLAGS_CACHE_TTL;

  // ─── Evaluate a flag for a context ────────────────────────────────────────

  async isEnabled(key: string, context: FlagEvaluationContext = {}): Promise<boolean> {
    const flag = await this.getFlag(key);
    if (!flag) return false;

    // Kill switch overrides everything
    if (flag.killSwitch) return false;

    // Not enabled globally
    if (!flag.isEnabled) {
      // Check overrides
      return this.checkOverride(flag.key, context);
    }

    // Environment check
    if (flag.environment !== 'all' && flag.environment !== env.NODE_ENV) {
      return false;
    }

    // Role-based scope
    if (flag.scope === 'role' && flag.allowedRoles.length > 0) {
      if (!context.role || !flag.allowedRoles.includes(context.role)) {
        return this.checkOverride(flag.key, context);
      }
      return true;
    }

    // User-specific override check
    if (context.userId) {
      const override = await this.checkUserOverride(flag.key, String(context.userId));
      if (override !== null) return override;
    }

    // Campus-specific override check
    if (context.campusId) {
      const override = await this.checkUserOverride(flag.key, String(context.campusId), 'campus');
      if (override !== null) return override;
    }

    // Percentage rollout
    if (flag.scope === 'percentage' && context.userId) {
      return this.isInRollout(context.userId, flag.rolloutPercent);
    }

    return flag.isEnabled;
  }

  private isInRollout(userId: number, percent: number): boolean {
    // Consistent hash — same user always gets same result
    const hash = userId % 100;
    return hash < percent;
  }

  private async checkOverride(
    key: string,
    context: FlagEvaluationContext,
  ): Promise<boolean> {
    if (context.userId) {
      const override = await this.checkUserOverride(key, String(context.userId));
      if (override !== null) return override;
    }
    return false;
  }

  private async checkUserOverride(
    key: string,
    targetId: string,
    targetType: string = 'user',
  ): Promise<boolean | null> {
    const flag = await this.db.featureFlag.findUnique({
      where: { key },
      select: { id: true },
    });
    if (!flag) return null;

    const override = await this.db.featureFlagOverride.findUnique({
      where: {
        flagId_targetType_targetId: {
          flagId: flag.id,
          targetType,
          targetId,
        },
      },
    });

    if (!override) return null;
    if (override.expiresAt && override.expiresAt < new Date()) return null;
    return override.isEnabled;
  }

  // ─── CRUD ──────────────────────────────────────────────────────────────────

  async getFlag(key: string): Promise<FeatureFlagDef | null> {
    const cacheKey = `${CACHE_PREFIX}${key}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached) as FeatureFlagDef;

    const flag = await this.db.featureFlag.findUnique({ where: { key } });
    if (!flag) return null;

    const def: FeatureFlagDef = {
      key: flag.key,
      name: flag.name,
      isEnabled: flag.isEnabled,
      scope: flag.scope,
      rolloutPercent: flag.rolloutPercent,
      allowedRoles: flag.allowedRoles,
      killSwitch: flag.killSwitch,
      environment: flag.environment,
    };

    await this.redis.client.setex(cacheKey, this.TTL, JSON.stringify(def));
    return def;
  }

  async getAllFlags(): Promise<FeatureFlagDef[]> {
    const cached = await this.redis.client.get(CACHE_ALL);
    if (cached) return JSON.parse(cached) as FeatureFlagDef[];

    const flags = await this.db.featureFlag.findMany({ orderBy: { key: 'asc' } });
    const defs = flags.map((f) => ({
      key: f.key,
      name: f.name,
      isEnabled: f.isEnabled,
      scope: f.scope,
      rolloutPercent: f.rolloutPercent,
      allowedRoles: f.allowedRoles,
      killSwitch: f.killSwitch,
      environment: f.environment,
    }));

    await this.redis.client.set(CACHE_ALL, JSON.stringify(defs), this.ttl);
    return defs;
  }

  async createFlag(data: {
    key: string;
    name: string;
    description?: string;
    scope?: FeatureFlagScope;
    rolloutPercent?: number;
    allowedRoles?: string[];
    environment?: string;
  }): Promise<FeatureFlagDef> {
    const flag = await this.db.featureFlag.create({
      data: {
        key: data.key,
        name: data.name,
        description: data.description,
        scope: data.scope ?? 'global',
        rolloutPercent: data.rolloutPercent ?? 100,
        allowedRoles: data.allowedRoles ?? [],
        environment: data.environment ?? 'all',
      },
    });

    await this.invalidateCache(flag.key);
    logger.info(`Feature flag created: ${flag.key}`);

    return {
      key: flag.key,
      name: flag.name,
      isEnabled: flag.isEnabled,
      scope: flag.scope,
      rolloutPercent: flag.rolloutPercent,
      allowedRoles: flag.allowedRoles,
      killSwitch: flag.killSwitch,
      environment: flag.environment,
    };
  }

  async toggleFlag(key: string, isEnabled: boolean): Promise<void> {
    await this.db.featureFlag.update({
      where: { key },
      data: { isEnabled },
    });
    await this.invalidateCache(key);
    logger.info(`Feature flag toggled: ${key} = ${isEnabled}`);
  }

  async killSwitch(key: string): Promise<void> {
    await this.db.featureFlag.update({
      where: { key },
      data: { killSwitch: true, isEnabled: false },
    });
    await this.invalidateCache(key);
    logger.warn(`Feature flag KILL SWITCH activated: ${key}`);
  }

  async setOverride(
    key: string,
    targetType: string,
    targetId: string,
    isEnabled: boolean,
    reason?: string,
    expiresAt?: Date,
  ): Promise<void> {
    const flag = await this.db.featureFlag.findUniqueOrThrow({ where: { key } });

    await this.db.featureFlagOverride.upsert({
      where: { flagId_targetType_targetId: { flagId: flag.id, targetType, targetId } },
      create: { flagId: flag.id, targetType, targetId, isEnabled, reason, expiresAt },
      update: { isEnabled, reason, expiresAt },
    });

    await this.invalidateCache(key);
    logger.info(`Feature flag override set: ${key} for ${targetType}=${targetId} = ${isEnabled}`);
  }

  async removeOverride(key: string, targetType: string, targetId: string): Promise<void> {
    const flag = await this.db.featureFlag.findUniqueOrThrow({ where: { key } });

    await this.db.featureFlagOverride.delete({
      where: { flagId_targetType_targetId: { flagId: flag.id, targetType, targetId } },
    });

    await this.invalidateCache(key);
  }

  private async invalidateCache(key: string): Promise<void> {
    await this.redis.client.del(`${CACHE_PREFIX}${key}`);
    await this.redis.client.del(CACHE_ALL);
  }
}
