import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { FeatureFlagsService } from './feature-flags.service.js';
import type { FeatureFlagScope } from '@prisma/client';

const service = new FeatureFlagsService();

/**
 * @swagger
 * tags:
 *   name: FeatureFlags
 *   description: Feature flag management and evaluation
 */

/**
 * @swagger
 * /feature-flags:
 *   get:
 *     summary: Get all feature flags
 *     tags: [FeatureFlags]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Feature flags list
 */
export async function getAllFlags(_req: Request, res: Response): Promise<void> {
  const flags = await service.getAllFlags();
  res.json({ success: true, data: flags, count: flags.length });
}

/**
 * @swagger
 * /feature-flags/{key}/evaluate:
 *   get:
 *     summary: Evaluate a feature flag for current user
 *     tags: [FeatureFlags]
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
 *         description: Flag evaluation result
 */
export async function evaluateFlag(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const isEnabled = await service.isEnabled(key, {
    userId: req.user?.id,
    campusId: (req.user as unknown as Record<string,unknown>)?.['campusId'] as number | undefined,
    role: req.user?.role,
  });
  res.json({ success: true, data: { key, isEnabled } });
}

/**
 * @swagger
 * /feature-flags:
 *   post:
 *     summary: Create a feature flag
 *     tags: [FeatureFlags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [key, name]
 *             properties:
 *               key:
 *                 type: string
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               scope:
 *                 type: string
 *                 enum: [global, campus, user, role, percentage]
 *               rolloutPercent:
 *                 type: number
 *               allowedRoles:
 *                 type: array
 *                 items:
 *                   type: string
 *               environment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Feature flag created
 */
export async function createFlag(req: Request, res: Response): Promise<void> {
  const data = req.body as {
    key: string;
    name: string;
    description?: string;
    scope?: FeatureFlagScope;
    rolloutPercent?: number;
    allowedRoles?: string[];
    environment?: string;
  };

  const flag = await service.createFlag(data);
  res.status(StatusCodes.CREATED).json({ success: true, data: flag });
}

/**
 * @swagger
 * /feature-flags/{key}/toggle:
 *   patch:
 *     summary: Toggle a feature flag on/off
 *     tags: [FeatureFlags]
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
 *             required: [isEnabled]
 *             properties:
 *               isEnabled:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Flag toggled
 */
export async function toggleFlag(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const { isEnabled } = req.body as { isEnabled: boolean };
  await service.toggleFlag(key, isEnabled);
  res.json({ success: true, message: `Flag ${key} is now ${isEnabled ? 'enabled' : 'disabled'}` });
}

/**
 * @swagger
 * /feature-flags/{key}/kill-switch:
 *   post:
 *     summary: Activate kill switch for a flag (immediate global disable)
 *     tags: [FeatureFlags]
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
 *         description: Kill switch activated
 */
export async function killSwitch(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  await service.killSwitch(key);
  res.json({ success: true, message: `Kill switch activated for flag: ${key}` });
}

/**
 * @swagger
 * /feature-flags/{key}/overrides:
 *   post:
 *     summary: Set a flag override for a specific user/campus/role
 *     tags: [FeatureFlags]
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
 *             required: [targetType, targetId, isEnabled]
 *             properties:
 *               targetType:
 *                 type: string
 *                 enum: [user, campus, role]
 *               targetId:
 *                 type: string
 *               isEnabled:
 *                 type: boolean
 *               reason:
 *                 type: string
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Override set
 */
export async function setOverride(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const { targetType, targetId, isEnabled, reason, expiresAt } = req.body as {
    targetType: string;
    targetId: string;
    isEnabled: boolean;
    reason?: string;
    expiresAt?: string;
  };

  await service.setOverride(
    key,
    targetType,
    targetId,
    isEnabled,
    reason,
    expiresAt ? new Date(expiresAt) : undefined,
  );

  res.json({ success: true, message: 'Override set' });
}

/**
 * @swagger
 * /feature-flags/{key}/overrides:
 *   delete:
 *     summary: Remove a flag override
 *     tags: [FeatureFlags]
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
 *             required: [targetType, targetId]
 *             properties:
 *               targetType:
 *                 type: string
 *               targetId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Override removed
 */
export async function removeOverride(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const { targetType, targetId } = req.body as { targetType: string; targetId: string };
  await service.removeOverride(key, targetType, targetId);
  res.json({ success: true, message: 'Override removed' });
}
