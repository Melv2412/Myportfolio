import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import {
  getAboutInfo,
  getPortfolioProjects,
  getProfile,
  getQualifications,
  getServices,
  getSkillGroups,
} from '@/lib/content';

type Row = Record<string, unknown>;
type Context = { params: Promise<{ section: string }> };

class InvalidInput extends Error {}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

function pick<K extends string>(row: Row, keys: readonly K[]) {
  return Object.fromEntries(keys.map((key) => [key, text(row[key])])) as Record<K, string>;
}

/** An entry kept in the admin but left off the site. */
const hidden = (row: Row) => row.hidden === true;

/** Links open in a new tab on the site: only web addresses are accepted. */
function webLink(value: string, label: string) {
  if (value && !/^https?:\/\/\S+$/i.test(value)) {
    throw new InvalidInput(`Le champ « ${label} » doit être une adresse commençant par https://.`);
  }
}

function required(value: string, label: string) {
  if (!value) throw new InvalidInput(`Le champ « ${label} » est obligatoire.`);
}

function rows(value: unknown): Row[] {
  if (!Array.isArray(value) || value.some((row) => !row || typeof row !== 'object')) {
    throw new InvalidInput('Données invalides.');
  }
  return value;
}

/** Each section is read and saved as a whole; a save either fully applies or changes nothing. */
const sections: Record<string, { read: () => Promise<unknown>; save: (body: unknown) => Promise<unknown> }> = {
  profile: {
    read: getProfile,
    save: async (body) => {
      const data = pick(rows([body])[0], [
        'title', 'subtitle', 'description', 'phone', 'email', 'location', 'linkedin', 'github', 'cvUrl',
      ]);
      required(data.title, 'Titre');
      required(data.email, 'E-mail');
      const existing = await prisma.profile.findFirst();
      return existing
        ? prisma.profile.update({ where: { id: existing.id }, data })
        : prisma.profile.create({ data });
    },
  },

  about: {
    read: getAboutInfo,
    save: async (body) => {
      const data = pick(rows([body])[0], ['description', 'yearsExp', 'projectsCount', 'certifications', 'imageUrl']);
      required(data.description, 'Description');
      const existing = await prisma.aboutInfo.findFirst();
      return existing
        ? prisma.aboutInfo.update({ where: { id: existing.id }, data })
        : prisma.aboutInfo.create({ data });
    },
  },

  skills: {
    read: () => getSkillGroups({ all: true }),
    save: (body) => {
      const groups = rows(body).map((row, order) => {
        const data = pick(row, ['title', 'subtitle', 'icon']);
        required(data.title, 'Titre');
        const items = rows(row.items)
          .map((item) => ({ name: text(item.name), percentage: Number(item.percentage) || 0, hidden: hidden(item) }))
          .filter((item) => item.name)
          .map((item, i) => ({ ...item, order: i }));
        return prisma.skillGroup.create({ data: { ...data, order, hidden: hidden(row), items: { create: items } } });
      });
      return prisma.$transaction([prisma.skillItem.deleteMany(), prisma.skillGroup.deleteMany(), ...groups]);
    },
  },

  qualifications: {
    read: async () => {
      const { education, work } = await getQualifications({ all: true });
      return [...education, ...work];
    },
    save: (body) => {
      const data = rows(body).map((row, order) => {
        const entry = pick(row, ['type', 'title', 'subtitle', 'date']);
        required(entry.title, 'Titre');
        if (entry.type !== 'education' && entry.type !== 'work') throw new InvalidInput('Type invalide.');
        return { ...entry, order, hidden: hidden(row) };
      });
      return prisma.$transaction([prisma.qualification.deleteMany(), prisma.qualification.createMany({ data })]);
    },
  },

  services: {
    read: () => getServices({ all: true }),
    save: (body) => {
      const services = rows(body).map((row, order) => {
        const data = pick(row, ['icon', 'titleLine1', 'titleLine2']);
        required(data.titleLine1, 'Titre, ligne 1');
        const items = rows(row.items)
          .map((item) => ({ text: text(item.text), hidden: hidden(item) }))
          .filter((item) => item.text)
          .map((item, i) => ({ ...item, order: i }));
        return prisma.service.create({ data: { ...data, order, hidden: hidden(row), items: { create: items } } });
      });
      return prisma.$transaction([prisma.serviceItem.deleteMany(), prisma.service.deleteMany(), ...services]);
    },
  },

  portfolio: {
    read: () => getPortfolioProjects({ all: true }),
    save: (body) => {
      let featuredTaken = false;
      const data = rows(body).map((row, order) => {
        const project = pick(row, ['title', 'description', 'stack', 'link', 'liveUrl', 'videoUrl', 'image']);
        required(project.title, 'Titre');
        webLink(project.link, 'Lien GitHub');
        webLink(project.liveUrl, 'Lien du site déployé');
        webLink(project.videoUrl, 'Lien de la vidéo de démo');
        // Only one project is put forward: the first one marked wins.
        const featured = row.featured === true && !featuredTaken;
        if (featured) featuredTaken = true;
        return { ...project, order, hidden: hidden(row), featured };
      });
      return prisma.$transaction([prisma.portfolioProject.deleteMany(), prisma.portfolioProject.createMany({ data })]);
    },
  },
};

async function findSection({ params }: Context) {
  const { section } = await params;
  return Object.hasOwn(sections, section) ? sections[section] : null;
}

const notFound = () => NextResponse.json({ error: 'Section inconnue.' }, { status: 404 });

export async function GET(_request: NextRequest, context: Context) {
  const section = await findSection(context);
  return section ? NextResponse.json(await section.read()) : notFound();
}

export async function PUT(request: NextRequest, context: Context) {
  const section = await findSection(context);
  if (!section) return notFound();

  try {
    await section.save(await request.json());
  } catch (error) {
    if (error instanceof InvalidInput || error instanceof SyntaxError) {
      const message = error instanceof InvalidInput ? error.message : 'Données invalides.';
      return NextResponse.json({ error: message }, { status: 400 });
    }
    throw error;
  }

  revalidatePath('/');
  return NextResponse.json(await section.read());
}
