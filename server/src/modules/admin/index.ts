export { AdminService } from './admin.service.js';
export { requireAdmin, requireAdminRole, requirePermission } from './admin-rbac.middleware.js';
export { default as adminRouter } from './admin.routes.js';
export type { AdminUserRecord, AdminListFilters, EntityListFilters, BulkActionPayload } from './admin.service.js';
