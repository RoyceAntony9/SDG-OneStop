import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOAD_DIR = process.env.UPLOAD_PATH || './server/uploads';
const CERT_DIR = path.join(UPLOAD_DIR, 'certificates');

// Ensure certificates directory exists
if (!fs.existsSync(CERT_DIR)) {
  fs.mkdirSync(CERT_DIR, { recursive: true });
}

interface CertificateData {
  userName: string;
  activityTitle: string;
  sdgTitle?: string;
  sdgId?: number;
  date: Date;
  certificateId: string;
  activityId: number;
}

/**
 * Generate a PDF certificate and return its URL and hash.
 */
export async function generateCertificate(data: CertificateData): Promise<{ url: string; hash: string }> {
  const filename = `cert-${data.certificateId}.pdf`;
  const filepath = path.join(CERT_DIR, filename);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margins: { top: 50, bottom: 50, left: 60, right: 60 },
    });

    const writeStream = fs.createWriteStream(filepath);
    doc.pipe(writeStream);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Background
    doc.rect(0, 0, pageWidth, pageHeight).fill('#fefefe');

    // Outer border
    doc.rect(15, 15, pageWidth - 30, pageHeight - 30)
      .lineWidth(3)
      .strokeColor('#1e3a5f')
      .stroke();

    // Inner border
    doc.rect(25, 25, pageWidth - 50, pageHeight - 50)
      .lineWidth(1)
      .strokeColor('#3b82f6')
      .stroke();

    // Decorative corners
    const cornerSize = 30;
    // Top-left
    doc.moveTo(25, 25 + cornerSize).lineTo(25, 25).lineTo(25 + cornerSize, 25).lineWidth(4).strokeColor('#1e3a5f').stroke();
    // Top-right
    doc.moveTo(pageWidth - 25 - cornerSize, 25).lineTo(pageWidth - 25, 25).lineTo(pageWidth - 25, 25 + cornerSize).lineWidth(4).strokeColor('#1e3a5f').stroke();
    // Bottom-left
    doc.moveTo(25, pageHeight - 25 - cornerSize).lineTo(25, pageHeight - 25).lineTo(25 + cornerSize, pageHeight - 25).lineWidth(4).strokeColor('#1e3a5f').stroke();
    // Bottom-right
    doc.moveTo(pageWidth - 25 - cornerSize, pageHeight - 25).lineTo(pageWidth - 25, pageHeight - 25).lineTo(pageWidth - 25, pageHeight - 25 - cornerSize).lineWidth(4).strokeColor('#1e3a5f').stroke();

    // Organization name
    doc.fontSize(12)
      .fillColor('#6b7280')
      .text('SDG One-Stop Platform', 0, 55, { align: 'center' });

    // Title
    doc.fontSize(36)
      .fillColor('#1e3a5f')
      .text('Certificate of Participation', 0, 80, { align: 'center' });

    // Divider line
    const dividerY = 130;
    doc.moveTo(pageWidth / 2 - 120, dividerY)
      .lineTo(pageWidth / 2 + 120, dividerY)
      .lineWidth(2)
      .strokeColor('#3b82f6')
      .stroke();

    // "This is to certify that"
    doc.fontSize(13)
      .fillColor('#6b7280')
      .text('This is to certify that', 0, 150, { align: 'center' });

    // User name
    doc.fontSize(28)
      .fillColor('#1e3a5f')
      .text(data.userName, 0, 175, { align: 'center' });

    // Formal statement
    doc.fontSize(13)
      .fillColor('#6b7280')
      .text('has successfully participated in and contributed to the project', 0, 220, { align: 'center' });

    // Project title
    doc.fontSize(22)
      .fillColor('#3b82f6')
      .text(`"${data.activityTitle}"`, 60, 250, { align: 'center', width: pageWidth - 120 });

    // SDG reference
    if (data.sdgTitle && data.sdgId) {
      doc.fontSize(14)
        .fillColor('#4b5563')
        .text(`in support of Sustainable Development Goal ${data.sdgId}:`, 0, 295, { align: 'center' });

      doc.fontSize(16)
        .fillColor('#1e3a5f')
        .text(data.sdgTitle, 0, 318, { align: 'center' });
    }

    // Date
    const dateStr = data.date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    doc.fontSize(12)
      .fillColor('#6b7280')
      .text(`Issued on: ${dateStr}`, 0, 360, { align: 'center' });

    // Certificate ID
    doc.fontSize(10)
      .fillColor('#9ca3af')
      .text(`Certificate ID: ${data.certificateId}`, 0, 385, { align: 'center' });

    // Verification URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    doc.fontSize(9)
      .fillColor('#9ca3af')
      .text(`Verify at: ${baseUrl}/api/certificates/${data.certificateId}/verify`, 0, 405, { align: 'center' });

    // Decorative globe emoji
    doc.fontSize(24)
      .text('🌍', pageWidth / 2 - 15, 430, { align: 'center' });

    doc.end();

    writeStream.on('finish', () => {
      // Generate hash for integrity verification
      const fileBuffer = fs.readFileSync(filepath);
      const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      resolve({ url: `/uploads/certificates/${filename}`, hash });
    });

    writeStream.on('error', reject);
  });
}
