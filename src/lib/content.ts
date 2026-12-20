import { prisma } from '@/lib/prisma';

/** Shown in the hero and the footer. */
export const CURRENT_STATUS = "Étudiant en Master 1 BIHAR à l'ESATIC";

export async function getProfile() {
  return prisma.profile.findFirst();
}

export async function getAboutInfo() {
  return prisma.aboutInfo.findFirst();
}

export async function getSkillGroups() {
  return prisma.skillGroup.findMany({
    orderBy: { order: 'asc' },
    include: { items: { orderBy: { order: 'asc' } } },
  });
}

export async function getQualifications() {
  const all = await prisma.qualification.findMany({ orderBy: [{ type: 'asc' }, { order: 'asc' }] });
  return {
    education: all.filter((q) => q.type === 'education'),
    work: all.filter((q) => q.type === 'work'),
  };
}

export async function getServices() {
  return prisma.service.findMany({
    orderBy: { order: 'asc' },
    include: { items: { orderBy: { order: 'asc' } } },
  });
}

export async function getPortfolioProjects() {
  return prisma.portfolioProject.findMany({ orderBy: { order: 'asc' } });
}
