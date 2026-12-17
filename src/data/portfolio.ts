import type { ArchivedProject, FeaturedProject, PortfolioData } from '../types/portfolio';

/**
 * ============================================================================
 * FONTE ÚNICA DE DADOS DO PORTFÓLIO
 * ============================================================================
 * Edite apenas este arquivo para atualizar textos, links, experiências e projetos.
 *
 * COMO ADICIONAR UM PROJETO NO FUTURO:
 * 1. Copie um dos objetos de `SAMPLE_PROJECTS` abaixo para dentro de `featuredProjects`.
 * 2. Se quiser listar projetos extras no arquivo completo ("Ver arquivo completo"),
 *    adicione objetos em `archivedProjects`.
 * 3. Assim que `featuredProjects` tiver 1 ou mais itens, o portfólio troca
 *    automaticamente a vitrine "Em Curadoria" pela grade completa de projetos.
 *
 * COMO ADICIONAR SEU CURRÍCULO EM PDF:
 * 1. Salve o arquivo em `public/curriculo.pdf`.
 * 2. Altere `profile.resumeUrl` abaixo para `'curriculo.pdf'`.
 */

/** Altere para `true` apenas se quiser pré-visualizar os exemplos fictícios no site */
export const SHOW_SAMPLE_PROJECTS_PREVIEW = false;

export const SAMPLE_PROJECTS: FeaturedProject[] = [
  {
    id: 'sample-web-ops',
    title: 'Painel de Operações & Pedidos Web',
    ecosystem: 'web',
    year: '2026',
    summary:
      'Aplicação web full-stack para acompanhamento de pedidos em tempo real, fila de faturamento e conciliação de dados com API REST.',
    metric: '-42% tempo médio de triagem operacional',
    tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    repoUrl: 'https://github.com/eduardopelarin7',
    demoUrl: 'https://github.com/eduardopelarin7',
  },
  {
    id: 'sample-mobile-field',
    title: 'App de Coleta & Estoque Offline-First',
    ecosystem: 'mobile',
    year: '2025',
    summary:
      'Aplicativo mobile em React Native para conferência de estoque em campo com leitura de código de barras e sincronização em fila local.',
    metric: '100% de operação contínua mesmo sem sinal',
    tags: ['React Native', 'TypeScript', 'SQLite', 'REST API'],
    repoUrl: 'https://github.com/eduardopelarin7',
  },
  {
    id: 'sample-delphi-erp',
    title: 'Módulo Fiscal & Integração ERP Desktop',
    ecosystem: 'desktop',
    year: '2025',
    summary:
      'Evolução de sistema desktop corporativo em Delphi para emissão de documentos fiscais, filas assíncronas e ponte com serviços web.',
    metric: '99,4% de estabilidade em rotinas diárias de emissão',
    tags: ['Delphi', 'FireDAC', 'SQL Server', 'REST / JSON'],
    repoUrl: 'https://github.com/eduardopelarin7',
  },
];

export const SAMPLE_ARCHIVED_PROJECTS: ArchivedProject[] = [
  {
    id: 'arch-1',
    year: '2026',
    title: 'Painel de Operações & Pedidos Web',
    ecosystem: 'web',
    context: 'Aplicação Web Full-Stack',
    tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    linkUrl: 'https://github.com/eduardopelarin7',
    linkLabel: 'GitHub',
  },
  {
    id: 'arch-2',
    year: '2025',
    title: 'App de Coleta & Estoque Offline-First',
    ecosystem: 'mobile',
    context: 'Mobile Corporativo',
    tags: ['React Native', 'TypeScript', 'SQLite'],
    linkUrl: 'https://github.com/eduardopelarin7',
    linkLabel: 'GitHub',
  },
  {
    id: 'arch-3',
    year: '2025',
    title: 'Módulo Fiscal & Integração ERP Desktop',
    ecosystem: 'desktop',
    context: 'Sistema Desktop ERP',
    tags: ['Delphi', 'FireDAC', 'SQL Server'],
    linkUrl: 'https://github.com/eduardopelarin7',
    linkLabel: 'GitHub',
  },
  {
    id: 'arch-4',
    year: '2024',
    title: 'Conector de Sincronização Delphi ↔ API',
    ecosystem: 'desktop',
    context: 'Serviço de Integração',
    tags: ['Delphi', 'REST Client', 'JSON', 'Firebird'],
    linkUrl: 'https://github.com/eduardopelarin7',
    linkLabel: 'GitHub',
  },
];

const activeFeaturedProjects: FeaturedProject[] = SHOW_SAMPLE_PROJECTS_PREVIEW
  ? SAMPLE_PROJECTS
  : [];

const activeArchivedProjects: ArchivedProject[] = SHOW_SAMPLE_PROJECTS_PREVIEW
  ? SAMPLE_ARCHIVED_PROJECTS
  : [];

