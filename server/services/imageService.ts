import fs from 'fs';
import path from 'path';

/**
 * Lightweight AI-based image validation service.
 * Phase 1: Heuristic checks (file exists, not blank, valid image).
 * Phase 2 (placeholder): External API for content analysis.
 */

/**
 * Validate an uploaded image file and return a heuristic score 0-100.
 */
export async function validateImage(imagePath: string): Promise<{ score: number; reasons: string[] }> {
  const reasons: string[] = [];
  let score = 0;

  // Check 1: File exists
  const absolutePath = path.resolve(imagePath);
  if (!fs.existsSync(absolutePath)) {
    return { score: 0, reasons: ['File does not exist'] };
  }
  score += 20;
  reasons.push('File exists');

  // Check 2: File size (not empty, not too small)
  const stats = fs.statSync(absolutePath);
  if (stats.size < 1000) {
    return { score: 10, reasons: [...reasons, 'File too small — likely blank or corrupt'] };
  }
  if (stats.size > 100) {
    score += 20;
    reasons.push('File has substantial size');
  }

  // Check 3: Valid image magic bytes
  const buffer = Buffer.alloc(8);
  const fd = fs.openSync(absolutePath, 'r');
  fs.readSync(fd, buffer, 0, 8, 0);
  fs.closeSync(fd);

  const isJPEG = buffer[0] === 0xFF && buffer[1] === 0xD8;
  const isPNG = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
  const isWebP = buffer[8] === 0x57 || (buffer[0] === 0x52 && buffer[1] === 0x49); // RIFF...WEBP

  if (isJPEG || isPNG || isWebP) {
    score += 30;
    reasons.push('Valid image format detected');
  } else {
    return { score, reasons: [...reasons, 'Not a valid image format'] };
  }

  // Check 4: Reasonable file size for a photo (> 10KB typically)
  if (stats.size > 10000) {
    score += 15;
    reasons.push('File size consistent with a photograph');
  }

  // Check 5: Not suspiciously large (> 20MB)
  if (stats.size < 20 * 1024 * 1024) {
    score += 15;
    reasons.push('File size within normal range');
  } else {
    reasons.push('File unusually large');
  }

  return { score: Math.min(score, 100), reasons };
}
