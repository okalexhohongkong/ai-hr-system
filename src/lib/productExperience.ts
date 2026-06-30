export type ProductEditionId = 'classic' | 'international'
export type AppLocaleId =
  | 'zh-CN'
  | 'zh-Hant'
  | 'en-US'
  | 'de-DE'
  | 'fr-FR'
  | 'ja-JP'
  | 'ko-KR'
  | 'es-ES'
  | 'it-IT'
  | 'pt-BR'
  | 'ru-RU'
  | 'ar-SA'
  | 'vi-VN'
  | 'th-TH'
  | 'id-ID'
  | 'other'

export type ProductEditionProfile = {
  allowedLocaleIds: AppLocaleId[]
  badge: string
  id: ProductEditionId
  languageScope: string
  names: Partial<Record<AppLocaleId, string>> & Record<'en-US' | 'zh-CN' | 'zh-Hant', string>
  subtitles: Partial<Record<AppLocaleId, string>> & Record<'en-US' | 'zh-CN' | 'zh-Hant', string>
}

export type AppLocaleOption = {
  id: AppLocaleId
  interfaceId: 'english' | 'global-language-bank' | 'simplified-chinese' | 'traditional-chinese'
  name: string
  shortName: string
}

export const defaultProductEditionId: ProductEditionId = 'classic'
export const defaultAppLocaleId: AppLocaleId = 'zh-CN'

export const appLocaleOptions: AppLocaleOption[] = [
  {
    id: 'zh-CN',
    interfaceId: 'simplified-chinese',
    name: '中文简体',
    shortName: '简',
  },
  {
    id: 'zh-Hant',
    interfaceId: 'traditional-chinese',
    name: '中文繁体',
    shortName: '繁',
  },
  {
    id: 'en-US',
    interfaceId: 'english',
    name: 'English',
    shortName: 'EN',
  },
  {
    id: 'de-DE',
    interfaceId: 'global-language-bank',
    name: '德语',
    shortName: 'DE',
  },
  {
    id: 'fr-FR',
    interfaceId: 'global-language-bank',
    name: '法语',
    shortName: 'FR',
  },
  {
    id: 'ja-JP',
    interfaceId: 'global-language-bank',
    name: '日语',
    shortName: '日',
  },
  {
    id: 'ko-KR',
    interfaceId: 'global-language-bank',
    name: '韩语',
    shortName: '韩',
  },
  {
    id: 'es-ES',
    interfaceId: 'global-language-bank',
    name: '西班牙语',
    shortName: 'ES',
  },
  {
    id: 'it-IT',
    interfaceId: 'global-language-bank',
    name: '意大利语',
    shortName: 'IT',
  },
  {
    id: 'pt-BR',
    interfaceId: 'global-language-bank',
    name: '葡萄牙语',
    shortName: 'PT',
  },
  {
    id: 'ru-RU',
    interfaceId: 'global-language-bank',
    name: '俄语',
    shortName: 'RU',
  },
  {
    id: 'ar-SA',
    interfaceId: 'global-language-bank',
    name: '阿拉伯语',
    shortName: 'AR',
  },
  {
    id: 'vi-VN',
    interfaceId: 'global-language-bank',
    name: '越南语',
    shortName: 'VI',
  },
  {
    id: 'th-TH',
    interfaceId: 'global-language-bank',
    name: '泰语',
    shortName: 'TH',
  },
  {
    id: 'id-ID',
    interfaceId: 'global-language-bank',
    name: '印尼语',
    shortName: 'ID',
  },
  {
    id: 'other',
    interfaceId: 'global-language-bank',
    name: '其他语种',
    shortName: '其他',
  },
]

export const productEditionProfiles: ProductEditionProfile[] = [
  {
    allowedLocaleIds: ['zh-CN', 'zh-Hant'],
    badge: 'STD',
    id: 'classic',
    languageScope: 'Standard：中文简体、中文繁体',
    names: {
      'en-US': 'Standard',
      'zh-CN': 'Standard',
      'zh-Hant': 'Standard',
    },
    subtitles: {
      'en-US': 'Standard simplified and traditional Chinese interface',
      'zh-CN': '标准版招聘主流程，保留简体/繁体界面',
      'zh-Hant': '標準版招聘主流程，保留簡體/繁體介面',
    },
  },
  {
    allowedLocaleIds: [
      'zh-CN',
      'zh-Hant',
      'en-US',
      'de-DE',
      'fr-FR',
      'ja-JP',
      'ko-KR',
      'es-ES',
      'it-IT',
      'pt-BR',
      'ru-RU',
      'ar-SA',
      'vi-VN',
      'th-TH',
      'id-ID',
      'other',
    ],
    badge: 'INTL',
    id: 'international',
    languageScope: '中文简体、中文繁体、英文、德语、法语、日语、韩语、西班牙语、意大利语、葡萄牙语、俄语、阿拉伯语、越南语、泰语、印尼语、其他语种',
    names: {
      'en-US': 'International',
      'zh-CN': 'International',
      'zh-Hant': 'International',
    },
    subtitles: {
      'en-US': 'Global language options with explicit international HR references',
      'zh-CN': '国际参考库显性保留，支持主流全球语言界面选择',
      'zh-Hant': '國際參考庫顯性保留，支援主流全球語言介面選擇',
    },
  },
]

