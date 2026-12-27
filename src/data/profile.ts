/**
 * Professional facts shown on the site, confirmed by the owner on 27 December 2026. Leave out
 * anything unconfirmed.
 */
type Entry = {
  /** Leave out if there is no confirmed title; the organisation is then the heading. */
  title?: string
  organisation: string
  period?: string
  description?: string
}

type Profile = {
  name: string
  headline: string
  statement: string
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
  statement:
    'I build reliable, maintainable applications from the database up: data models, transactional workflows, APIs and the interfaces that depend on them.',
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
      organisation: 'InterProbe',
      period: 'February 2024 to January 2025, Ankara',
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
