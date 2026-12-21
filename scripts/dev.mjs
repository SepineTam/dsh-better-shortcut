/**
 * Watch TypeScript sources and rebuild the Host entry and browser bundle.
 * This only rebuilds local artifacts; installing or reloading the plugin in
 * DSH is a separate step.
 */
import { spawn } from 'node:child_process'
import { watch } from 'node:fs'

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
let child
let timer
let queued = false

function build() {
  if (child) {
    queued = true
    return
  }
  child = spawn(npm, ['run', 'build'], { stdio: 'inherit' })
  child.on('exit', () => {
    child = undefined
    if (queued) {
      queued = false
      build()
    }
  })
}

const watcher = watch(new URL('../src', import.meta.url), { recursive: true }, () => {
  clearTimeout(timer)
  timer = setTimeout(build, 120)
})

function stop() {
  watcher.close()
  clearTimeout(timer)
  child?.kill()
}

process.once('SIGINT', stop)
process.once('SIGTERM', stop)

console.log('[dsh-better-shortcut] watching src/ ...')
build()