const productEditionIds = productEditionProfiles.map((profile) => profile.id)
const appLocaleIds = appLocaleOptions.map((locale) => locale.id)

export function normalizeProductEditionId(value: unknown): ProductEditionId {
  if (value === 'domestic' || value === 'cn' || value === 'mainland' || value === 'china') return 'classic'
  return productEditionIds.includes(value as ProductEditionId) ? (value as ProductEditionId) : defaultProductEditionId
}

export function productEditionUrlParam(editionId: ProductEditionId) {
  return editionId === 'classic' ? 'domestic' : 'international'
}

export function productEditionProfile(editionId: ProductEditionId) {
  return productEditionProfiles.find((profile) => profile.id === editionId) ?? productEditionProfiles[0]
}

export function allowedLocaleOptionsForEdition(editionId: ProductEditionId) {
  const profile = productEditionProfile(editionId)
  return appLocaleOptions.filter((locale) => profile.allowedLocaleIds.includes(locale.id))
}

export function normalizeLocaleForEdition(editionId: ProductEditionId, value: unknown): AppLocaleId {
  const localeId = appLocaleIds.includes(value as AppLocaleId) ? (value as AppLocaleId) : defaultAppLocaleId
  const allowedLocaleIds = productEditionProfile(editionId).allowedLocaleIds
  return allowedLocaleIds.includes(localeId) ? localeId : defaultAppLocaleId
}

export function editionSupportsHrReferenceLibrary(editionId: ProductEditionId, buildReferenceMode?: string) {
  return editionId === 'international' || buildReferenceMode === 'visible'
}

export function languageInterfacesForEdition<T extends { id: string }>(interfaces: T[], editionId: ProductEditionId) {
  const allowedInterfaceIds = new Set(allowedLocaleOptionsForEdition(editionId).map((locale) => locale.interfaceId))
  return interfaces.filter((item) => allowedInterfaceIds.has(item.id as AppLocaleOption['interfaceId']))
}

export function productEditionName(editionId: ProductEditionId, localeId: AppLocaleId) {
  const profile = productEditionProfile(editionId)
  return profile.names[localeId] ?? profile.names['zh-CN']
}

export function productEditionSubtitle(editionId: ProductEditionId, localeId: AppLocaleId) {
  const profile = productEditionProfile(editionId)
  return profile.subtitles[localeId] ?? profile.subtitles['zh-CN']
}

const navEnglishLabels: Record<string, string> = {
  accounts: 'Recruiting Accounts',
  admin: 'Admin Console',
  agent: 'Port Agent',
  aiInterview: 'AI Interview',
  audio: 'Audio Parsing',
  autoDispatch: 'Auto Dispatch',
  base: 'Platform Core',
  blueprint: 'Fusion Blueprint',
  business: 'Job Questionnaire',
  candidates: 'Candidate Board',
  contracts: 'Contracts',
  dashboard: 'Overview',
  first: 'First Score',
  interviews: 'Interview Flow',
  invitationChannels: 'Booking Channels',
  jobseeker: 'Job Market Research',
  labor: 'Flexible Staffing',
  mail: 'Invitation Booking',
  mobileWork: 'Mobile Work',
  performanceGoals: 'Goals',
  platform: 'Multi-end Route',
  publishing: 'Job Publishing',
  reports: 'Data Dashboard',
  review: 'Homework Rounds',
  riskCompliance: 'Risk & Compliance',
  talentLibrary: 'Resume Library',
  theme: 'UI Skin',
}

const navTraditionalLabels: Record<string, string> = {
  accounts: '招聘帳號',
  admin: '系統後台',
  agent: '端口Agent',
  aiInterview: 'AI邀約面試',
  audio: '錄音解析',
  autoDispatch: '自動分工',
  base: '平台底座',
  blueprint: '融合藍圖',
  business: '崗位問卷',
  candidates: '候選看板',
  contracts: '合約模組',
  dashboard: '總覽',
  first: '初試評分',
  interviews: '面試編排',
  invitationChannels: '預約通道',
  jobseeker: '反向求職調研',
  labor: '合夥兼職',
  mail: '邀約預約',
  mobileWork: '移動工作端',
  performanceGoals: '成果目標',
  platform: '多端路線',
  publishing: '崗位發布',
  reports: '數據看板',
  review: '三輪作業',
  riskCompliance: '風險合規',
  talentLibrary: '履歷庫',
  theme: '介面皮膚',
}

export function navLabelForLocale(sectionId: string, fallback: string, localeId: AppLocaleId) {
  if (localeId === 'en-US') return navEnglishLabels[sectionId] ?? fallback
  if (localeId === 'zh-Hant') return navTraditionalLabels[sectionId] ?? fallback
  return fallback
}

export function productUiText(localeId: AppLocaleId) {
  if (localeId === 'en-US') {
    return {
      currentInterface: 'Current Interface',
      interfaceLanguage: 'Interface Language',
      productEdition: 'Product Edition',
      switchSummary: 'Version and language switch',
    }
  }

  if (localeId === 'zh-Hant') {
    return {
      currentInterface: '當前介面',
      interfaceLanguage: '介面語言',
      productEdition: '產品版本',
      switchSummary: '版本與語言切換',
    }
  }

  return {
    currentInterface: '当前界面',
    interfaceLanguage: '界面语言',
    productEdition: '产品版本',
    switchSummary: '版本与语言切换',
  }
}
