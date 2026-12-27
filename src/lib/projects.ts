import { getCollection } from 'astro:content'

/** Published case studies in display order. Drafts are left out of the site entirely. */
export async function getProjects() {
  const projects = await getCollection('projects', ({ data }) => data.contentStatus === 'published')
  for (const { id, body } of projects) {
    if (!body?.trim()) throw new Error(`Case study "${id}" is published without any body text`)
  }
  return projects.sort((a, b) => a.data.order - b.data.order)
}

export async function getArchive() {
  return (await getCollection('archive')).sort((a, b) => a.data.order - b.data.order)
}
