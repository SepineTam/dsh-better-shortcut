import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { Config } from '../dist/index.js'

function setup({ platform = 'macos', runtime = 'desktop', preferences = {} } = {}) {
  const events = new Map()
  const window = {
    addEventListener(type, fn) {
      if (!events.has(type)) events.set(type, new Set())
      events.get(type).add(fn)
    },
    removeEventListener(type, fn) {
      events.get(type)?.delete(fn)
    },
  }
  const emit = (type, event = {}) => {
    for (const fn of events.get(type) ?? []) fn(event)
  }
  let apply
  window.__ModuleLoader__ = {
    load: ({ factory }) => {
      ;({ apply } = factory(createRequire(import.meta.url)))
    },
  }
  runInNewContext(readFileSync(new URL('../dist/client.bundle.js', import.meta.url), 'utf8'), { window })

  const configListeners = new Set()
  const fixedListeners = new Set()
  const fixed = new Map()
  const slots = new Map()
  let value = { shortcuts: { sessionSwitch: true, ...preferences }, inputBehavior: {} }
  let current = 's1'
  let activePanelId = null
  const form = {
    getSnapshot: () => ({ status: 'ready', value }),
    subscribe: (fn) => {
      configListeners.add(fn)
      return () => configListeners.delete(fn)
    },
  }
  const watch = (store, fn) => {
    store.add(fn)
    return () => store.delete(fn)
  }
  const subscribe = () => () => {}
  const rows = Object.fromEntries(
    Array.from({ length: 13 }, (_, i) => {
      const id = `s${i + 1}`
      return [
        id,
        {
          id,
          blank: i === 2,
          retainedBy: {
            get mainView() {
              return current === id ? 1 : 0
            },
          },
        },
      ]
    }),
  )
  const services = {
    configForms: { get: () => form },
    locale: { register: () => subscribe(), bind: () => (key) => key },
    slots: {
      inject: (_name, mount) => mount(),
      register: (slot) => {
        slots.set(slot.name, slot)
        return () => slots.delete(slot.name)
      },
    },
    shortcuts: {
      runtime,
      platform,
      catalog: { subscribe },
      config: { subscribe },
      register: subscribe,
      registerFixed: (command) => {
        fixed.set(command.id, command)
        return () => fixed.delete(command.id)
      },
      observeFixedInput: (fn) => watch(fixedListeners, fn),
    },
    sessions: { list: { getSnapshot: () => ({ byId: rows }), subscribe } },
    workspaces: { list: { getSnapshot: () => ({ archivedSessionIds: ['s2'] }), subscribe } },
    layout: { panelInfo: { getSnapshot: () => ({ activePanelId }) } },
    uiWorkspace: {
      openSession: (id) => {
        current = id
      },
    },
  }
  function mount(install) {
    const cleanups = []
    install({ ...services, plugin: mount, effect: (fn) => cleanups.push(fn()) })
    return {
      dispose: () => {
        for (const cleanup of cleanups.reverse()) cleanup?.()
      },
    }
  }
  const { dispose } = mount(apply)
  const registry = slots.get('sidebar.session.row.trailing')?.inject().registry
  for (let order = 13; order >= 1; order -= 1) {
    registry?.attach(`s${order}`, {
      order,
      closest: () => null,
      getClientRects: () => (order === 5 ? [] : [{}]),
      compareDocumentPosition: (other) => (order < other.order ? 4 : 2),
    })
  }
  return {
    dispose,
    emit,
    fixed,
    slots,
    current: () => current,
    setCurrent: (id) => {
      current = id
    },
    setPanel: (id) => {
      activePanelId = id
    },
    setPreferences: (shortcuts) => {
      value = { ...value, shortcuts: { ...value.shortcuts, ...shortcuts } }
      for (const notify of configListeners) notify()
    },
    press: (code, context = {}, gesture = {}) => {
      let consumed = false
      emit('keydown', {
        code,
        metaKey: gesture.meta ?? true,
        ctrlKey: gesture.control,
        shiftKey: gesture.shift,
        altKey: gesture.alt,
        isComposing: gesture.composing,
      })
      const input = {
        type: 'keydown',
        context: { region: 'page', modal: null, ...context },
        gesture: { code, meta: true, ...gesture },
        consume: () => {
          consumed = true
        },
      }
      for (const fn of fixedListeners) fn(input)
      return consumed
    },
  }
}

test('resolves live sidebar neighbors, skipping ineligible rows without wrapping or capping at nine', (t) => {
  const h = setup()
  t.after(h.dispose)
  assert.equal(h.press('ArrowUp'), false)
  assert.equal(h.press('ArrowDown'), true)
  assert.equal(h.current(), 's4')
  assert.equal(h.press('ArrowDown'), true)
  assert.equal(h.current(), 's6')
  assert.equal(h.press('ArrowUp'), true)
  assert.equal(h.current(), 's4')
  h.setCurrent('s12')
  assert.equal(h.press('ArrowDown'), true)
  assert.equal(h.current(), 's13')
  assert.equal(h.press('ArrowDown'), false)
  h.setCurrent('s5')
  assert.equal(h.press('ArrowUp'), false)
})

