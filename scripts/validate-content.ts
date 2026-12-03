// Validates every file in content/ before `next build`. Fails with the file name on any error.
import { loadCatalogue } from '../lib/museum/catalogue'

try {
  const { rooms, exhibits, tours } = loadCatalogue()
  console.log(`Content OK: ${rooms.length} rooms, ${exhibits.length} exhibits, ${tours.length} tours`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
