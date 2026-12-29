// Single source of truth for the site copy. Mirrors public/marcelo-benitez-cv.pdf.

export type YearMonth = { year: number; month: number };

export type Job = {
  id: string;
  company: string;
  product?: string;
  url?: string;
  role: string;
  place: string;
  period: string;
  start: YearMonth;
  /** Last month worked, inclusive. `null` means the job is ongoing. */
  end: YearMonth | null;
  summary: string;
  highlights: string[];
};

export const profile = {
  name: "Marcelo Benitez",
  role: "Desarrollador Full Stack",
  location: "Rosario, Argentina",
  siteUrl: "https://marcebenitezz.vercel.app",
  email: "marcebenitez0607@gmail.com",
  linkedin: "https://www.linkedin.com/in/benitez-marcelo/",
  github: "https://github.com/marcebenitez2",
  cvPath: "/marcelo-benitez-cv.pdf",
  intro:
    "Tengo 4 años de experiencia con APIs REST, SQL y frontend en TypeScript, AngularJS y React. Desarrollo y doy soporte a un ERP multi-tenant en producción, y en Lumarsoft, el estudio que cofundé, integro APIs de IA en productos para clientes.",
  goal: "Busco un equipo con foco en testing y calidad técnica donde seguir creciendo.",
};

/** Newest first, the order in which they are listed on the page. */
export const jobs: Job[] = [
  {
    id: "taktics",
    company: "Taktics",
    product: "Eureka Cloud ERP",
    role: "Desarrollador Full Stack",
    place: "España, remoto",
    period: "Enero 2025 – Presente",
    start: { year: 2025, month: 1 },
    end: null,
    summary:
      "Eureka Cloud es un ERP para empresas instaladoras y constructoras, con usuarios en varios países. Hago evolucionar su núcleo en AngularJS y LoopBack, le sumo módulos nuevos y me muevo entre frontend, API y lógica de negocio según lo que pida el sprint.",
    highlights: [
      "Más de 180 tareas cerradas entre funcionalidades, correcciones y soporte, en facturación, stock, presupuestos y obras.",
      "Módulo de almacenes múltiples: propuesta técnica, modelo de datos en MySQL, API en TypeScript, frontend y app mobile.",
      "Diagrama de Gantt para presupuestos y certificaciones de subcontratas, en frontend y API.",
      "Exportación de inventario a Excel con streams, para bajar el uso de memoria y corregir descargas que fallaban.",
      "Endpoints nuevos en Node.js y TypeScript sobre LoopBack, incluidos los que exponen clientes, proveedores y facturas a integraciones de terceros. Optimización de consultas y migraciones en MySQL.",
      "Vistas nuevas, refactoring y mejoras de rendimiento en pantallas de AngularJS con alto volumen de datos.",
      "App mobile en React Native y reportes en Excel y PDF: inventario, stock serializado y documentos contables.",
      "Revisión de código y pruebas en preproducción y producción antes de cerrar cada tarea.",
    ],
  },
  {
    id: "lumarsoft",
    company: "Lumarsoft",
    url: "https://lumarsoft.com",
    role: "Tech Lead y Desarrollador Full Stack",
    place: "Rosario, Argentina",
    period: "2024 – Presente",
    start: { year: 2024, month: 1 },
    end: null,
    summary:
      "Cofundé Lumarsoft, un equipo de 3 desarrolladores con 6 sistemas en producción. Llevo el liderazgo técnico: defino la arquitectura, elijo el stack, desarrollo junto al equipo y pongo los proyectos en producción.",
    highlights: [
      "Backends en NestJS y Prisma con MySQL y PostgreSQL; frontends en Next.js, React y Tailwind CSS.",
      "Sistemas SaaS multi-tenant con autenticación JWT, manejo de roles y separación de datos por organización.",
      "Integración con WhatsApp Cloud API, OpenAI, Claude (Anthropic) y servicios REST de terceros.",
      "Deploy en servidores Linux con nginx y PM2, además de Vercel y Cloudflare. Testing y CI/CD.",
    ],
  },
  {
    id: "axios-click",
    company: "Axios Click",
    role: "Desarrollador Frontend",
    place: "Ecuador, remoto",
    period: "2023",
    start: { year: 2023, month: 1 },
    end: { year: 2023, month: 12 },
    summary:
      "Soluciones de e-commerce para una empresa ecuatoriana. Trabajo principalmente de interfaz, con JavaScript y React.",
    highlights: [
      "Interfaces responsivas para plataformas de comercio electrónico.",
      "Optimización de rendimiento y experiencia de usuario en los flujos de compra.",
      "Equipo remoto e internacional, con coordinación de tiempos y revisiones de código con Git.",
    ],
  },
  {
    id: "catering-gourmet",
    company: "Catering Gourmet",
    role: "Desarrollador de Sistemas",
    place: "Rosario, Argentina",
    period: "2022",
    start: { year: 2022, month: 1 },
    end: { year: 2022, month: 12 },
    summary:
      "Mi primera experiencia profesional: mantenimiento y mejora de sistemas internos, con mucho trabajo sobre bases de datos SQL.",
    highlights: [
      "Mantenimiento y optimización de sistemas internos de gestión.",
      "Optimización de consultas SQL para mejorar los tiempos de respuesta en operaciones frecuentes.",
      "Análisis de datos operativos para dar soporte a decisiones del negocio.",
    ],
  },
];

export const skills: { group: string; items: string }[] = [
  { group: "Lenguajes", items: "TypeScript, JavaScript, SQL" },
  {
    group: "Backend",
    items: "Node.js, NestJS, Express, LoopBack 3, Prisma ORM, APIs REST/JSON",
  },
  {
    group: "Bases de datos",
    items: "MySQL, PostgreSQL, SQL Server, MongoDB",
  },
  {
    group: "Frontend",
    items: "AngularJS, React, Next.js, Tailwind CSS, shadcn/ui",
  },
  { group: "Mobile", items: "React Native" },
  {
    group: "IA",
    items: "OpenAI API, Anthropic Claude API, Claude Code para desarrollo",
  },
  {
    group: "Calidad y entrega",
    items: "Testing, CI/CD, revisión de código, Git, GitHub, ESLint",
  },
  {
    group: "Cloud e infra",
    items: "Linux, nginx, PM2, Vercel, Cloudflare, Docker (básico)",
  },
  {
    group: "Otras herramientas",
    items: "WhatsApp Cloud API, Turborepo, ExcelJS, Puppeteer",
  },
  { group: "Metodología", items: "Scrum, Jira" },
  {
    group: "Idiomas",
    items:
      "Español nativo. Inglés B1: lectura técnica fluida, comunicación básica",
  },
  {
    group: "Educación",
    items:
      "Técnico en Desarrollo de Software, Instituto Belgrano, Rosario",
  },
];
