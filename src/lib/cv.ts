import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { profile } from '../data/profile'

/** Path of the published CV, or null. Fails the build if the file is missing or is not a PDF. */
export function getCvPath(): string | null {
  const { cvPath } = profile
  if (!cvPath) return null
  const file = join(process.cwd(), 'public', cvPath)
  if (!existsSync(file)) throw new Error(`CV not found: public${cvPath}`)
  if (readFileSync(file).subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw new Error(`CV is not a PDF: public${cvPath}`)
  }
  return cvPath
}
