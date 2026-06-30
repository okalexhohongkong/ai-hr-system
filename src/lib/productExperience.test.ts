import { describe, expect, it } from 'vitest'
import {
  allowedLocaleOptionsForEdition,
  appLocaleOptions,
  editionSupportsHrReferenceLibrary,
  languageInterfacesForEdition,
  normalizeLocaleForEdition,
  productEditionName,
  productEditionUrlParam,
} from './productExperience'

describe('product experience edition and locale switch', () => {
  it('keeps classic edition limited to domestic simplified and traditional Chinese', () => {
    expect(allowedLocaleOptionsForEdition('classic').map((locale) => locale.id)).toEqual(['zh-CN', 'zh-Hant'])
    expect(normalizeLocaleForEdition('classic', 'en-US')).toBe('zh-CN')
    expect(productEditionName('classic', 'zh-CN')).toBe('Standard')
    expect(productEditionUrlParam('classic')).toBe('domestic')
  })

  it('allows international edition to choose mainstream global languages and other languages', () => {
    expect(allowedLocaleOptionsForEdition('international').map((locale) => locale.id)).toEqual([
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
    ])
    expect(appLocaleOptions.map((locale) => locale.name)).toEqual(
      expect.arrayContaining(['德语', '法语', '日语', '韩语', '西班牙语', '意大利语', '葡萄牙语', '俄语', '阿拉伯语', '越南语', '泰语', '印尼语', '其他语种']),
    )
  })

  it('only exposes the explicit international HR reference library for international mode', () => {
    expect(editionSupportsHrReferenceLibrary('classic', 'hidden')).toBe(false)
    expect(editionSupportsHrReferenceLibrary('international', 'hidden')).toBe(true)
    expect(productEditionName('international', 'de-DE')).toBe('International')
  })

  it('filters language interfaces by edition without losing global language bank for international edition', () => {
    const interfaces = [
      { id: 'simplified-chinese', name: '简体' },
      { id: 'traditional-chinese', name: '繁体' },
      { id: 'english', name: '英文' },
      { id: 'global-language-bank', name: '全球语言' },
    ]

    expect(languageInterfacesForEdition(interfaces, 'classic').map((item) => item.id)).toEqual([
      'simplified-chinese',
      'traditional-chinese',
    ])
    expect(languageInterfacesForEdition(interfaces, 'international').map((item) => item.id)).toEqual([
      'simplified-chinese',
      'traditional-chinese',
      'english',
      'global-language-bank',
    ])
  })
})
