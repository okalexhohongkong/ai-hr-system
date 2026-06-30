import { describe, expect, it } from 'vitest'
import {
  defaultWorkflowSidebarOrder,
  orderedSidebarSections,
  protectedBottomSidebarSections,
  topShortcutSections,
  type AppSection,
} from './navigationStructure'

describe('navigation structure', () => {
  it('keeps dashboard in top shortcuts and restores admin as bottom system settings', () => {
    expect(topShortcutSections).toEqual(['dashboard', 'admin'])
    expect(defaultWorkflowSidebarOrder).not.toContain('dashboard')
    expect(defaultWorkflowSidebarOrder).toContain('admin')
  })

  it('orders the left menu by the recruiting workflow', () => {
    expect(defaultWorkflowSidebarOrder.slice(0, 8)).toEqual([
      'organization',
      'business',
      'performanceGoals',
      'contracts',
      'publishing',
      'accounts',
      'mailServer',
      'candidates',
    ])
    expect(defaultWorkflowSidebarOrder).not.toContain('labor')
    expect(defaultWorkflowSidebarOrder).not.toContain('first')
    expect(defaultWorkflowSidebarOrder).not.toContain('interviews')
    expect(defaultWorkflowSidebarOrder).not.toContain('review')
    expect(defaultWorkflowSidebarOrder).not.toContain('aiInterview')
  })

  it('puts protected high-permission menus at the bottom of the first-level menu', () => {
    expect(protectedBottomSidebarSections).toEqual(['admin', 'agent', 'riskCompliance'])
    expect(defaultWorkflowSidebarOrder.slice(-3)).toEqual(['admin', 'agent', 'riskCompliance'])
  })

  it('merges risk correction and security compliance into one workflow entry', () => {
    expect(defaultWorkflowSidebarOrder).toContain('riskCompliance')
    expect(defaultWorkflowSidebarOrder).not.toContain('riskCorrection')
    expect(defaultWorkflowSidebarOrder).not.toContain('security')
  })

  it('keeps unlisted sections after the workflow sections without duplicating shortcuts', () => {
    const sections: AppSection[] = ['admin', 'dashboard', 'riskCompliance', 'publishing', 'candidates', 'theme']
    const ordered = orderedSidebarSections(sections)

    expect(ordered).toEqual(['publishing', 'candidates', 'theme', 'admin', 'riskCompliance'])
  })

  it('forces protected menus to the bottom even when saved menu order is stale', () => {
    const ordered = orderedSidebarSections(['agent', 'reports', 'autoDispatch', 'riskCompliance', 'admin'])

    expect(ordered).toEqual(['autoDispatch', 'reports', 'admin', 'agent', 'riskCompliance'])
  })

  it('normalizes stale saved menus into the HR workflow order', () => {
    const ordered = orderedSidebarSections(['publishing', 'contracts', 'business', 'organization'])

    expect(ordered).toEqual(['organization', 'business', 'contracts', 'publishing'])
  })
})
