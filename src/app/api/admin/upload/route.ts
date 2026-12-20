import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { imageExtension, UPLOADS_DIR } from '@/lib/uploads';

const MAX_BYTES = 5 * 1024 * 1024;

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

// The session is checked in src/proxy.ts, as for every /api/admin route.
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File) || !file.size) return refuse('Aucune image reçue.');
  if (file.size > MAX_BYTES) return refuse("L'image dépasse 5 Mo.", 413);

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = imageExtension(bytes);
  if (!extension) return refuse('Format refusé : choisissez une image PNG, JPG ou WebP.');

  const name = `${randomUUID()}.${extension}`;
  await mkdir(UPLOADS_DIR, { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, name), bytes);
  return NextResponse.json({ url: `/uploads/${name}` });
}
