import { cache } from 'react';
import { prisma } from '@/lib/prisma';

/** Shown in the hero and the footer. */
export const CURRENT_STATUS = "Étudiant en Master 1 BIHAR à l'ESATIC";

/**
 * The site shows only visible entries; the admin passes `all` to edit hidden ones too.
 * `undefined` in a Prisma filter means "no condition".
 * Each read is cached per request: several sections of the page use the same data.
 */
type Options = { all?: boolean };
const visible = (all: boolean) => (all ? undefined : false);

export const getProfile = cache(() => prisma.profile.findFirst());

export const getAboutInfo = cache(() => prisma.aboutInfo.findFirst());

const skillGroups = cache((all: boolean) =>
  prisma.skillGroup.findMany({
    where: { hidden: visible(all) },
    orderBy: { order: 'asc' },
    include: { items: { where: { hidden: visible(all) }, orderBy: { order: 'asc' } } },
  })
);
export const getSkillGroups = ({ all = false }: Options = {}) => skillGroups(all);

const qualifications = cache(async (all: boolean) => {
  const rows = await prisma.qualification.findMany({
    where: { hidden: visible(all) },
    orderBy: [{ type: 'asc' }, { order: 'asc' }],
  });
  return {
    education: rows.filter((q) => q.type === 'education'),
    work: rows.filter((q) => q.type === 'work'),
  };
});
export const getQualifications = ({ all = false }: Options = {}) => qualifications(all);

const services = cache((all: boolean) =>
  prisma.service.findMany({
    where: { hidden: visible(all) },
    orderBy: { order: 'asc' },
    include: { items: { where: { hidden: visible(all) }, orderBy: { order: 'asc' } } },
  })
);
export const getServices = ({ all = false }: Options = {}) => services(all);

const portfolioProjects = cache((all: boolean) =>
  prisma.portfolioProject.findMany({ where: { hidden: visible(all) }, orderBy: { order: 'asc' } })
);
export const getPortfolioProjects = ({ all = false }: Options = {}) => portfolioProjects(all);
