/**
 * Build the browser half as a single CJS bundle wrapped for DSH's in-page
 * module loader. React is provided by the host at runtime and never bundled.
 */
import { mkdir, readFile } from 'node:fs/promises'
import { build } from 'esbuild'

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))

await mkdir(new URL('../dist', import.meta.url), { recursive: true })

await build({
  entryPoints: ['src/client/index.tsx'],
  outfile: 'dist/client.bundle.js',
  bundle: true,
  platform: 'browser',
  format: 'cjs',
  target: 'es2022',
  jsx: 'automatic',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  minify: true,
  legalComments: 'none',
  logLevel: 'info',
  banner: {
    js: `window.__ModuleLoader__.load({id:${JSON.stringify(pkg.name)},factory:(require)=>{const module={exports:{}};const exports=module.exports;try{`,
  },
  footer: {
    js: `return module.exports;}catch(error){console.error("[${pkg.name}] client import failed",error);throw error;}}});`,
  },
})
