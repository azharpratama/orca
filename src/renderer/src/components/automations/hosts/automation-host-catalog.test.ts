import { describe, expect, it } from 'vitest'
import { hostStableKey } from '../../../../../shared/automations/ownership/automation-owner-key'
import { buildAutomationHostCatalog } from './automation-host-catalog'
import type {
  AutomationCatalogSshMirrorInput,
  AutomationHostCatalogInput
} from './automation-host-catalog-types'

const EMPTY_SSH: AutomationCatalogSshMirrorInput = {
  targetsHydrated: true,
  targets: [],
  removedTargetLabels: new Map(),
  connectionStatusByTargetId: new Map()
}

function catalogWithTombstone(
  referencedStableKeys: string[]
): ReturnType<typeof buildAutomationHostCatalog> {
  const input: AutomationHostCatalogInput = {
    desktop: {
      label: 'This Mac',
      ssh: { ...EMPTY_SSH, removedTargetLabels: new Map([['t1', 'old-host']]) }
    },
    runtimes: [],
    runtimeCatalogSettled: true,
    referencedStableKeys
  }
  return buildAutomationHostCatalog(input)
}

describe('automation host catalog SSH tombstones', () => {
  it('hides a removed SSH target nothing references', () => {
    const catalog = catalogWithTombstone([])
    expect(catalog.entries.filter((entry) => entry.kind === 'ssh')).toEqual([])
  })

  it('keeps a removed SSH target a stored automation still references', () => {
    const catalog = catalogWithTombstone([
      hostStableKey({ authority: { kind: 'desktop' }, selector: { kind: 'ssh', targetId: 't1' } })
    ])
    const ssh = catalog.entries.filter((entry) => entry.kind === 'ssh')
    expect(ssh).toHaveLength(1)
    expect(ssh[0]).toMatchObject({ catalogState: 'removed', label: 'old-host' })
  })
})
