import { PrismaService } from '../../common/database/index.js';
import { RedisService } from '../../common/cache/index.js';
import { env } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';

export interface PlatformSettingValue {
  key: string;
  value: unknown;
  description?: string;
  category: string;
  scope: string;
  scopeId?: string;
  isPublic: boolean;
}

const CACHE_PREFIX = 'platform:setting:';
const DEFAULT_TTL = env.FEATURE_FLAGS_CACHE_TTL;

export class PlatformSettingsService {
  private db = PrismaService.getInstance().client;
  private redis = RedisService.getInstance();

  // ─── Get Setting ───────────────────────────────────────────────────────────

  async get(key: string): Promise<unknown> {
    const cacheKey = `${CACHE_PREFIX}${key}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const setting = await this.db.platformSetting.findUnique({ where: { key } });
    if (!setting) return null;

    await this.redis.client.set(cacheKey, JSON.stringify(setting.value), DEFAULT_TTL);
    return setting.value;
  }

  async getWithDefault<T>(key: string, defaultValue: T): Promise<T> {
    const value = await this.get(key);
    return (value ?? defaultValue) as T;
  }

  async getAll(category?: string, scope?: string): Promise<PlatformSettingValue[]> {
    const settings = await this.db.platformSetting.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(scope ? { scope } : {}),
      },
      orderBy: [{ category: 'asc' }, { key: 'asc' }],
    });

    return settings.map((s) => ({
      key: s.key,
      value: s.value,
      description: s.description ?? undefined,
      category: s.category,
      scope: s.scope,
      scopeId: s.scopeId ?? undefined,
      isPublic: s.isPublic,
    }));
  }

  async getPublic(): Promise<PlatformSettingValue[]> {
    return this.getAll(undefined, 'global');
  }

  // ─── Set / Update Setting ──────────────────────────────────────────────────

  async set(
    key: string,
    value: unknown,
    meta: {
      description?: string;
      category?: string;
      scope?: string;
      scopeId?: string;
      isPublic?: boolean;
      isEditable?: boolean;
      updatedBy?: number;
    } = {},
  ): Promise<PlatformSettingValue> {
    const setting = await this.db.platformSetting.upsert({
      where: { key },
      create: {
        key,
        value: value as never,
        description: meta.description,
        category: meta.category ?? 'general',
        scope: meta.scope ?? 'global',
        scopeId: meta.scopeId,
        isPublic: meta.isPublic ?? false,
        isEditable: meta.isEditable ?? true,
        updatedBy: meta.updatedBy,
      },
      update: {
        value: value as never,
        description: meta.description,
        updatedBy: meta.updatedBy,
      },
    });

    // Invalidate cache
    await this.redis.client.del(`${CACHE_PREFIX}${key}`);

    logger.info(`Platform setting updated: ${key}`, { updatedBy: meta.updatedBy });

    return {
      key: setting.key,
      value: setting.value,
      description: setting.description ?? undefined,
      category: setting.category,
      scope: setting.scope,
      scopeId: setting.scopeId ?? undefined,
      isPublic: setting.isPublic,
    };
  }

  async delete(key: string): Promise<void> {
    await this.db.platformSetting.delete({ where: { key } });
    await this.redis.client.del(`${CACHE_PREFIX}${key}`);
    logger.info(`Platform setting deleted: ${key}`);
  }

  // ─── Bulk Operations ───────────────────────────────────────────────────────

  async seedDefaults(
    defaults: Array<{
      key: string;
      value: unknown;
      description?: string;
      category: string;
      isPublic?: boolean;
    }>,
  ): Promise<void> {
    for (const d of defaults) {
      const existing = await this.db.platformSetting.findUnique({ where: { key: d.key } });
      if (!existing) {
        await this.set(d.key, d.value, {
          description: d.description,
          category: d.category,
          isPublic: d.isPublic,
        });
      }
    }
    logger.info(`Platform settings seeded: ${defaults.length} defaults`);
  }
}
