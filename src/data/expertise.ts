/** Each entry is limited to technologies used in a published case study or confirmed role. */
export const expertise = [
  {
    area: 'Backend and APIs',
    skills: ['Node.js', 'Express', 'TypeScript', 'Python', 'FastAPI', 'Java', 'Spring Boot'],
    evidence: ['eventora', 'eventwise-ai', 'trailtales'],
  },
  {
    area: 'Databases and transactions',
    skills: ['PostgreSQL', 'MariaDB', 'Prisma ORM', 'JDBC', 'Row-level locking'],
    evidence: ['eventora', 'trailtales'],
  },
  {
    area: 'Application security',
    skills: ['JWT access and refresh tokens', 'Role-based access control', 'Audit logging'],
    evidence: ['eventora'],
  },
  {
    area: 'AI and retrieval',
    skills: ['Retrieval-augmented generation', 'BM25', 'Embeddings', 'Hybrid search'],
    evidence: ['eventwise-ai'],
  },
  {
    area: 'Frontend and full-stack',
    skills: ['React', 'JavaScript', 'Thymeleaf'],
    evidence: ['eventora', 'trailtales'],
  },
  {
    area: 'Delivery',
    skills: ['Docker', 'Automated testing', 'Agile development', 'Merge request review'],
    evidence: ['eventora', 'trailtales'],
  },
] as const
