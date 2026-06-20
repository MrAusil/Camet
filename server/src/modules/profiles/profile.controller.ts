import type { Request, Response, NextFunction } from 'express';
import { ProfileService } from './profile.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
import type { UpdateProfileInput } from '../../api/validators/index.js';

const profileService = new ProfileService();

/**
 * @swagger
 * /api/v1/profiles/me:
 *   get:
 *     tags: [Profiles]
 *     summary: Get current user's profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 */
export async function getMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const profile = await profileService.findByUserId(req.user.id);
    ApiResponse.success(res, profile);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/profiles/me:
 *   put:
 *     tags: [Profiles]
 *     summary: Update current user's profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileInput'
 *     responses:
 *       200:
 *         description: Updated profile
 */
export async function updateMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const input = req.body as UpdateProfileInput;
    const profile = await profileService.update(req.user.id, input);
    ApiResponse.success(res, profile);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/profiles/{username}:
 *   get:
 *     tags: [Profiles]
 *     summary: Get profile by username
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Profile data
 *       404:
 *         description: Profile not found
 */
export async function getByUsername(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const profile = await profileService.findByUsername(req.params.username as string);
    ApiResponse.success(res, profile);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/profiles:
 *   get:
 *     tags: [Profiles]
 *     summary: Search profiles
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
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: skills
 *         schema:
 *           type: string
 *           description: Comma-separated skills
 *       - in: query
 *         name: collegeId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Search results
 */
export async function searchProfiles(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as Record<string, string | undefined>;
    const skills = query.skills ? query.skills.split(',').map((s) => s.trim()) : undefined;

    const { data, meta } = await profileService.search({
      page: Number(query.page) || 1,
      limit: Number(query.limit) || 20,
      sortBy: query.sortBy,
      sortOrder: (query.sortOrder as 'asc' | 'desc') ?? 'desc',
      skills,
      collegeId: query.collegeId ? Number(query.collegeId) : undefined,
      search: query.search,
    });

    ApiResponse.paginated(res, data, meta);
  } catch (error) {
    next(error);
  }
}
