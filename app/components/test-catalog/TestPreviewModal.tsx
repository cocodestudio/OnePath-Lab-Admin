'use client'
import React from 'react'
import Eye from '@icons-d2/react/icons/eye-linear'
import FileText from '@icons-d2/react/icons/file-text-linear'
import X from '@icons-d2/react/icons/close-linear'
import {
  MasterTestItem,
  isGenuineCustomEditorTest,
  isMeaningfulContent,
  sanitizeCatalogHtml,
  getCustomEditorInitialTemplate,
} from '@/app/lib/test-catalog-types'

interface TestPreviewModalProps {
  open: boolean
  onClose: () => void
  test: MasterTestItem | null
}

function renderRefRangeText(sub: any): string {
  const ageRanges = sub.ageRanges ?? sub.age_ranges
  if (Array.isArray(ageRanges) && ageRanges.length > 0) {
    return `${ageRanges.length} Age Intervals`
  }
  const rangeType = String(sub.rangeType || sub.range_type || 'numeric').toLowerCase()
  if (rangeType === 'text') {
    return sub.textRefRange || sub.text_ref_range || '-'
  }
  const gType = String(sub.genderRefType || sub.gender_ref_type || 'BOTH').toUpperCase()
  if (gType === 'GENDER_SPECIFIC') {
    const mMin = sub.refRangeMinMale ?? sub.ref_range_min_male
    const mMax = sub.refRangeMaxMale ?? sub.ref_range_max_male
    const fMin = sub.refRangeMinFemale ?? sub.ref_range_min_female
    const fMax = sub.refRangeMaxFemale ?? sub.ref_range_max_female
    const parts: string[] = []
    if (mMin !== null && mMin !== undefined && mMin !== '') parts.push(`M: ${mMin} - ${mMax ?? ''}`)
    if (fMin !== null && fMin !== undefined && fMin !== '') parts.push(`F: ${fMin} - ${fMax ?? ''}`)
    return parts.join(' | ') || '-'
  }
  const min = sub.refRangeMin ?? sub.ref_range_min
  const max = sub.refRangeMax ?? sub.ref_range_max
  if ((min === null || min === undefined || min === '') && (max === null || max === undefined || max === '')) {
    return '-'
  }
  return `${min ?? ''} - ${max ?? ''}`
}

export function TestPreviewModal({ open, onClose, test }: TestPreviewModalProps) {
  if (!open || !test) return null

  const subTests = Array.isArray(test.subTests)
    ? test.subTests
    : Array.isArray(test.sub_tests)
      ? test.sub_tests
      : []

  const isCustomEditor = isGenuineCustomEditorTest(test)
  const customHtml = sanitizeCatalogHtml(getCustomEditorInitialTemplate(test))
  const interpHtml = sanitizeCatalogHtml(test.interpretation || '')

  return (
    <div className="fixed inset-0 z-[105] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white rounded-xl border border-[#e5e8e6] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#e5e8e6] bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#101f1a] flex items-center gap-2 truncate">
              <Eye size={17} color="#185e48" />
              <span className="truncate">Clinical Report Preview: {test.name}</span>
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#52635d]">
              <span className="px-2 py-0.5 rounded bg-[#ecfdf5] text-[#185e48] font-semibold">
                {test.category}
              </span>
              {(test.testCode || test.test_code) && (
                <span className="font-mono">Code: {test.testCode || test.test_code}</span>
              )}
              <span className="font-mono font-semibold text-[#101f1a]">
                Base MRP: ₹{Number(test.price || 0).toFixed(0)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="h-8 w-8 rounded-full flex items-center justify-center text-[#52635d] bg-[#f4f6f5] border border-[#e5e8e6] cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto bg-[#fbfbfa] space-y-5 flex-1">
          {isCustomEditor ? (
            <div className="bg-white rounded-lg border border-[#e5e8e6] p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] mb-3">
                Custom Report / Table Format
              </p>
              <div
                className="prose prose-sm max-w-none text-[#101f1a]"
                dangerouslySetInnerHTML={{ __html: customHtml }}
              />
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-[#e5e8e6] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f4f6f5] border-b border-[#e5e8e6] text-[11px] font-bold uppercase tracking-wider text-[#52635d]">
                      <th className="py-2.5 px-4">Investigation / Parameter</th>
                      <th className="py-2.5 px-3">Unit</th>
                      <th className="py-2.5 px-3">Biological Reference Interval</th>
                      <th className="py-2.5 px-4">Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e8e6] text-xs text-[#101f1a]">
                    {subTests.length === 0 ? (
                      <tr>
                        <td className="py-3 px-4 font-semibold">{test.name}</td>
                        <td className="py-3 px-3 text-[#52635d]">{test.unit || '-'}</td>
                        <td className="py-3 px-3 font-medium">{renderRefRangeText(test)}</td>
                        <td className="py-3 px-4 text-[#52635d]">{test.method || '-'}</td>
                      </tr>
                    ) : (
                      subTests.map((sub, idx) => {
                        const nested = Array.isArray(sub.subTests)
                          ? sub.subTests
                          : Array.isArray(sub.sub_tests)
                            ? sub.sub_tests
                            : []
                        return (
                          <React.Fragment key={sub.id || idx}>
                            <tr className={nested.length > 0 ? 'bg-[#fbfbfa]' : ''}>
                              <td className={`py-2.5 px-4 ${nested.length > 0 ? 'font-bold text-[#101f1a]' : 'font-medium'}`}>
                                {sub.name}
                              </td>
                              <td className="py-2.5 px-3 text-[#52635d]">{sub.unit || '-'}</td>
                              <td className="py-2.5 px-3 font-medium">{renderRefRangeText(sub)}</td>
                              <td className="py-2.5 px-4 text-[#52635d]">{sub.method || '-'}</td>
                            </tr>
                            {nested.map((ss, nIdx) => (
                              <tr key={ss.id || `${idx}-${nIdx}`} className="bg-white">
                                <td className="py-2 px-4 pl-8 text-[#52635d]">
                                  &bull; <span className="text-[#101f1a] font-medium">{ss.name}</span>
                                </td>
                                <td className="py-2 px-3 text-[#52635d]">{ss.unit || '-'}</td>
                                <td className="py-2 px-3 font-medium">{renderRefRangeText(ss)}</td>
                                <td className="py-2 px-4 text-[#52635d]">{ss.method || '-'}</td>
                              </tr>
                            ))}
                          </React.Fragment>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {isMeaningfulContent(test.interpretation) && (
            <div className="bg-white rounded-lg border border-[#e5e8e6] p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#185e48] flex items-center gap-1.5 mb-2.5">
                <FileText size={13} /> Clinical Interpretation &amp; Notes
              </p>
              <div
                className="prose prose-sm max-w-none text-xs text-[#101f1a] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: interpHtml }}
              />
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-[#e5e8e6] bg-white flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-lg bg-[#185e48] text-white text-xs font-semibold hover:bg-[#134c3a] cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  )
}
