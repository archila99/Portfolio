import { defineCollection } from 'astro:content'
import { file, glob } from 'astro/loaders'
import { archiveSchema, projectSchema } from './lib/projectSchema'

export const collections = {
  /** Engineering case studies, one Markdown file each. The file name is the URL slug. */
  projects: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: projectSchema,
  }),
  /** Secondary showcase of older projects, without detail pages. */
  archive: defineCollection({
    loader: file('src/content/archive.json'),
    schema: archiveSchema,
  }),
}
