/**
 * The layers named in the home page headline, from the top of a building down to its foundation.
 * Each entry is limited to technologies used in a published case study or confirmed role.
 */
export const layers = [
  {
    name: 'Deployment',
    summary: 'A secured Linux server, with one entrance that routes to each application.',
    skills: ['Linux', 'Nginx', 'SSH', 'DNS', 'HTTPS', 'Docker'],
    evidence: ['self-hosted-infrastructure', 'eventora'],
  },
  {
    name: 'Interface',
    summary: 'Client-side applications and server-rendered pages, whichever fits the project.',
    skills: ['React', 'JavaScript', 'Thymeleaf', 'Leaflet'],
    evidence: ['eventora', 'trailtales'],
  },
  {
    name: 'Services',
    summary:
      'APIs that check who is asking, and retrieval that finds evidence before a model answers.',
    skills: [
      'TypeScript',
      'Node.js',
      'Express',
      'Python',
      'FastAPI',
      'Java',
      'Spring Boot',
      'BM25',
      'Embeddings',
      'OpenAI API',
    ],
    evidence: ['eventora', 'eventwise-ai', 'trailtales'],
  },
  {
    name: 'Database',
    summary:
      'Relational models with constraints and migrations, and transactions that keep related changes together.',
    skills: ['PostgreSQL', 'pgvector', 'MariaDB', 'Prisma ORM', 'JDBC'],
    evidence: ['eventora', 'eventwise-ai', 'trailtales'],
  },
] as const

/** Concerns that run through every layer, like the core of a building. */
export const core = [
  { name: 'Security', skills: ['Server-side sessions', 'Role-based access', 'Audit records'] },
  { name: 'Testing', skills: ['JUnit', 'pytest', 'Playwright', 'Integration tests'] },
  { name: 'Teamwork', skills: ['Agile development', 'User stories', 'Merge request review'] },
] as const
