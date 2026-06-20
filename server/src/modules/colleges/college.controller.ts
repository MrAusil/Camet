import type { Request, Response, NextFunction } from 'express';
import { CollegeService } from './college.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import type { CreateCollegeInput, UpdateCollegeInput, ListCollegesInput } from '../../api/validators/index.js';

const collegeService = new CollegeService();

/**
 * @swagger
 * /api/v1/colleges:
 *   get:
 *     tags: [Colleges]
 *     summary: List colleges
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, inactive, pending] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated college list
 */
export async function listColleges(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListCollegesInput;
    const { data, meta } = await collegeService.list(query);
    ApiResponse.paginated(res, data, meta);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/colleges/{slug}:
 *   get:
 *     tags: [Colleges]
 *     summary: Get college by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: College data
 *       404:
 *         description: College not found
 */
export async function getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const college = await collegeService.findBySlug(req.params.slug as string);
    ApiResponse.success(res, college);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/colleges:
 *   post:
 *     tags: [Colleges]
 *     summary: Create a new college (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCollegeInput'
 *     responses:
 *       201:
 *         description: College created
 *       409:
 *         description: Slug or domain conflict
 */
export async function createCollege(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = req.body as CreateCollegeInput;
    const college = await collegeService.create(input);
    ApiResponse.created(res, college);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/colleges/{slug}:
 *   patch:
 *     tags: [Colleges]
 *     summary: Update college (admin)
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Updated college
 */
export async function updateCollege(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = req.body as UpdateCollegeInput;
    const college = await collegeService.update(req.params.slug as string, input);
    ApiResponse.success(res, college);
  } catch (error) {
    next(error);
  }
}
