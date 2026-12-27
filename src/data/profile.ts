/**
 * Professional facts shown on the site. Everything here was confirmed by the owner on
 * 27 December 2026. Leave out anything unconfirmed.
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
  cvPath: null,
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/alibek-kerimov' },
    { label: 'GitHub', href: 'https://github.com/archila99' },
  ],
  experience: [
    {
      title: 'Software development',
      organisation: 'InterProbe',
      description: 'Worked on geospatial analytics and backend query functionality.',
    },
  ],
  education: [
    {
      title: 'MSc Software Engineering',
      organisation: 'Cardiff University, National Software Academy',
      period: '2026–2027',
    },
    {
      title: 'BSc Architecture',
      organisation: 'Bilkent University',
      period: 'Graduated 2022',
    },
  ],
}
