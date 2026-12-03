import { describe, expect, it } from 'vitest'
import { toBlocks } from '@/lib/museum/markdown'

describe('toBlocks', () => {
  it('splits headings and paragraphs, joining soft line breaks', () => {
    expect(toBlocks('Un\ndeux.\n\n## Titre\n\nTrois.')).toEqual([
      { type: 'paragraph', text: 'Un deux.' },
      { type: 'heading', text: 'Titre' },
      { type: 'paragraph', text: 'Trois.' },
    ])
  })

  it('keeps HTML as plain text', () => {
    expect(toBlocks('<script>x</script>')).toEqual([{ type: 'paragraph', text: '<script>x</script>' }])
  })
})
