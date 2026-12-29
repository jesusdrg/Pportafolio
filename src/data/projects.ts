export interface Project {
  id: string
  title: string
  /** Only when it is not the same in both languages. */
  titleEn?: string
  shortDesc: { en: string; es: string }
  longDesc: { en: string; es: string }
  stack: string[]
  /** Main capture; it is the one the bubble shows at rest. */
  image: string
  /** Every capture, 1600x900, the main one first. */
  shots: string[]
  /** Not released yet. */
  wip?: boolean
  github?: string
  live?: string
  /** A page of its own in this site, without the language. */
  page?: string
  /** Months, from the history of its repository: the version it became known by, or the last work on it while it is not finished. */
  published?: string
  updated?: string
  featured: boolean
  order: number
}

const shots = (id: string, count: number) => Array.from({ length: count }, (_, i) => `/images/projects/${id}/${i + 1}.webp`)

/** The order is the one of the bubbles, and has to match tools/build_gallery.py. */
export const projects: Project[] = [
  {
    id: 'edu-activa',
    title: 'Edu-Activa',
    shortDesc: {
      en: 'Business cases for the classroom, reviewed with AI.',
      es: 'Casos de negocio para el aula, revisados con IA.',
    },
    longDesc: {
      en: 'Edu-Activa is a platform for business schools, created with a professor from Tec de Monterrey, where students read a case based on real situations in Latin America, defend a decision in writing and receive immediate feedback on their reasoning, following the rubric of their teacher, who in turn spends less time marking and can follow the progress of each group. It also offers business simulators and a public catalogue of 50 cases, on subjects that range from finance to family businesses, and I was in charge of most of its development.',
      es: 'Edu-Activa es una plataforma para escuelas de negocios, creada junto a un profesor del Tec de Monterrey, en la que el alumno lee un caso basado en situaciones reales de Latinoamérica, defiende por escrito una decisión y recibe retroalimentación inmediata sobre su razonamiento, según la rúbrica de su profesor, que a su vez dedica menos tiempo a calificar y puede seguir el avance de cada grupo. También ofrece simuladores de negocios y un catálogo público de 50 casos, con temas que van de las finanzas a las empresas familiares, y yo me encargué de la mayor parte de su desarrollo.',
    },
    stack: ['Python', 'LangGraph', 'React', 'PostgreSQL', 'Docker'],
    image: '/images/projects/edu-activa/1.webp',
    shots: shots('edu-activa', 3),
    live: 'https://edu-activa.com',
    featured: true,
    order: 1,
  },
  {
    id: 'paia',
    title: 'PAIA',
    shortDesc: {
      en: 'An assistant that remembers your people, your notes and your calendar.',
      es: 'Un asistente que recuerda a tu gente, tus notas y tu agenda.',
    },
    longDesc: {
      en: 'PAIA is a personal assistant that remembers your people, your notes and your calendar, and that you can talk to on the web, WhatsApp or Telegram. It began as a platform to connect agents with each other, in collaboration with Clemson University, and I took part in most of its development.',
      es: 'PAIA es un asistente personal que recuerda a tu gente, tus notas y tu agenda, y con el que puedes hablar desde la web, WhatsApp o Telegram. Empezó como una plataforma para conectar agentes entre sí, en colaboración con la Universidad de Clemson, y participé en la mayor parte de su desarrollo.',
    },
    stack: ['TypeScript', 'Python', 'LangGraph', 'ReactFlow'],
    image: '/images/projects/paia/1.webp',
    shots: shots('paia', 3),
    live: 'https://paiamx.com',
    featured: true,
    order: 2,
  },
  {
    id: 'angel-game',
    title: 'El Ángel',
    titleEn: 'The Angel',
    shortDesc: {
      en: 'A boss fight in Unity, born from a drawing.',
      es: 'Un combate contra un jefe en Unity, nacido de un dibujo.',
    },
    longDesc: {
      en: 'The angel of this page is the boss of a video game I am developing in Unity, where you face it with three attacks to dodge: a beam that follows you, a dive that raises a shock wave and a volley from the eyes that open across its wings. One of my goals is for it to run well on modest computers, which is why I went over the arena until it rose from 28 to 77 frames per second on integrated graphics.',
      es: 'El ángel de esta página es el jefe de un videojuego que estoy desarrollando en Unity, en el que hay que esquivar sus tres ataques: un rayo que te sigue, una caída que levanta una onda y una ráfaga que sale de los ojos que se abren en sus alas. Una de mis metas es que funcione bien en computadoras modestas, y por eso trabajé en la arena hasta que pasó de 28 a 77 cuadros por segundo con una gráfica integrada.',
    },
    stack: ['Unity', 'C#', 'Blender', 'Krita'],
    image: '/images/projects/angel-game/1.webp',
    shots: shots('angel-game', 4),
    wip: true,
    page: '/angel/',
    updated: '2026-12',
    featured: true,
    order: 3,
  },
  {
    id: 'thincrs',
    title: 'Smartape.ai',
    shortDesc: {
      en: 'A site told as a comic that moves with the scroll.',
      es: 'Un sitio contado como un cómic que avanza con el scroll.',
    },
    longDesc: {
      en: 'Smartape.ai is a site told as a hand-drawn comic, whose panels move forward as you scroll. I built it with a teammate for Thincr\'s, a technology company, and it is in production today.',
      es: 'Smartape.ai es un sitio contado como un cómic dibujado a mano, cuyas viñetas avanzan a medida que te desplazas por la página. Lo construí con un compañero para Thincr\'s, una empresa de tecnología, y hoy está en producción.',
    },
    stack: ['Web', 'UI/UX'],
    image: '/images/projects/thincrs/1.webp',
    shots: shots('thincrs', 2),
    live: 'https://smartape.ai',
    featured: false,
    order: 4,
  },
  {
    id: 'sql-agent',
    title: 'SQL Agent',
    shortDesc: {
      en: 'Ask a database in plain language and get the chart.',
      es: 'Pregúntale a una base de datos y recibe la gráfica.',
    },
    longDesc: {
      en: 'SQL Agent lets you ask a database questions in plain language, and it answers with the query, the data and the chart that explains it best, on a dashboard that changes as the conversation goes on.',
      es: 'SQL Agent permite hacerle preguntas a una base de datos en lenguaje natural, y responde con la consulta, los datos y la gráfica que mejor los explica, dentro de un tablero que cambia conforme avanza la conversación.',
    },
    stack: ['JavaScript', 'Bun', 'LangGraph', 'MySQL'],
    image: '/images/projects/sql-agent/1.webp',
    shots: shots('sql-agent', 3),
    page: '/sql-agent/',
    published: '2025-03',
    github: 'https://github.com/jesusdrg/BaseDatosChat',
    featured: false,
    order: 5,
  },
  {
    id: 'serenity',
    title: 'Serenity',
    shortDesc: {
      en: 'A first step towards professional help.',
      es: 'Un primer paso hacia la ayuda profesional.',
    },
    longDesc: {
      en: 'Serenity is a first step for people going through anxiety or depression, since it listens to them, guides them and points them to professionals and institutions nearby. It is the thesis project of a colleague, whom I helped with the development.',
      es: 'Serenity es un primer paso para quienes atraviesan ansiedad o depresión, porque los escucha, los orienta y les muestra profesionales e instituciones cercanas. Es el proyecto de tesis de una compañera, a quien ayudé con el desarrollo.',
    },
    stack: ['Next.js', 'LangGraph', 'MySQL'],
    image: '/images/projects/serenity/1.webp',
    shots: shots('serenity', 4),
    page: '/serenity/',
    published: '2025-05',
    github: 'https://github.com/jesusdrg/__SERENITY__',
    featured: false,
    order: 6,
  },
  {
    id: 'vrm-avatar',
    title: 'Meyha',
    shortDesc: {
      en: 'A study companion you can talk to in the browser.',
      es: 'Una compañera de estudio con la que hablas en el navegador.',
    },
    longDesc: {
      en: 'Meyha is a 3D character you can talk or write to from the browser. She answers out loud, moving her lips in time with what she says, researches while the conversation goes on and leaves what she finds on a blackboard, with its sources.',
      es: 'Meyha es un personaje 3D al que puedes hablarle o escribirle desde el navegador. Responde en voz alta, moviendo los labios al ritmo de lo que dice, investiga mientras la conversación sigue y deja lo que encuentra en un pizarrón, con sus fuentes.',
    },
    stack: ['TypeScript', 'Three.js', 'Python', 'Gemini Live', 'LangGraph'],
    image: '/images/projects/vrm-avatar/1.webp',
    shots: shots('vrm-avatar', 3),
    github: 'https://github.com/jesusdrg/meyha',
    page: '/meyha/',
    published: '2026-07',
    featured: false,
    order: 7,
  },
]

export const featuredProjects = projects.filter((p) => p.featured)
export const galleryProjects = projects.filter((p) => !p.featured)
