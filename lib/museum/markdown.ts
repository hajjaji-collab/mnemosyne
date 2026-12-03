// Minimal Markdown → blocks for exhibit bodies: "## headings" and paragraphs.
// Output is plain data rendered as text by React, so it can never inject HTML.

export type Block = { type: 'heading'; text: string } | { type: 'paragraph'; text: string }

export function toBlocks(markdown: string): Block[] {
  return markdown
    .split(/\r?\n\s*\r?\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk): Block => {
      const heading = /^#{1,6}\s+(.*)$/.exec(chunk)
      if (heading && !chunk.includes('\n')) return { type: 'heading', text: heading[1].trim() }
      return { type: 'paragraph', text: chunk.replace(/\s*\r?\n\s*/g, ' ') }
    })
}
