export const site = {
  name: 'Alibek Kerimov',
  locale: 'en_GB',
  socialImage: {
    path: '/social-preview.png',
    alt: 'Alibek Kerimov, backend-oriented full-stack software engineer. Building reliable software, from database to deployment.',
  },
} as const

export const primaryNav = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/contact', label: 'Contact' },
] as const

/** Set to true in the release that is deployed, so the infrastructure page shows it as in place. */
export const portfolioLive = false
