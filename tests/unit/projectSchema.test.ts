import { describe, expect, it } from 'vitest'
import { projectSchema } from '../../src/lib/projectSchema'

const draft = { title: 'Example', summary: 'Example.', contentStatus: 'in-preparation' }
const published = {
  ...draft,
  contentStatus: 'published',
  projectStatus: 'completed',
  role: 'Example role',
  startDate: '2020-01-01',
  technologies: ['Example'],
}
const failedFields = (input: unknown) =>
  projectSchema.safeParse(input).error?.issues.map((issue) => issue.path[0]) ?? []

describe('projectSchema', () => {
  it('allows unconfirmed facts to be missing while in preparation', () => {
    expect(failedFields(draft)).toEqual([])
  })

  it('requires confirmed facts to publish', () => {
    expect(failedFields({ ...draft, contentStatus: 'published' })).toEqual([
      'role',
      'projectStatus',
      'startDate',
      'technologies',
    ])
  })

  it('publishes without a repository or demo', () => {
    expect(failedFields(published)).toEqual([])
  })

  it('rejects unsafe URLs, reversed dates and unknown fields', () => {
    expect(failedFields({ ...published, demoUrl: 'javascript:alert(1)' })).toEqual(['demoUrl'])
    expect(failedFields({ ...published, endDate: '2019-01-01' })).toEqual(['endDate'])
    expect(projectSchema.safeParse({ ...published, demoURL: 'x' }).success).toBe(false)
  })
})
