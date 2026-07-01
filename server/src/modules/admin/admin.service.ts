import { PrismaService } from '../../common/database/index.js';
import { getAuditService } from '../audit/audit.service.js';
import { logger } from '../../common/logging/index.js';
import type { AdminRole } from '@prisma/client';

export interface AdminUserRecord {
  id: number;
  userId: number;
  role: AdminRole;
  isActive: boolean;
  permissions: string[];
  mfaEnabled: boolean;
  lastLoginAt: Date | null;
  lastLoginIp: string | null;
  createdAt: Date;
  user: { id: number; email: string; firstName: string; lastName: string };
}

export interface AdminListFilters {
  page?: number;
  limit?: number;
  role?: AdminRole;
  isActive?: boolean;
  search?: string;
}

export interface EntityListFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  campusId?: number;
  startDate?: Date;
  endDate?: Date;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BulkActionPayload {
  ids: number[];
  action: string;
  reason?: string;
}

export class AdminService {
  private db = PrismaService.getInstance().getClient();
  private audit = getAuditService();

  // ─── Admin User Management ──────────────────────────────────────────────────

  async createAdminUser(
    userId: number,
    role: AdminRole,
    permissions: string[] = [],
    actorId?: number,
  ): Promise<AdminUserRecord> {
    const existing = await this.db.adminUser.findUnique({ where: { userId } });
    if (existing) throw new Error('User already has an admin account');

    const adminUser = await this.db.adminUser.create({
      data: { userId, role, permissions },
      include: { user: { select: { id: true, email: true, firstName: true, lastName: true } } },
    });

    await this.audit.log({
      actorId,
      action: 'create',
      entityType: 'AdminUser',
      entityId: adminUser.id,
      description: `Created admin user with role ${role}`,
      newState: { userId, role },
    });

    logger.info(`Admin user created: userId=${userId} role=${role}`);
    return adminUser as unknown as AdminUserRecord;
  }

  async updateAdminRole(
    adminUserId: number,
    newRole: AdminRole,
    actorId?: number,
  ): Promise<void> {
    const current = await this.db.adminUser.findUniqueOrThrow({ where: { id: adminUserId } });

    await this.db.adminUser.update({
      where: { id: adminUserId },
      data: { role: newRole },
    });

    await this.audit.log({
      actorId,
      action: 'update',
      entityType: 'AdminUser',
      entityId: adminUserId,
      description: `Changed admin role from ${current.role} to ${newRole}`,
      previousState: { role: current.role },
      newState: { role: newRole },
    });
  }