export const portfolioData: PortfolioData = {
  profile: {
    name: 'Luis Eduardo Pelarin',
    shortName: 'LEP.',
    role: 'Desenvolvedor Full-Stack',
    headline:
      'Trabalho com manutenção e novas funções em ERPs Delphi e banco de dados. Também desenvolvo sites e aplicativos em React e React Native, usando IA para ganhar velocidade.',
    specialties: [
      'Aplicações Web Full-Stack',
      'Mobile · React Native',
      'Sistemas Desktop · Delphi',
    ],
    availability: 'Disponível para oportunidades e projetos',
    location: 'Brasil · Remoto ou Híbrido',
    email: 'eduardopelarin7@gmail.com',
    whatsapp: 'https://wa.me/5517996425352',
    linkedin: 'https://www.linkedin.com/in/luis-eduardo-pelarin-7733031b2/',
    github: 'https://github.com/eduardopelarin7',
    resumeUrl: '',
  },
  ecosystems: [
    {
      id: 'web',
      code: '01',
      label: 'Web',
      title: 'Aplicações Web Full-Stack',
      summary:
        'Interfaces rápidas, acessíveis e responsivas integradas a APIs bem estruturadas, autenticação segura e banco de dados relacional.',
      deliverable: 'Dashboards operacionais, portais SaaS e integrações REST/JSON.',
      stamp: 'FRONTEND + API',
      tags: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'SQL'],
    },
    {
      id: 'mobile',
      code: '02',
      label: 'React Native',
      title: 'Aplicativos Mobile Multiplataforma',
      summary:
        'Experiências fluidas para Android e iOS com navegação nativa, persistência local, consumo resiliente de APIs e foco no uso em campo.',
      deliverable: 'Apps de operação, consulta em tempo real e fluxos offline-first.',
      stamp: 'ANDROID + IOS',
      tags: ['React Native', 'TypeScript', 'Expo / CLI', 'AsyncStorage / SQLite', 'REST'],
    },
    {
      id: 'desktop',
      code: '03',
      label: 'Delphi',
      title: 'Sistemas Desktop Corporativos',
      summary:
        'Desenvolvimento, manutenção evolutiva e modernização de ERPs, módulos fiscais e regras de negócio críticas em alta disponibilidade.',
      deliverable: 'Sistemas Windows de missão crítica conectados a APIs modernas e bancos SQL.',
      stamp: 'ERP + REGRAS CRÍTICAS',
      tags: ['Delphi', 'Object Pascal', 'FireDAC', 'SQL Server / Firebird', 'APIs REST'],
    },
  ],
  about: {
    paragraphs: [
      'Sou programador, formado em Análise e Desenvolvimento de Sistemas pelo Instituto Federal, com experiência prática na criação de funcionalidades e na manutenção de sistemas ERP e aplicativos mobile. Minha base principal está em Delphi, com os bancos de dados Firebird, Oracle e SQLite — e hoje também desenvolvo sites e aplicativos com React, React Native, Python, JavaScript e Django, apoiado por ferramentas de IA.',
      'A rotina com ERP me deu uma boa base de regra de negócio e banco relacional, bagagem que levo para os projetos web e mobile: uso IA para ganhar velocidade sem abrir mão de entender e controlar o que vai para produção. Na prática, o que me interessa é fazer o sistema funcionar bem para quem paga a conta: entender o problema antes de codar, evitar gambiarra desnecessária e deixar o projeto organizado para quem precisar mexer nele depois.',
    ],
  },
  experiences: [
    {
      id: 'exp-1',
      period: 'mai. de 2022 — o momento',
      role: 'Desenvolvedor de software',
      company: 'FBS Sistemas e Soluções',
      location: 'Catanduva, SP · Híbrido',
      highlights: [
        'Desenvolvimento e manutenção de sistemas ERP em Delphi com foco principal em banco de dados Firebird, além de atuação com Oracle e SQLite.',
        'Integração entre o ERP e aplicativo mobile utilizando DataSnap.',
        'Conversão e modernização do sistema para a web com React, Python e Django, com apoio de ferramentas de IA.',
      ],
      tags: ['Delphi', 'Firebird', 'Oracle', 'SQLite', 'DataSnap', 'React', 'Python', 'Django'],
    },
    {
      id: 'exp-2',
      period: 'nov. de 2021 — mai. de 2022',
      role: 'Estagiário',
      company: 'T2Tecnologia',
      location: 'Catanduva, SP · No local',
      highlights: [
        'Desenvolvimento e manutenção de sistemas em Delphi.',
        'Atendimento e suporte técnico direto ao cliente, auxiliando na resolução de dúvidas e problemas operacionais.',
      ],
      tags: ['Delphi', 'Suporte ao Cliente'],
    },
  ],
  featuredProjects: activeFeaturedProjects,
  archivedProjects: activeArchivedProjects,
  colophon: {
    note: 'Desenhado e implementado por Luis Eduardo Pelarin. Tipografia Bricolage Grotesque, Plus Jakarta Sans e JetBrains Mono.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Motion', 'Vite'],
  },
};
