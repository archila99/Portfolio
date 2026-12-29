import { describe, expect, it } from 'vitest'
import archive from '../../src/content/archive.json'
import { formatPeriod } from '../../src/lib/format'
import { archiveSchema, projectSchema } from '../../src/lib/projectSchema'

const draft = { title: 'Example', summary: 'Example.', contentStatus: 'in-preparation' }
const published = {
  ...draft,
  contentStatus: 'published',
  category: 'Example',
  problem: 'Example.',
  technologies: ['Example'],
}
const failedFields = (input: unknown) =>
  projectSchema.safeParse(input).error?.issues.map((issue) => issue.path[0]) ?? []

describe('projectSchema', () => {
  it('allows missing facts in a draft', () => {
    expect(failedFields(draft)).toEqual([])
  })

  it('requires the core content to publish', () => {
    expect(failedFields({ ...draft, contentStatus: 'published' })).toEqual([
      'problem',
      'category',
      'technologies',
    ])
  })

  it('needs a preview before a project can be featured', () => {
    expect(failedFields({ ...published, featured: true })).toEqual(['preview'])
    expect(failedFields({ ...published, featured: true, preview: 'trailtales' })).toEqual([])
    expect(failedFields({ ...published, preview: 'stock-photo' })).toEqual(['preview'])
    expect(failedFields({ ...published, contributions: [] })).toEqual(['contributions'])
  })

  it('publishes without role, dates, repository or demo', () => {
    expect(failedFields(published)).toEqual([])
  })

  it.each([null, 2024, false, '', '2024', '2024-13', '2024-06-01', 'soon'])(
    'rejects %j as a start date',
    (startDate) => {
      expect(failedFields({ ...published, startDate })).toEqual(['startDate'])
    },
  )

  it('checks that dates agree with each other and with the status', () => {
    const dated = { ...published, startDate: '2024-06' }
    expect(failedFields(dated)).toEqual([])
    expect(failedFields({ ...dated, endDate: '2024-05' })).toEqual(['endDate'])
    expect(failedFields({ ...published, endDate: '2024-05' })).toEqual(['endDate'])
    expect(failedFields({ ...dated, projectStatus: 'completed' })).toEqual(['endDate'])
    expect(failedFields({ ...dated, projectStatus: 'completed', endDate: '2024-07' })).toEqual([])
  })

  it('allows a project to be called live only with a checked address', () => {
    const demoUrl = 'https://example.com'
    expect(failedFields({ ...published, demoUrl })).toEqual([])
    expect(failedFields({ ...published, demoLive: true })).toEqual(['demoUrl'])
    expect(failedFields({ ...published, demoUrl, demoNote: 'Closed' })).toEqual(['demoNote'])
    expect(failedFields({ ...published, demoUrl, projectStatus: 'live' })).toEqual([
      'projectStatus',
    ])
    expect(failedFields({ ...published, demoUrl, demoLive: true, projectStatus: 'live' })).toEqual(
      [],
    )
  })

  it('rejects blank text, unsafe URLs and unknown fields', () => {
    expect(failedFields({ ...published, role: '  ' })).toEqual(['role'])
    expect(failedFields({ ...published, demoUrl: 'javascript:alert(1)' })).toEqual(['demoUrl'])
    expect(failedFields({ ...published, repositoryUrl: 'http://example.com' })).toEqual([
      'repositoryUrl',
    ])
    expect(projectSchema.safeParse({ ...published, demoURL: 'x' }).success).toBe(false)
  })
})

it('formats periods', () => {
  expect(formatPeriod('2024-06', '2025-01')).toBe('June 2024 to January 2025')
  expect(formatPeriod('2024-06')).toBe('June 2024 to present')
})

describe('archive', () => {
  it('is valid and does not bring back demos known to be broken', () => {
    for (const entry of archive) expect(archiveSchema.safeParse(entry).success).toBe(true)
    expect(JSON.stringify(archive)).not.toMatch(
      /event-posting-app|travel-cost-estimoator|nasa-data-viz/,
    )
  })
})
