import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB (FR-26, BR-14, NFR-04)

export const uploadPdfMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES },
}).single('attachment');

// NFR-04: Validate extension, MIME type, %PDF- file signature, and size before writing privately
export async function saveValidatedPdf(file) {
  if (!file) return null;

  const ext = path.extname(file.originalname || '').toLowerCase();
  const isPdfSignature = file.buffer.subarray(0, 5).toString('ascii') === '%PDF-';

  if (ext !== '.pdf' || file.mimetype !== 'application/pdf' || !isPdfSignature) {
    throw new AppError(400, 'INVALID_FILE', 'Attachment must be a genuine PDF file.');
  }
  if (file.size > MAX_BYTES) {
    throw new AppError(400, 'FILE_TOO_LARGE', 'PDF attachment must be 5 MB or smaller.');
  }

  await fs.mkdir(env.uploadDir, { recursive: true });
  const storedName = `${crypto.randomUUID()}.pdf`;
  const storagePath = path.join(env.uploadDir, storedName);
  await fs.writeFile(storagePath, file.buffer);

  return {
    originalName: path.basename(file.originalname),
    storedName,
    mimeType: 'application/pdf',
    sizeBytes: file.size,
    storagePath,
  };
}
