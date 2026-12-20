import { prisma } from '@/lib/prisma';
import { IMAGE_TYPES } from '@/lib/uploads';

const notFound = () => new Response('Introuvable', { status: 404 });

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // Only names made by the upload route: anything else never reaches the database.
  const extension = /^[0-9a-f-]{36}\.(png|jpg|webp)$/.exec(file)?.[1];
  if (!extension) return notFound();

  const image = await prisma.uploadedImage.findUnique({ where: { name: file } });
  if (!image) return notFound();

  return new Response(new Uint8Array(image.data), {
    headers: {
      'Content-Type': IMAGE_TYPES[extension],
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
