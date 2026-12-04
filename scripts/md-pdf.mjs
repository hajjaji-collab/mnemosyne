// Renders a Markdown file to PDF with Playwright's Chromium (same look as the compliance PDF).
// Tiny Markdown subset: headings, paragraphs, lists, tables, inline code, bold, links.
// Usage: node scripts/md-pdf.mjs <input.md> <output.pdf>
import fs from 'node:fs'
import { chromium } from '@playwright/test'

const md = fs.readFileSync(process.argv[2], 'utf8')
const target = process.argv[3]
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1">$1</a>')

const out = []
const lines = md.split('\n')
for (let i = 0; i < lines.length; i++) {
  const line = lines[i]
  if (/^#{1,3} /.test(line)) {
    const level = line.match(/^#+/)[0].length
    out.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`)
  } else if (line.startsWith('|')) {
    const rows = []
    while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++])
    i--
    const cells = (r) => r.split('|').slice(1, -1).map((c) => c.trim())
    out.push(
      `<table><thead><tr>${cells(rows[0]).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows
        .slice(2)
        .map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`,
    )
  } else if (line.startsWith('- ')) {
    const items = []
    while (i < lines.length && lines[i].startsWith('- ')) items.push(lines[i++].slice(2))
    i--
    out.push(`<ul>${items.map((it) => `<li>${inline(it)}</li>`).join('')}</ul>`)
  } else if (/^\d+\. /.test(line)) {
    const items = []
    while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ''))
    i--
    out.push(`<ol>${items.map((it) => `<li>${inline(it)}</li>`).join('')}</ol>`)
  } else if (line.startsWith('> ')) {
    out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`)
  } else if (line.trim()) {
    out.push(`<p>${inline(line)}</p>`)
  }
}

const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><style>
body{font:10.5pt/1.45 system-ui,sans-serif;color:#10183a;margin:0}
h1{font-size:19pt;color:#142a6e;margin:0 0 6pt}h2{font-size:13pt;color:#142a6e;margin:12pt 0 4pt}
p,li{margin:0 0 5pt}ul,ol{padding-left:16pt;margin:0 0 6pt}h3{font-size:11pt;color:#142a6e;margin:8pt 0 3pt}
blockquote{margin:4pt 0 8pt;padding:5pt 9pt;border-left:3pt solid #ffd23f;background:#fffbea}
h1+p{color:#4a5376}
table{border-collapse:collapse;width:100%;margin:4pt 0 8pt;font-size:9.5pt}
th,td{border:1px solid #c9d1e8;padding:3pt 5pt;text-align:left;vertical-align:top}th{background:#eef1fb}
code{font-size:9pt;background:#f2f5fc;padding:0 2pt}a{color:#1b3a8f}
</style><body>${out.join('\n')}</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent(html)
await page.pdf({ path: target, format: 'A4', margin: { top: '16mm', bottom: '16mm', left: '16mm', right: '16mm' } })
await browser.close()
const pages = (fs.readFileSync(target, 'latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
console.log(`${target}: ${pages} page(s)`)
if (pages > 4) process.exit(1)
