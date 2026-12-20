import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { IMAGE_TYPES, UPLOADS_DIR } from '@/lib/uploads';

const notFound = () => new Response('Introuvable', { status: 404 });

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // Only names made by the upload route: no way to reach another folder.
  const extension = /^[0-9a-f-]{36}\.(png|jpg|webp)$/.exec(file)?.[1];
  if (!extension) return notFound();

  try {
    const bytes = await readFile(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, file));
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': IMAGE_TYPES[extension],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return notFound();
    throw error;
  }
}
