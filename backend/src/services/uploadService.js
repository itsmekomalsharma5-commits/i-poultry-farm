import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { isCloudinaryConfigured } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

export const uploadImageBuffer = async (file) => {
  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'greenfeather-poultry/products',
          resource_type: 'image',
        },
        (error, uploaded) => {
          if (error) return reject(error);
          resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      storage: 'cloudinary',
    };
  }

  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  const ext = path.extname(file.originalname || '') || '.jpg';
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.join(LOCAL_UPLOADS_DIR, safeName);
  await fs.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: safeName,
    storage: 'local',
  };
};

