/** Each entry is limited to technologies used in a published case study or confirmed role. */
export const expertise = [
  {
    area: 'Backend and APIs',
    skills: ['Node.js', 'Express', 'TypeScript', 'Python', 'FastAPI', 'Java', 'Spring Boot'],
    evidence: ['eventora', 'eventwise-ai', 'trailtales'],
  },
  {
    area: 'Databases and transactions',
    skills: ['PostgreSQL', 'pgvector', 'MariaDB', 'Prisma ORM', 'JDBC', 'Row-level locking'],
    evidence: ['eventora', 'eventwise-ai', 'trailtales'],
  },
  {
    area: 'Application security',
    skills: ['Cookie-based authentication', 'Role-based access control', 'Audit logging'],
    evidence: ['eventora'],
  },
  {
    area: 'AI and retrieval',
    skills: [
      'Retrieval-augmented generation',
      'BM25',
      'Sentence Transformers',
      'Hybrid search',
      'OpenAI API',
    ],
    evidence: ['eventwise-ai'],
  },
  {
    area: 'Frontend and full-stack',
    skills: ['React', 'JavaScript', 'Thymeleaf'],
    evidence: ['eventora', 'trailtales'],
  },
  {
    area: 'Delivery',
    skills: ['Docker', 'pytest', 'Playwright', 'Agile development', 'Merge request review'],
    evidence: ['eventora', 'eventwise-ai', 'trailtales'],
  },
  {
    area: 'Infrastructure',
    skills: ['Linux administration', 'Nginx', 'SSH hardening', 'DNS', 'HTTPS certificates'],
    evidence: ['self-hosted-infrastructure'],
  },
] as const
