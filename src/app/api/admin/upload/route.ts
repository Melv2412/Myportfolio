import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { imageExtension, MAX_IMAGE_BYTES } from '@/lib/uploads';

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

// The session is checked in src/proxy.ts, as for every /api/admin route.
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File) || !file.size) return refuse('Aucune image reçue.');
  if (file.size > MAX_IMAGE_BYTES) return refuse("L'image dépasse 4 Mo.", 413);

  const data = Buffer.from(await file.arrayBuffer());
  const extension = imageExtension(data);
  if (!extension) return refuse('Format refusé : choisissez une image PNG, JPG ou WebP.');

  const name = `${randomUUID()}.${extension}`;
  await prisma.uploadedImage.create({ data: { name, data } });
  return NextResponse.json({ url: `/uploads/${name}` });
}
