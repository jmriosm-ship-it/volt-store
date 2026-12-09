// Publica la vista previa en GitHub Pages (rama gh-pages):  npm run pages
// Pages no ejecuta PHP: solo sube la página, con los datos del proyecto. Sin panel ni API.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { build } from 'vite'

const git = (args, env) => execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, ...env } }).trim()
const repo = git(['remote', 'get-url', 'origin']).replace(/\.git$/, '').split('/').pop()
const base = `/${repo}/`
const temp = mkdtempSync(join(tmpdir(), 'volt-pages-'))
const out = join(temp, 'web')

try {
  await build({ base, build: { outDir: out, emptyOutDir: true } })
  for (const extra of ['api', 'admin', 'uploads']) rmSync(join(out, extra), { recursive: true, force: true })
  for (const f of readdirSync(join(out, 'assets'))) if (/^admin.*\.(js|css)$/.test(f)) rmSync(join(out, 'assets', f))

  // Vite ajusta las rutas de HTML y CSS; las escritas dentro del JavaScript se ajustan aquí.
  for (const f of readdirSync(join(out, 'assets')).filter((n) => n.endsWith('.js'))) {
    const file = join(out, 'assets', f)
    writeFileSync(file, readFileSync(file, 'utf8').replace(/(["'`])\/(img|fonts)\//g, `$1${base}$2/`))
  }
  // Es una vista previa: que no salga en Google.
  const html = join(out, 'index.html')
  writeFileSync(html, readFileSync(html, 'utf8').replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex, nofollow" />'))
  writeFileSync(join(out, '.nojekyll'), '')

  // Commit en gh-pages sin cambiar de rama ni tocar tus archivos.
  const env = { GIT_INDEX_FILE: resolve(temp, 'index') }
  git(['--work-tree', out, 'add', '--all', '--force'], env)
  const tree = git(['write-tree'], env)
  let parent = []
  if (git(['ls-remote', '--heads', 'origin', 'gh-pages'])) {
    git(['fetch', 'origin', 'gh-pages'])
    parent = ['-p', git(['rev-parse', 'FETCH_HEAD'])]
  }
  const message = `deploy: vista previa de ${git(['rev-parse', '--short', 'HEAD'])}`
  const commit = git(['commit-tree', tree, ...parent, '-m', message])
  git(['push', 'origin', `${commit}:refs/heads/gh-pages`])
  console.log(`Publicado en gh-pages (${message})`)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
