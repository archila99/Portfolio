/**
 * Professional facts shown on the site, confirmed by the owner on 27 December 2026. Leave out
 * anything unconfirmed.
 */
type Entry = {
  title: string
  organisation: string
  period?: string
  description?: string
}

type Profile = {
  name: string
  headline: string
  /** The home page headline. */
  claim: string
  statement: string
  /** The short career line on the home page, most recent first. */
  path: { when: string; what: string; where: string }[]
  location: string
  rightToWork: string
  email: string | null
  /** File under public/, for example '/Alibek-Kerimov-CV.pdf'. Checked by the build. */
  cvPath: `/${string}.pdf` | null
  links: { label: string; href: string }[]
  experience: Entry[]
  education: Entry[]
}

export const profile: Profile = {
  name: 'Alibek Kerimov',
  headline: 'Backend-oriented full-stack software engineer',
  claim: 'Building reliable software, from database to deployment.',
  statement:
    'I build data models, transactional workflows, APIs and interfaces, and the infrastructure to host them. I am based in Cardiff, where I am studying for my MSc.',
  path: [
    { when: 'Now', what: 'MSc Software Engineering,', where: 'Cardiff University' },
    { when: '2024–2025', what: 'Developer,', where: 'InterProbe, geospatial analytics' },
    { when: '2022', what: 'BSc Architecture,', where: 'Bilkent University' },
  ],
  location: 'Cardiff, United Kingdom',
  rightToWork: 'Authorised to work in the UK without sponsorship',
  email: 'alibek010299@gmail.com',
  cvPath: '/Alibek-Kerimov-CV.pdf',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/alibek-kerimov' },
    { label: 'GitHub', href: 'https://github.com/archila99' },
  ],
  experience: [
    {
      title: 'Developer',
      organisation: 'InterProbe, Ankara, Turkey',
      period: 'February 2024 – January 2025',
      description:
        'Worked on a large-scale geospatial analytics platform: backend queries that search location data by area and date, and investigating data inconsistencies across its processing pipelines.',
    },
  ],
  education: [
    {
      title: 'MSc Software Engineering',
      organisation: 'Cardiff University, National Software Academy',
      period: 'Expected 2027',
    },
    {
      title: 'BSc Architecture',
      organisation: 'Bilkent University',
      period: 'Graduated 2022',
    },
  ],
}
