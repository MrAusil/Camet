import type { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
import type { UpdateUserInput, ListUsersInput } from '../../api/validators/index.js';

const userService = new UserService();

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get current authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user data
 */
export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const user = await userService.findByUuid(req.user.uuid);
    ApiResponse.success(res, user);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/users/{uuid}:
 *   get:
 *     tags: [Users]
 *     summary: Get user by UUID
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data
 *       404:
 *         description: User not found
 */
export async function getByUuid(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await userService.findByUuid(req.params.uuid as string);
    ApiResponse.success(res, user);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     tags: [Users]
 *     summary: List users (admin)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated user list
 */
export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListUsersInput;
    const { data, meta } = await userService.list(query);
    ApiResponse.paginated(res, data, meta);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/users/{uuid}:
 *   patch:
 *     tags: [Users]
 *     summary: Update user (admin)
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Updated user
 */
export async function updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const input = req.body as UpdateUserInput;
    const user = await userService.update(req.params.uuid as string, input, req.user.id);
    ApiResponse.success(res, user);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/users/{uuid}:
 *   delete:
 *     tags: [Users]
 *     summary: Deactivate user (soft delete)
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: User deactivated
 */
export async function deactivateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await userService.deactivate(req.params.uuid as string, req.user.id);
    ApiResponse.noContent(res);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/users/stats:
 *   get:
 *     tags: [Users]
 *     summary: Get user statistics (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User statistics
 */
export async function getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stats = await userService.getStats();
    ApiResponse.success(res, stats);
  } catch (error) {
    next(error);
  }
}
