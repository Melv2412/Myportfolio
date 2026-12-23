import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.profile.deleteMany();
  await prisma.aboutInfo.deleteMany();
  await prisma.skillItem.deleteMany();
  await prisma.skillGroup.deleteMany();
  await prisma.qualification.deleteMany();
  await prisma.serviceItem.deleteMany();
  await prisma.service.deleteMany();
  await prisma.portfolioProject.deleteMany();

  await prisma.profile.create({
    data: {
      title: 'Bonjour, je suis Melvin',
      subtitle: 'Développeur Junior Full Stack Web & Mobile',
      description:
        "Passionné par le développement logiciel, la cybersécurité et l'intelligence artificielle. Je conçois et développe des solutions web et mobile modernes, performantes et sécurisées.",
      phone: '+225 0788045849',
      email: 'emmanuelgmc123@gmail.com',
      location: "Abidjan, Côte d'Ivoire",
      linkedin: 'https://www.linkedin.com/in/melvin-mbo-539a85330',
      github: 'https://github.com/Melv2412',
      cvUrl: "/pdf/CV professionnel M'BO MELVIN.pdf",
    },
  });

  await prisma.aboutInfo.create({
    data: {
      description:
        "Développeur Junior Full Stack spécialisé dans la création d'applications web et mobile. Titulaire d'une Licence en Informatique et étudiant en Master 1 BIHAR à l'ESATIC, avec une expertise en développement backend, cybersécurité défensive et intelligence artificielle. Capacité d'apprentissage rapide et autonomie dans l'acquisition de nouvelles compétences techniques.",
      yearsExp: '3+',
      projectsCount: '15+',
      certifications: '6+',
      imageUrl: '/img/about.jpg',
    },
  });

  await prisma.skillGroup.create({
    data: {
      title: 'Développement Frontend',
      subtitle: 'Compétences acquises',
      icon: 'uil-brackets-curly',
      order: 0,
      items: {
        create: [
          { name: 'HTML5', percentage: 0, order: 0 },
          { name: 'Bootstrap', percentage: 0, order: 1 },
          { name: 'TailwindCSS', percentage: 0, order: 2 },
          { name: 'JavaScript', percentage: 0, order: 3 },
          { name: 'React.js', percentage: 0, order: 4 },
        ],
      },
    },
  });

  await prisma.skillGroup.create({
    data: {
      title: 'Développement Backend',
      subtitle: 'Expertise principale',
      icon: 'uil-server-network',
      order: 1,
      items: {
        create: [
          { name: 'Python', percentage: 0, order: 0 },
          { name: 'Django / DRF', percentage: 0, order: 1 },
          { name: 'FastAPI', percentage: 0, order: 2 },
          { name: 'API RESTful', percentage: 0, order: 3 },
        ],
      },
    },
  });

  await prisma.skillGroup.create({
    data: {
      title: 'IA & Cybersécurité',
      subtitle: 'Domaines de passion',
      icon: 'uil-swatchbook',
      order: 2,
      items: {
        create: [
          { name: 'Machine Learning', percentage: 0, order: 0 },
          { name: 'Deep Learning', percentage: 0, order: 1 },
          { name: 'Connaissance Cybersécurité', percentage: 0, order: 2 },
          { name: 'Réseaux Cisco', percentage: 0, order: 3 },
        ],
      },
    },
  });

  await prisma.skillGroup.create({
    data: {
      title: 'IA Générative',
      subtitle: 'Assistants que j\'utilise',
      icon: 'uil-robot',
      order: 3,
      items: {
        create: [
          { name: 'Claude', percentage: 0, order: 0 },
          { name: 'ChatGPT', percentage: 0, order: 1 },
        ],
      },
    },
  });

  await prisma.qualification.createMany({
    data: [
      { type: 'education', title: 'Master 1 BIHAR', subtitle: 'Big Data Intelligence for Human Augmented Reality, ESATIC - Abidjan', date: '2026 - Présent', order: 0 },
      { type: 'education', title: 'Licence Informatique (SIGL)', subtitle: "ESATIC - Abidjan, Côte d'Ivoire", date: '2023 - 2026', order: 1 },
      { type: 'education', title: 'CS50 - Introduction to Computer Science', subtitle: 'Harvard University (en ligne)', date: '2024', order: 2 },
      { type: 'education', title: 'Certifications IA & Réseaux', subtitle: 'IBM, Cisco', date: '2023 - 2024', order: 3 },
      { type: 'work', title: 'Chef de Projet - APP ESATIC', subtitle: 'ESATIC - Abidjan', date: '2024', order: 0 },
      { type: 'work', title: 'Hackathons - Développeur', subtitle: 'Divers événements', date: '2023 - 2024', order: 1 },
      { type: 'work', title: 'Projets Personnels', subtitle: 'Développement autonome', date: '2022 - Présent', order: 2 },
    ],
  });

  await prisma.service.create({
    data: {
      icon: 'uil-server-network',
      titleLine1: 'Développement',
      titleLine2: 'Backend',
      order: 0,
      items: {
        create: [
          { text: "Développement d'APIs RESTful robustes avec Django/FastAPI", order: 0 },
          { text: 'Architecture backend scalable et sécurisée', order: 1 },
          { text: 'Intégration de bases de données et IA', order: 2 },
          { text: 'Développement de chatbots intelligents', order: 3 },
        ],
      },
    },
  });

  await prisma.service.create({
    data: {
      icon: 'uil-brain',
      titleLine1: 'Intelligence',
      titleLine2: 'Artificielle',
      order: 1,
      items: {
        create: [
          { text: 'Développement de modèles Machine Learning', order: 0 },
          { text: "Intégration d'APIs IA dans des applications", order: 1 },
          { text: 'Chatbots intelligents et assistants conversationnels', order: 2 },
          { text: 'Prompt Engineering', order: 3 },
        ],
      },
    },
  });

  await prisma.service.create({
    data: {
      icon: 'uil-shield-check',
      titleLine1: 'Cybersécurité',
      titleLine2: '& Réseaux',
      order: 2,
      items: {
        create: [
          { text: 'Sensibilisation aux principes de cybersécurité défensive.', order: 0 },
          { text: 'Sécurité infrastructures LAN', order: 1 },
          { text: 'Configuration et gestion de réseaux Cisco', order: 2 },
          { text: "Apprentissage Cybersécurité appliquée à l'intelligence artificielle", order: 3 },
        ],
      },
    },
  });

  await prisma.portfolioProject.createMany({
    data: [
      {
        title: 'AgriTech E-commerce',
        description:
          'Plateforme e-commerce complète pour le secteur agricole développée avec Django. Gestion des produits, commandes et paiements en ligne.',
        stack: 'Django,Python,PostgreSQL',
        link: 'https://github.com/Melv2412/APP2.git',
        image: '',
        order: 0,
      },
      {
        title: 'EsaticLearn - Plateforme E-learning',
        description:
          "Plateforme d'apprentissage en ligne complète avec gestion de cours, quiz interactifs et suivi de progression des étudiants.",
        stack: 'Django,React,DRF',
        link: 'https://github.com/Melv2412/Esaticlearn.git',
        image: '',
        order: 1,
      },
      {
        title: 'Q-Learning Labyrinthe',
        description:
          "Projet d'apprentissage par renforcement utilisant l'algorithme Q-Learning où un agent trouve le chemin optimal pour atteindre la sortie d'un labyrinthe.",
        stack: 'Python,RL,Numpy',
        link: 'https://github.com/Melv2412/RL_Labyrinthe.git',
        image: '',
        order: 2,
      },
      {
        title: 'SuperMarket Manager',
        description:
          'Système de gestion complète de supermarché avec gestion des stocks, des ventes, des employés et génération de rapports financiers.',
        stack: 'Django,Bootstrap,SQLite',
        link: 'https://github.com/Melv2412/supermarche.git',
        image: '',
        order: 3,
      },
    ],
  });

  console.log('Seed terminé.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
