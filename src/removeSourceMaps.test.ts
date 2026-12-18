import { execFile } from 'child_process'
import { access, mkdir, mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)
const scriptPath = join(process.cwd(), 'scripts/remove-source-maps.mjs')

describe('remove source maps', () => {
  let testDirectory: string

  beforeEach(async () => {
    testDirectory = await mkdtemp(join(tmpdir(), 'gazebo-source-maps-'))
  })

  afterEach(async () => {
    await rm(testDirectory, { recursive: true, force: true })
  })

  it('removes nested source maps and preserves other build artifacts', async () => {
    const buildDirectory = join(testDirectory, 'build')
    const assetsDirectory = join(buildDirectory, 'assets', 'nested')
    await mkdir(assetsDirectory, { recursive: true })

    const sourceMaps = [
      join(buildDirectory, 'app.js.map'),
      join(assetsDirectory, 'polyfills.js.map'),
      join(assetsDirectory, 'styles.css.map'),
    ]
    const preservedFiles = [
      join(buildDirectory, 'app.js'),
      join(assetsDirectory, 'styles.css'),
      join(assetsDirectory, 'data.map.json'),
    ]

    await Promise.all(
      [...sourceMaps, ...preservedFiles].map((path) =>
        writeFile(path, 'test artifact')
      )
    )

    await execFileAsync(process.execPath, [scriptPath], {
      cwd: testDirectory,
    })

    for (const path of sourceMaps) {
      await expect(access(path)).rejects.toMatchObject({ code: 'ENOENT' })
    }
    for (const path of preservedFiles) {
      await expect(access(path)).resolves.toBeUndefined()
    }
  })
})
