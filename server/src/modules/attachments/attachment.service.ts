import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
  videos: ['video/mp4', 'video/webm', 'video/quicktime'],
  pdfs: ['application/pdf'],
  documents: [
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain', 'text/csv', 'text/markdown',
  ],
  source: [
    'application/javascript', 'application/json', 'application/xml', 'text/html', 'text/css',
    'application/typescript', 'text/x-python', 'text/x-java-source',
  ],
  archives: ['application/zip', 'application/x-rar-compressed', 'application/gzip', 'application/x-7z-compressed'],
};

const ALL_ALLOWED = Object.values(ALLOWED_MIME_TYPES).flat();
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

export class AttachmentService {
  /** Create an attachment metadata record (no actual upload — backend only) */
  async create(uploadedBy: number, input: {
    fileName: string; mimeType: string; size: number; url: string;
    storageProvider?: string; metadata?: Record<string, unknown>;
  }): Promise<unknown> {
    if (!ALL_ALLOWED.includes(input.mimeType)) {
      throw new BadRequestError(`File type '${input.mimeType}' is not allowed`);
    }
    if (input.size > MAX_FILE_SIZE) {
      throw new BadRequestError(`File size exceeds maximum of ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
    }

    return prisma.attachment.create({
      data: {
        uploadedBy,
        fileName: input.fileName,
        mimeType: input.mimeType,
        size: input.size,
        url: input.url,
        storageProvider: input.storageProvider ?? 'local',
        virusScanStatus: 'pending',
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  /** Link attachment to a message */
  async linkToMessage(attachmentId: number, messageId: number, userId: number): Promise<void> {
    const attachment = await prisma.attachment.findFirst({ where: { id: attachmentId } });
    if (!attachment) throw new NotFoundError('Attachment');
    if (attachment.uploadedBy !== userId) throw new ForbiddenError('You did not upload this file');

    await prisma.attachment.update({ where: { id: attachmentId }, data: { messageId } });
  }

  /** List attachments in a conversation */
  async listByConversation(conversationId: number, userId: number, page: number = 1, limit: number = 20, mimeFilter?: string): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    // Verify participant
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) throw new ForbiddenError('Not a participant');

    const where: Prisma.AttachmentWhereInput = {
      message: { conversationId, deletedAt: null },
    };
    if (mimeFilter) {
      const mimeTypes = ALLOWED_MIME_TYPES[mimeFilter];
      if (mimeTypes) where.mimeType = { in: mimeTypes };
    }

    const [attachments, total] = await Promise.all([
      prisma.attachment.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          uploader: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } },
          message: { select: { id: true, content: true, createdAt: true } },
        },
      }),
      prisma.attachment.count({ where }),
    ]);

    return { data: attachments, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Get a single attachment */
  async findById(id: number): Promise<unknown> {
    const attachment = await prisma.attachment.findFirst({
      where: { id },
      include: { uploader: { select: { uuid: true, profile: { select: { displayName: true } } } } },
    });
    if (!attachment) throw new NotFoundError('Attachment');
    return attachment;
  }

  /** List my uploads */
  async listByUser(userId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.AttachmentWhereInput = { uploadedBy: userId };
    const [attachments, total] = await Promise.all([
      prisma.attachment.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.attachment.count({ where }),
    ]);
    return { data: attachments, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Update virus scan status */
  async updateScanStatus(id: number, status: 'clean' | 'infected'): Promise<void> {
    await prisma.attachment.update({ where: { id }, data: { virusScanStatus: status } });
  }
}
