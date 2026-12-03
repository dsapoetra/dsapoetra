import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// The film draws frame files by number, so a count that disagrees with the files on disk means blank frames.
it('frame files on disk match FRAMES in components/film.tsx', () => {
  const root = join(__dirname, '..')
  const frames = Number(readFileSync(join(root, 'components', 'film.tsx'), 'utf8').match(/const FRAMES = (\d+)/)![1])
  for (const set of ['desktop', 'mobile']) {
    const files = readdirSync(join(root, 'public', 'frames', set)).filter((f) => f.endsWith('.webp')).sort()
    expect(files.length, set).toBe(frames)
    expect(files.at(-1)).toBe(`f_${String(frames).padStart(4, '0')}.webp`)
  }
})
