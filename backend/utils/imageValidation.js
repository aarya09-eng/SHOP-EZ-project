import { fileTypeFromBuffer } from 'file-type';

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function detectSupportedImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return null;
  const detected = await fileTypeFromBuffer(buffer);
  return detected && allowedImageTypes.has(detected.mime) ? detected : null;
}