  async deactivateAdminUser(adminUserId: number, actorId?: number): Promise<void> {
    await this.db.adminUser.update({
      where: { id: adminUserId },
      data: { isActive: false },
    });

    // Revoke all active sessions
    await this.db.adminSession.updateMany({
      where: { adminUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await this.audit.log({
      actorId,
      action: 'update',
      entityType: 'AdminUser',
      entityId: adminUserId,
      description: 'Admin user deactivated',
    });
  }

  async listAdmins(filters: AdminListFilters): Promise<{
    items: AdminUserRecord[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.role ? { role: filters.role } : {}),
      ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
      ...(filters.search
        ? {
            user: {
              OR: [
                { email: { contains: filters.search, mode: 'insensitive' as const } },
                { firstName: { contains: filters.search, mode: 'insensitive' as const } },
              ],
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.db.adminUser.findMany({
        where,
        include: { user: { select: { id: true, email: true, firstName: true, lastName: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.adminUser.count({ where }),
    ]);

    return { items: items as unknown as AdminUserRecord[], total, page, limit };
  }

  // ─── User Management (as admin) ────────────────────────────────────────────

  async listUsers(filters: EntityListFilters): Promise<{ items: unknown[]; total: number; page: number; limit: number }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.campusId
        ? { profile: { collegeId: filters.campusId } }
        : {}),
      ...(filters.search
        ? {
            OR: [
              { email: { contains: filters.search, mode: 'insensitive' as const } },
              { firstName: { contains: filters.search, mode: 'insensitive' as const } },
              { lastName: { contains: filters.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(filters.startDate || filters.endDate
        ? {
            createdAt: {
              ...(filters.startDate ? { gte: filters.startDate } : {}),
              ...(filters.endDate ? { lte: filters.endDate } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.db.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          isEmailVerified: true,
          createdAt: true,
          profile: {
            select: { college: { select: { id: true, name: true } }, skills: true },
          },
          _count: {
            select: {
              ordersAsClient: true,
              ordersAsFreelancer: true,
              services: true,
            },
          },
        },
        orderBy: { [filters.sortBy ?? 'createdAt']: filters.sortOrder ?? 'desc' },
        skip,
        take: limit,
      }),
      this.db.user.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async getUserDetail(userId: number): Promise<unknown> {
    return this.db.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
        profile: true,
        wallet: { select: { balance: true, heldBalance: true, currency: true } },
        subscription: { select: { plan: true, status: true, expiresAt: true } },
        _count: {
          select: {
            ordersAsClient: true,
            ordersAsFreelancer: true,
            services: true,
            reviewsGiven: true,
            reviewsReceived: true,
          },
        },
      },
    });
  }

  async banUser(
    userId: number,
    reason: string,
    actorId?: number,
    ipAddress?: string,
  ): Promise<void> {
    const user = await this.db.user.findUniqueOrThrow({ where: { id: userId } });

    await this.db.user.update({
      where: { id: userId },
      data: { status: 'banned' },
    });

    await this.audit.log({
      actorId,
      action: 'ban',
      entityType: 'User',
      entityId: userId,
      description: `User banned: ${reason}`,
      previousState: { status: user.status },
      newState: { status: 'banned', reason },
      ipAddress,
    });

    logger.warn(`User banned: userId=${userId}`, { actorId, reason });
  }

  async unbanUser(userId: number, actorId?: number): Promise<void> {
    const user = await this.db.user.findUniqueOrThrow({ where: { id: userId } });

    await this.db.user.update({
      where: { id: userId },
      data: { status: 'active' },
    });

    await this.audit.log({
      actorId,
      action: 'unban',
      entityType: 'User',
      entityId: userId,
      description: 'User unbanned',
      previousState: { status: user.status },
      newState: { status: 'active' },
    });
  }

  async suspendUser(userId: number, reason: string, actorId?: number): Promise<void> {
    await this.db.user.update({ where: { id: userId }, data: { status: 'suspended' } });
    await this.audit.log({
      actorId, action: 'suspend', entityType: 'User', entityId: userId,
      description: `User suspended: ${reason}`,
    });
  }

  async bulkAction(payload: BulkActionPayload, actorId?: number): Promise<{ processed: number }> {
    let processed = 0;

    for (const id of payload.ids) {
      try {
        switch (payload.action) {
          case 'ban':
            await this.banUser(id, payload.reason ?? 'Bulk ban', actorId);
            break;
          case 'unban':
            await this.unbanUser(id, actorId);
            break;
          case 'suspend':
            await this.suspendUser(id, payload.reason ?? 'Bulk suspend', actorId);
            break;
        }
        processed++;
      } catch (err) {
        logger.error(`Bulk action failed for id=${id}`, { error: err });
      }
    }

    await this.audit.log({
      actorId,
      action: 'bulk_action',
      entityType: 'User',
      entityId: 'bulk',
      description: `Bulk ${payload.action}: ${processed}/${payload.ids.length} processed`,
      newState: { action: payload.action, ids: payload.ids, processed },
    });

    return { processed };
  }

  // ─── Dashboard Stats ───────────────────────────────────────────────────────

  async getDashboardStats(): Promise<{
    users: { total: number; active: number; newToday: number; banned: number };
    services: { total: number; published: number; newToday: number };
    orders: { total: number; active: number; completed: number; disputed: number };
    revenue: { gmv: number; platformFee: number };
    campuses: { total: number; active: number };
    startups: { total: number; verified: number };
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, activeUsers, newTodayUsers, bannedUsers,
      totalServices, publishedServices, newTodayServices,
      totalOrders, activeOrders, completedOrders, disputedOrders,
      gmvResult,
      totalCampuses, totalStartups, verifiedStartups,
    ] = await Promise.all([
      this.db.user.count(),
      this.db.user.count({ where: { status: 'active' } }),
      this.db.user.count({ where: { createdAt: { gte: today } } }),
      this.db.user.count({ where: { status: 'banned' } }),
      this.db.service.count(),
      this.db.service.count({ where: { status: 'published' } }),
      this.db.service.count({ where: { createdAt: { gte: today } } }),
      this.db.order.count(),
      this.db.order.count({ where: { status: { in: ['pending', 'in_progress', 'delivered'] } } }),
      this.db.order.count({ where: { status: 'completed' } }),
      this.db.order.count({ where: { status: 'disputed' } }),
      this.db.order.aggregate({ where: { status: 'completed' }, _sum: { totalAmount: true, platformFee: true } }),
      this.db.college.count(),
      this.db.startup.count(),
      this.db.startup.count({ where: { isVerified: true } }),
    ]);

    return {
      users: { total: totalUsers, active: activeUsers, newToday: newTodayUsers, banned: bannedUsers },
      services: { total: totalServices, published: publishedServices, newToday: newTodayServices },
      orders: { total: totalOrders, active: activeOrders, completed: completedOrders, disputed: disputedOrders },
      revenue: {
        gmv: Number(gmvResult._sum.totalAmount ?? 0),
        platformFee: Number(gmvResult._sum.platformFee ?? 0),
      },
      campuses: { total: totalCampuses, active: totalCampuses },
      startups: { total: totalStartups, verified: verifiedStartups },
    };
  }

  // ─── Admin Action Log ──────────────────────────────────────────────────────

  async logAdminAction(
    adminUserId: number,
    action: string,
    targetType?: string,
    targetId?: number,
    description?: string,
    previousState?: Record<string, unknown>,
    newState?: Record<string, unknown>,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    await this.db.adminActionLog.create({
      data: {
        adminUserId,
        action,
        targetType,
        targetId,
        description,
        previousState: previousState as never,
        newState: newState as never,
        ipAddress,
        userAgent,
      },
    });
  }

  async getActivityLog(
    adminUserId?: number,
    page: number = 1,
    limit: number = 50,
  ): Promise<{ items: unknown[]; total: number }> {
    const skip = (page - 1) * limit;
    const where = adminUserId ? { adminUserId } : {};

    const [items, total] = await Promise.all([
      this.db.adminActionLog.findMany({
        where,
        include: {
          adminUser: {
            include: { user: { select: { email: true, firstName: true, lastName: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.adminActionLog.count({ where }),
    ]);

    return { items, total };
  }

  // ─── Role & Permission Management ──────────────────────────────────────────

  async listRolePermissions(role: AdminRole): Promise<string[]> {
    const perms = await this.db.adminRolePermission.findMany({ where: { role } });
    return perms.map((p) => p.permission);
  }

  async addRolePermission(role: AdminRole, permission: string): Promise<void> {
    await this.db.adminRolePermission.create({ data: { role, permission } });
    logger.info(`Permission ${permission} added to role ${role}`);
  }

  async removeRolePermission(role: AdminRole, permission: string): Promise<void> {
    await this.db.adminRolePermission.deleteMany({ where: { role, permission } });
    logger.info(`Permission ${permission} removed from role ${role}`);
  }
}
