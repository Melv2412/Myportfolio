import path from 'node:path';

// Outside /public: Next only serves the public files that existed at build time.
export const UPLOADS_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), 'uploads');

export const IMAGE_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
};

/** Detects the format from the file's content; the name and type sent by the browser are not trusted. */
export function imageExtension(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg';
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}
