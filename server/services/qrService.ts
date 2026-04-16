import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';

const UPLOAD_DIR = process.env.UPLOAD_PATH || './server/uploads';
const QR_DIR = path.join(UPLOAD_DIR, 'qr');

// Ensure QR directory exists
if (!fs.existsSync(QR_DIR)) {
  fs.mkdirSync(QR_DIR, { recursive: true });
}

/**
 * Generate a QR code image for an activity verification URL.
 * @returns relative path to the QR image
 */
export async function generateActivityQR(activityId: number): Promise<string> {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const verifyUrl = `${baseUrl}/verify/${activityId}`;
  const filename = `activity-${activityId}-${Date.now()}.png`;
  const filepath = path.join(QR_DIR, filename);

  await QRCode.toFile(filepath, verifyUrl, {
    width: 400,
    margin: 2,
    color: {
      dark: '#1a1a2e',
      light: '#ffffff',
    },
  });

  return `/uploads/qr/${filename}`;
}
