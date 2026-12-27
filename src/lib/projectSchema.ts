import { z } from 'astro/zod'

/**
 * Case study front matter. Entries start as 'in-preparation', where unconfirmed facts may be
 * omitted. Publishing requires them, so an incomplete case study fails the build.
 */
export const projectSchema = z
  .strictObject({
    title: z.string().min(1),
    summary: z.string().min(1),
    contentStatus: z.enum(['in-preparation', 'published']),
    /** State of the project itself, as opposed to the write-up. */
    projectStatus: z.enum(['in-development', 'live', 'completed', 'archived']).optional(),
    role: z.string().min(1).optional(),
    startDate: z.coerce.date().optional(),
    /** Omit for ongoing work. */
    endDate: z.coerce.date().optional(),
    technologies: z.array(z.string().min(1)).default([]),
    featured: z.boolean().default(false),
    order: z.number().int().default(100),
    repositoryUrl: z.url({ protocol: /^https$/ }).optional(),
    demoUrl: z.url({ protocol: /^https$/ }).optional(),
  })
  .superRefine((project, ctx) => {
    const fail = (field: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [field], message })

    if (project.contentStatus === 'published') {
      if (!project.role) fail('role', 'Required to publish')
      if (!project.projectStatus) fail('projectStatus', 'Required to publish')
      if (!project.startDate) fail('startDate', 'Required to publish')
      if (project.technologies.length === 0) fail('technologies', 'Required to publish')
    }
    if (project.endDate && (!project.startDate || project.endDate < project.startDate)) {
      fail('endDate', 'Must have a startDate and not precede it')
    }
  })

export const archiveSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  order: z.number().int(),
  repositoryUrl: z.url({ protocol: /^https$/ }).optional(),
  demoUrl: z.url({ protocol: /^https$/ }).optional(),
})
