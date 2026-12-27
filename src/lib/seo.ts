import { site } from '../data/site'

/** Normalises build paths such as /about.html, /index.html or /about/ to the public URL path. */
export function canonicalPath(pathname: string): string {
  const path = pathname
    .replace(/\.html$/, '')
    .replace(/\/index$/, '/')
    .replace(/\/+$/, '')
  return path === '' ? '/' : path
}

export function pageTitle(title?: string): string {
  return title ? `${title} | ${site.name}` : site.name
}
