import { readdir, rm } from 'fs/promises'
import { join } from 'path'

async function removeSourceMaps(directory) {
  const entries = await readdir(directory, { withFileTypes: true })

  await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name)

      if (entry.isDirectory()) {
        await removeSourceMaps(path)
      } else if (entry.isFile() && entry.name.endsWith('.map')) {
        await rm(path)
      }
    })
  )
}

await removeSourceMaps('build')
