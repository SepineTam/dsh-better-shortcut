import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import { useCallback, useState, useSyncExternalStore } from 'react'
import { defaults, type Preferences } from '../../config.js'
import type { BetterShortcutMessage } from '../locale.js'

interface Props {
  settings: ConfigForm<Preferences>
  desktop: boolean
  adjacentSwitchAvailable: boolean
  t: (key: BetterShortcutMessage) => string
}

type Section = keyof Preferences
type Field<S extends Section> = keyof Preferences[S] & string

function Toggle({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string
  checked: boolean
  disabled: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        width: '100%',
        padding: '10px 0',
        textAlign: 'start',
        font: 'inherit',
        color: 'inherit',
        border: 0,
        background: 'none',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.65 : 1,
      }}
    >
      {label}
      <span
        aria-hidden="true"
        style={{
          display: 'flex',
          flexShrink: 0,
          width: 36,
          padding: 2,
          boxSizing: 'border-box',
          borderRadius: 20,
          cornerShape: 'round',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          background: checked
            ? 'var(--dsw-alias-brand-primary, #416cdb)'
            : 'var(--dsw-alias-border-l3, #999)',
        }}
      >
        <span
          style={{ width: 16, height: 16, background: 'white', borderRadius: '50%', cornerShape: 'round' }}
        />
      </span>
    </button>
  )
}

/** The profile is authoritative. Only reflect a change once the host accepts it. */
export function SettingsPanel({ settings, desktop, adjacentSwitchAvailable, t }: Props) {
  const snapshot = useSyncExternalStore(
    useCallback((notify) => settings.subscribe(notify), [settings]),
    () => settings.getSnapshot(),
  )
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle')
  if (snapshot.status === 'loading') return <div role="status">{t('settings.loading')}</div>
  if (snapshot.status !== 'ready' || !snapshot.value)
    return <div role="alert">{t('settings.unavailable')}</div>

  const { value, revision, writable } = snapshot
  const disabled = !writable || status === 'saving'
  async function save<S extends Section>(section: S, field: Field<S>) {
    if (disabled) return
    setStatus('saving')
    try {
      const accepted = await settings.mutate(
        [{ op: 'set', path: [section, field], value: !(value[section][field] ?? defaults[section][field]) }],
        revision,
      )
      setStatus(accepted ? 'idle' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div aria-busy={status === 'saving'} style={{ display: 'grid', gap: 20 }}>
      <ShortcutsSection
        t={t}
        desktop={desktop}
        adjacentSwitchAvailable={adjacentSwitchAvailable}
        value={value.shortcuts}
        disabled={disabled}
        change={(field) => void save('shortcuts', field)}
      />
      <InputBehaviorSection
        t={t}
        checked={value.inputBehavior.typeToFocus}
        disabled={disabled}
        onChange={() => void save('inputBehavior', 'typeToFocus')}
      />
      {!writable && <div role="status">{t('settings.readOnly')}</div>}
      {status === 'error' && <div role="alert">{t('settings.failed')}</div>}
    </div>
  )
}

function ShortcutsSection({
  t,
  desktop,
  adjacentSwitchAvailable,
  value,
  disabled,
  change,
}: Pick<Props, 't' | 'desktop' | 'adjacentSwitchAvailable'> & {
  value: Preferences['shortcuts']
  disabled: boolean
  change: (field: Field<'shortcuts'>) => void
}) {
  const fields: Field<'shortcuts'>[] = ['sessionSwitch']
  if (adjacentSwitchAvailable) fields.push('adjacentSessionSwitch')
  fields.push('conversationFind')
  if (desktop) fields.push('conversationExport')
  return (
    <section>
      <h4 style={{ margin: '0 0 4px' }}>{t('settings.shortcuts')}</h4>
      {fields.map((field) => (
        <Toggle
          key={field}
          label={t(`settings.${field}`)}
          checked={value[field] ?? defaults.shortcuts[field]}
          disabled={disabled}
          onChange={() => change(field)}
        />
      ))}
    </section>
  )
}

function InputBehaviorSection({
  t,
  checked,
  disabled,
  onChange,
}: Pick<Props, 't'> & {
  checked: boolean
  disabled: boolean
  onChange: () => void
}) {
  return (
    <section>
      <h4 style={{ margin: '0 0 4px' }}>{t('settings.inputBehavior')}</h4>
      <Toggle label={t('settings.typeToFocus')} checked={checked} disabled={disabled} onChange={onChange} />
    </section>
  )
}
