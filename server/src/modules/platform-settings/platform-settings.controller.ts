import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PlatformSettingsService } from './platform-settings.service.js';

const service = new PlatformSettingsService();

/**
 * @swagger
 * tags:
 *   name: PlatformSettings
 *   description: Platform-wide settings management (admin)
 */

/**
 * @swagger
 * /platform-settings:
 *   get:
 *     summary: Get all platform settings
 *     tags: [PlatformSettings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: scope
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Settings list
 */
export async function getAllSettings(req: Request, res: Response): Promise<void> {
  const { category, scope } = req.query as { category?: string; scope?: string };
  const settings = await service.getAll(category, scope);
  res.json({ success: true, data: settings, count: settings.length });
}

/**
 * @swagger
 * /platform-settings/public:
 *   get:
 *     summary: Get public platform settings
 *     tags: [PlatformSettings]
 *     responses:
 *       200:
 *         description: Public settings
 */
export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  const settings = await service.getPublic();
  res.json({ success: true, data: settings });
}

/**
 * @swagger
 * /platform-settings/{key}:
 *   get:
 *     summary: Get a specific setting
 *     tags: [PlatformSettings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Setting value
 *       404:
 *         description: Setting not found
 */
export async function getSetting(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const value = await service.get(key);
  if (value === null) {
    res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Setting not found' });
    return;
  }
  res.json({ success: true, data: { key, value } });
}

/**
 * @swagger
 * /platform-settings/{key}:
 *   put:
 *     summary: Update a platform setting
 *     tags: [PlatformSettings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               value:
 *                 type: object
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Setting updated
 */
export async function updateSetting(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const { value, description, category, isPublic } = req.body as {
    value: unknown;
    description?: string;
    category?: string;
    isPublic?: boolean;
  };

  const updated = await service.set(key, value, {
    description,
    category,
    isPublic,
    updatedBy: req.user?.id,
  });

  res.json({ success: true, data: updated });
}

/**
 * @swagger
 * /platform-settings/{key}:
 *   delete:
 *     summary: Delete a platform setting
 *     tags: [PlatformSettings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Setting deleted
 */
export async function deleteSetting(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  await service.delete(key);
  res.json({ success: true, message: 'Setting deleted' });
}
