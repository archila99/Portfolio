import { describe, expect, it } from 'vitest'
import { canonicalPath, pageTitle } from '../../src/lib/seo'

describe('canonicalPath', () => {
  it.each([
    ['/', '/'],
    ['/index.html', '/'],
    ['/about.html', '/about'],
    ['/about/', '/about'],
    ['/projects/index.html', '/projects'],
    ['/projects/eventora.html', '/projects/eventora'],
  ])('maps %s to %s', (input, expected) => {
    expect(canonicalPath(input)).toBe(expected)
  })
})

it('appends the site name to page titles', () => {
  expect(pageTitle('About')).toBe('About | Alibek Kerimov')
  expect(pageTitle()).toBe('Alibek Kerimov')
})
