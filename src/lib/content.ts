import { prisma } from '@/lib/prisma';

/** Shown in the hero and the footer. */
export const CURRENT_STATUS = "Étudiant en Master 1 BIHAR à l'ESATIC";

/**
 * The site shows only visible entries; the admin passes `all` to edit hidden ones too.
 * `undefined` in a Prisma filter means "no condition".
 */
type Options = { all?: boolean };
const visible = ({ all }: Options) => (all ? undefined : false);

export async function getProfile() {
  return prisma.profile.findFirst();
}

export async function getAboutInfo() {
  return prisma.aboutInfo.findFirst();
}

export async function getSkillGroups(options: Options = {}) {
  return prisma.skillGroup.findMany({
    where: { hidden: visible(options) },
    orderBy: { order: 'asc' },
    include: { items: { where: { hidden: visible(options) }, orderBy: { order: 'asc' } } },
  });
}

export async function getQualifications(options: Options = {}) {
  const all = await prisma.qualification.findMany({
    where: { hidden: visible(options) },
    orderBy: [{ type: 'asc' }, { order: 'asc' }],
  });
  return {
    education: all.filter((q) => q.type === 'education'),
    work: all.filter((q) => q.type === 'work'),
  };
}

export async function getServices(options: Options = {}) {
  return prisma.service.findMany({
    where: { hidden: visible(options) },
    orderBy: { order: 'asc' },
    include: { items: { where: { hidden: visible(options) }, orderBy: { order: 'asc' } } },
  });
}

export async function getPortfolioProjects(options: Options = {}) {
  return prisma.portfolioProject.findMany({ where: { hidden: visible(options) }, orderBy: { order: 'asc' } });
}
