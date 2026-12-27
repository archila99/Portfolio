type Profile = {
  name: string
  /** Approved positioning statement. */
  headline: string
  /** Published on the site when set. Awaiting the address from the owner. */
  email: string | null
  /** File under public/, for example '/cv/name.pdf'. The build fails if the file is missing. */
  cvPath: `/${string}.pdf` | null
  links: { label: string; href: string }[]
}

export const profile: Profile = {
  name: 'Alibek Kerimov',
  headline: 'Backend-oriented full-stack software engineer',
  email: null,
  cvPath: null,
  links: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/alibek-kerimov/' },
    { label: 'GitHub', href: 'https://github.com/archila99' },
  ],
}
