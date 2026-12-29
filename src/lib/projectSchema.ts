import { z } from 'astro/zod'

const text = z.string().trim().min(1)
const httpsUrl = z.url({ protocol: /^https$/ })
/** Year and month as text. Coercing to a Date would turn a blank value or a bare year into 1970. */
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, for example 2026-01')

const stage = z.strictObject({
  label: text,
  detail: text.optional(),
  /** Steps that happen side by side at this stage. */
  parallel: z
    .array(z.strictObject({ label: text, detail: text.optional() }))
    .min(2)
    .optional(),
})

/**
 * Case study front matter. Drafts are never built. Publishing needs a problem, category and
 * technologies, plus body text (checked in projects.ts). Role, status and dates are optional and
 * should be left out until confirmed, rather than guessed.
 */
export const projectSchema = z
  .strictObject({
    title: text,
    /** Used where space is tight. */
    shortTitle: text.optional(),
    summary: text,
    contentStatus: z.enum(['in-preparation', 'published']),
    category: text.optional(),
    problem: text.optional(),
    /** State of the project itself, as opposed to the write-up. */
    projectStatus: z.enum(['prototype', 'in-development', 'live', 'completed']).optional(),
    team: z.enum(['individual', 'team']).optional(),
    role: text.optional(),
    startDate: month.optional(),
    /** Omit for ongoing work. */
    endDate: month.optional(),
    technologies: z.array(text).default([]),
    /** What the project covers, as short labels beside its preview on the home page. */
    scope: z.array(text).min(2).optional(),
    /** Drawn as a flow diagram. Must describe the implemented system. */
    architecture: z.strictObject({ caption: text, stages: z.array(stage).min(2) }).optional(),
    /** What stands for the project on the home and projects pages. */
    preview: z.enum(['eventora', 'eventwise', 'trailtales', 'hosts']).optional(),
    /** The parts the owner did, for a team project. */
    contributions: z.array(text).min(1).optional(),
    featured: z.boolean().default(false),
    order: z.number().int().default(100),
    repositoryUrl: httpsUrl.optional(),
    /** Intended address. It is linked only once demoLive is true. */
    demoUrl: httpsUrl.optional(),
    /** Set to true only after checking that the deployed application works. */
    demoLive: z.boolean().default(false),
    /** What visitors of a live demo should know first, such as whether they can register. */
    demoNote: text.optional(),
  })
  .superRefine((project, ctx) => {
    const fail = (field: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [field], message })

    if (project.contentStatus === 'published') {
      if (!project.problem) fail('problem', 'Required to publish')
      if (!project.category) fail('category', 'Required to publish')
      if (project.technologies.length === 0) fail('technologies', 'Required to publish')
      if (project.featured && !project.preview) fail('preview', 'Required for a featured project')
    }
    if (project.demoLive && !project.demoUrl) fail('demoUrl', 'Required when demoLive is true')
    if (project.demoNote && !project.demoLive) fail('demoNote', 'Only a live demo has a note')
    if (project.projectStatus === 'live' && !project.demoLive) {
      fail('projectStatus', 'Only a project with demoLive can have the status live')
    }
    if (project.endDate && (!project.startDate || project.endDate < project.startDate)) {
      fail('endDate', 'Must have a startDate and not precede it')
    }
    if (project.projectStatus === 'completed' && project.startDate && !project.endDate) {
      fail('endDate', 'Completed projects with a startDate need an endDate')
    }
  })

export const archiveSchema = z.strictObject({
  id: text,
  title: text,
  summary: text,
  group: z.enum(['additional', 'earlier']),
  order: z.number().int(),
  repositoryUrl: httpsUrl.optional(),
  demoUrl: httpsUrl.optional(),
})
