export type AppSection =
  | 'dashboard'
  | 'admin'
  | 'base'
  | 'blueprint'
  | 'candidates'
  | 'talentLibrary'
  | 'organization'
  | 'performanceGoals'
  | 'contracts'
  | 'first'
  | 'business'
  | 'accounts'
  | 'publishing'
  | 'labor'
  | 'jobseeker'
  | 'audio'
  | 'interviews'
  | 'review'
  | 'agent'
  | 'aiInterview'
  | 'mobileWork'
  | 'autoDispatch'
  | 'invitationChannels'
  | 'mail'
  | 'mailServer'
  | 'reports'
  | 'platform'
  | 'theme'
  | 'riskCompliance'

export const topShortcutSections: AppSection[] = ['dashboard', 'admin']

export const defaultWorkflowSidebarOrder: AppSection[] = [
  'organization',
  'business',
  'performanceGoals',
  'contracts',
  'publishing',
  'accounts',
  'mailServer',
  'candidates',
  'talentLibrary',
  'invitationChannels',
  'mail',
  'audio',
  'autoDispatch',
  'reports',
  'jobseeker',
  'mobileWork',
  'base',
  'blueprint',
  'platform',
  'theme',
  'admin',
  'agent',
  'riskCompliance',
]

export const protectedBottomSidebarSections: AppSection[] = ['admin', 'agent', 'riskCompliance']

export function orderedSidebarSections(sections: AppSection[]) {
  const available = new Set(sections)
  const seen = new Set<AppSection>()
  const ordered: AppSection[] = []

  defaultWorkflowSidebarOrder.forEach((section) => {
    if (
      available.has(section) &&
      !topShortcutSections.includes(section) &&
      !protectedBottomSidebarSections.includes(section)
    ) {
      ordered.push(section)
      seen.add(section)
    }
  })

  sections.forEach((section) => {
    if (
      !seen.has(section) &&
      !topShortcutSections.includes(section) &&
      !protectedBottomSidebarSections.includes(section)
    ) {
      ordered.push(section)
      seen.add(section)
    }
  })

  protectedBottomSidebarSections.forEach((section) => {
    if (available.has(section) && !seen.has(section)) {
      ordered.push(section)
      seen.add(section)
    }
  })

  return ordered
}
