// Converts the original SVG illustrations in art/exhibits/ to WebP in public/exhibits/.
// Uses the sharp copy that Next.js already depends on, so no extra dependency.
// Usage: node scripts/build-images.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const requireFromNext = createRequire(createRequire(import.meta.url).resolve('next/package.json'))
const sharp = requireFromNext('sharp')

const src = path.resolve('art/exhibits')
const out = path.resolve('public/exhibits')
fs.mkdirSync(out, { recursive: true })

for (const file of fs.readdirSync(src).filter((f) => f.endsWith('.svg'))) {
  const target = path.join(out, file.replace(/\.svg$/, '.webp'))
  await sharp(path.join(src, file), { density: 144 }).resize(1200, 750).webp({ quality: 80 }).toFile(target)
  const kb = Math.round(fs.statSync(target).size / 1024)
  if (kb > 150) throw new Error(`${target} is ${kb} KB (limit 150 KB)`)
  console.log(`${path.relative(process.cwd(), target)}  ${kb} KB`)
}