function focusedComposer(sessionId, variant = 'main') {
  return {
    region: 'editable',
    target: {
      closest: (selector) =>
        selector === '[data-composer-input]'
          ? {
              closest: (surface) =>
                surface === '[data-conversation-variant="main"]' && variant === 'main'
                  ? { getAttribute: (key) => (key === 'data-conversation-session' ? sessionId : null) }
                  : null,
            }
          : null,
    },
  }
}

test('continues through composer autofocus until the user resumes interacting with the input', (t) => {
  const h = setup()
  t.after(h.dispose)
  assert.equal(h.press('ArrowDown', focusedComposer('s1')), false)
  assert.equal(h.press('ArrowDown'), true)
  h.emit('keyup', { key: 'Meta' })
  h.emit('keydown', { key: 'Meta' })
  assert.equal(h.press('ArrowDown', focusedComposer('s4')), true)
  assert.equal(h.current(), 's6')
  assert.equal(h.press('ArrowUp', focusedComposer('s6')), true)
  assert.equal(h.current(), 's4')
  h.emit('pointerdown')
  assert.equal(h.press('ArrowUp', focusedComposer('s4')), false)
  assert.equal(h.press('ArrowDown'), true)
  h.emit('keydown', { code: 'KeyA' })
  assert.equal(h.press('ArrowUp', focusedComposer('s6')), false)
  assert.equal(h.current(), 's6')
  assert.equal(h.press('ArrowUp'), true)
  h.emit('blur')
  assert.equal(h.press('ArrowDown', focusedComposer('s4')), false)
})

test('continuation never takes over another composer or an unrelated editable field', (t) => {
  const h = setup()
  t.after(h.dispose)
  assert.equal(h.press('ArrowDown'), true)
  assert.equal(h.press('ArrowDown', focusedComposer('s4', 'side')), false)
  assert.equal(h.press('ArrowDown'), true)
  assert.equal(h.press('ArrowUp', focusedComposer('s4')), false)
  assert.equal(h.press('ArrowUp'), true)
  assert.equal(h.press('ArrowUp', { region: 'editable', target: { closest: () => null } }), false)
  assert.equal(h.current(), 's4')
})

test('leaves editable fields, terminal, dialogs, panels and other key chords alone', (t) => {
  const h = setup()
  t.after(h.dispose)
  for (const context of [{ region: 'editable' }, { region: 'terminal' }, { modal: 'other' }]) {
    assert.equal(h.press('ArrowDown', context), false)
  }
  for (const field of ['shift', 'alt', 'control', 'composing', 'repeat', 'defaultPrevented']) {
    assert.equal(h.press('ArrowDown', {}, { [field]: true }), false)
  }
  h.setPanel('plugins')
  assert.equal(h.press('ArrowDown'), false)
  assert.equal(h.current(), 's1')
})

test('defaults to enabled and keeps the two switching features independently configurable', (t) => {
  assert.equal(Config({}).shortcuts.adjacentSessionSwitch.get(), true)
  assert.equal(
    Config({ shortcuts: { adjacentSessionSwitch: false } }).shortcuts.adjacentSessionSwitch.get(),
    false,
  )
  const h = setup()
  t.after(h.dispose)
  assert.equal(h.fixed.size, 11)
  h.setPreferences({ adjacentSessionSwitch: false })
  assert.equal(h.fixed.size, 9)
  assert.equal(h.press('ArrowDown'), false)
  assert.equal(h.press('Digit2'), true)
  assert.equal(h.current(), 's4')
  h.setPreferences({ adjacentSessionSwitch: true, sessionSwitch: false })
  assert.equal(h.fixed.size, 2)
  assert.equal(h.press('Digit2'), false)
  assert.equal(h.press('ArrowUp'), true)
  assert.equal(h.current(), 's1')
  h.setPreferences({ adjacentSessionSwitch: false })
  assert.equal(h.fixed.size, 0)
  assert.equal(h.slots.has('sidebar.session.row.trailing'), false)
})

test('only exposes the adjacent-switch setting and commands on macOS Desktop', (t) => {
  for (const options of [{ platform: 'windows' }, { runtime: 'web' }]) {
    const h = setup(options)
    t.after(h.dispose)
    assert.equal(h.slots.get('plugins.bundle.config').inject().adjacentSwitchAvailable, false)
    assert.equal(h.fixed.has('better-shortcut.switch.next'), false)
  }
})
