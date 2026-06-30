import { describe, expect, it } from 'vitest'
import {
  appendOrganizationChild,
  buildOrganizationReportingLines,
  buildOrganizationImportTree,
  createOrganizationCrossReport,
  defaultOrganizationImportText,
  moveOrganizationUnit,
  organizationChartDefaultFormats,
  organizationCompanyTemplateCategories,
  organizationCompanyTemplates,
  organizationDepthLabel,
  organizationNodeDepths,
  organizationRowsToDepartmentBriefs,
  organizationRowsToImportText,
  organizationTemplateToImportText,
  parseOrganizationImportText,
  suggestOrganizationCrossReports,
  summarizeOrganizationChart,
  summarizeOrganizationImport,
} from './organizationImport'

describe('organization import', () => {
  it('parses pasted organization table text with Chinese headers', () => {
    const rows = parseOrganizationImportText(defaultOrganizationImportText)

    expect(rows[0]).toMatchObject({
      level: '公司',
      owner: '老板',
      priority: '高',
      unitName: '黑卫士科技',
    })
    expect(rows.some((row) => row.unitName === '销售中心' && row.parentName === '黑卫士科技')).toBe(true)
    expect(rows.some((row) => row.roleTitle === '前端/AI工程师')).toBe(true)
  })

  it('builds a parent-child hierarchy and calculates headcount gaps', () => {
    const rows = parseOrganizationImportText(defaultOrganizationImportText)
    const tree = buildOrganizationImportTree(rows)
    const root = tree[0]

    expect(tree).toHaveLength(1)
    expect(root.unitName).toBe('黑卫士科技')
    expect(root.children.map((node) => node.unitName)).toEqual(
      expect.arrayContaining(['销售中心', '品牌内容部', '产品技术中心', '经营管理部']),
    )
    expect(root.gapHeadcount).toBe(12)
  })

  it('summarizes imported organization for recruiting handoff', () => {
    const rows = parseOrganizationImportText(defaultOrganizationImportText)
    const summary = summarizeOrganizationImport(rows)
    const briefs = organizationRowsToDepartmentBriefs(rows)

    expect(summary.unitCount).toBe(rows.length)
    expect(summary.departmentCount).toBe(4)
    expect(summary.plannedHeadcount).toBeGreaterThan(summary.activeHeadcount)
    expect(summary.highPriorityGaps).toBeGreaterThan(0)
    expect(briefs.map((brief) => brief.departmentName)).toContain('销售中心')
    expect(briefs.find((brief) => brief.departmentName === '销售中心')?.targetHeadcount).toBe(8)
  })

  it('provides company-type organization templates that remain editable as import text', () => {
    expect(organizationCompanyTemplates).toHaveLength(14)
    expect(organizationCompanyTemplates.map((template) => template.label)).toEqual(
      expect.arrayContaining(['一人公司', '两人合伙公司', '三人有限公司', '大型企业', '外资企业', '国央企', '全国连锁性企业', '全省连锁型企业']),
    )
    expect(Object.values(organizationCompanyTemplateCategories)).toEqual(['成长型企业', '特殊属性/连锁', '创业与极简治理'])

    const chainText = organizationTemplateToImportText('national-chain')
    const rows = parseOrganizationImportText(chainText)
    const summary = summarizeOrganizationImport(rows)

    expect(chainText).toContain('全国连锁企业')
    expect(summary.topLevelCount).toBe(1)
    expect(summary.departmentCount + rows.filter((row) => row.level === '事业部').length).toBeGreaterThanOrEqual(4)
    expect(rows.some((row) => row.unitName === '共享职能中心')).toBe(true)
  })

  it('supports N-level organization charts and default formats', () => {
    const rows = parseOrganizationImportText(organizationTemplateToImportText('giant'))
    const withLevelFive = appendOrganizationChild(rows, '全球共享与数字化中心', '数据治理小组')
    const withLevelSix = appendOrganizationChild(withLevelFive, '数据治理小组', '数据安全岗位')
    const withNLevel = appendOrganizationChild(withLevelSix, '数据安全岗位', '数据安全实习岗')
    const depths = organizationNodeDepths(withNLevel)
    const summary = summarizeOrganizationChart(withNLevel)

    expect(organizationChartDefaultFormats.map((format) => format.label)).toEqual(
      expect.arrayContaining(['极简树形图', '集团多级树', '矩阵汇报图', '连锁门店图']),
    )
    expect(depths.get('数据安全实习岗')).toBeGreaterThan(4)
    expect(organizationDepthLabel(depths.get('数据安全实习岗') ?? 0)).toContain('N级')
    expect(summary.maxDepth).toBeGreaterThan(4)
    expect(summary.nLevelNodeCount).toBeGreaterThan(0)
  })

  it('moves units by changing direct reporting without creating cycles', () => {
    const rows = parseOrganizationImportText(defaultOrganizationImportText)
    const moved = moveOrganizationUnit(rows, '短视频创意组', '产品技术中心')
    const invalid = moveOrganizationUnit(moved, '产品技术中心', 'AI系统组')

    expect(moved.find((row) => row.unitName === '短视频创意组')?.parentName).toBe('产品技术中心')
    expect(invalid.find((row) => row.unitName === '产品技术中心')?.parentName).toBe('黑卫士科技')
    expect(organizationRowsToImportText(moved)).toContain('短视频创意组\t产品技术中心')
  })

  it('keeps direct reports and matrix cross reports as separate lines', () => {
    const rows = parseOrganizationImportText(organizationTemplateToImportText('national-chain'))
    const cross = createOrganizationCrossReport(rows, '华南大区', '共享职能中心', '区域向共享中心交叉汇报')
    const suggested = suggestOrganizationCrossReports(rows)
    const lines = buildOrganizationReportingLines(rows, cross ? [cross] : [])
    const summary = summarizeOrganizationChart(rows, cross ? [cross] : [])

    expect(cross?.type).toBe('cross')
    expect(lines.some((line) => line.type === 'direct' && line.fromUnitName === '华南大区')).toBe(true)
    expect(lines.some((line) => line.type === 'cross' && line.toUnitName === '共享职能中心')).toBe(true)
    expect(suggested.length).toBeGreaterThanOrEqual(1)
    expect(summary.crossReportCount).toBe(1)
  })
})
