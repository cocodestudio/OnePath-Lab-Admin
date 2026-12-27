'use client'
import React, { useState, useEffect, useMemo } from 'react'
import Plus from '@icons-d2/react/icons/add-linear'
import Trash2 from '@icons-d2/react/icons/trash-bin-trash-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import ChevronDown from '@icons-d2/react/icons/alt-arrow-down-linear'
import ArrowUp from '@icons-d2/react/icons/arrow-up-linear'
import ArrowDown from '@icons-d2/react/icons/arrow-down-linear'
import GripVertical from '@icons-d2/react/vadivam/icons/grip-vertical'
import Sliders from '@icons-d2/react/icons/tuning-2-linear'
import Calendar from '@icons-d2/react/icons/calendar-linear'
import FileText from '@icons-d2/react/icons/file-text-linear'
import Eye from '@icons-d2/react/icons/eye-linear'
import Layers from '@icons-d2/react/icons/layers-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import Loader2 from '@icons-d2/react/vadivam/icons/loader-circle'
import X from '@icons-d2/react/icons/close-linear'
import {
  AgeRangeBand,
  CATEGORIZED_UNITS,
  INBUILT_METHODS,
  MasterTestItem,
  PATHOLOGY_DEPARTMENTS,
  SubTestState,
  getCustomEditorInitialTemplate,
  isGenuineCustomEditorTest,
  isMeaningfulContent,
  mapRawTestToSubTestState,
} from '@/app/lib/test-catalog-types'
import { AgeRangesModal } from './AgeRangesModal'
import { CustomOptionsModal } from './CustomOptionsModal'
import { ExistingParameterPickerModal } from './ExistingParameterPickerModal'
import { CatalogRichTextModal } from './CatalogRichTextModal'
import { TestPreviewModal } from './TestPreviewModal'

export interface MasterTestSavePayload {
  name: string
  testCode: string
  category: string
  price: number
  type: 'PROFILE' | 'SINGLE'
  fieldType: 'Multiple Field' | 'Single Field' | 'Custom Editor'
  customLayout?: string | null
  interpretation?: string
  method?: string
  unit?: string
  genderRefType?: string
  rangeType?: string
  textRefRange?: string
  refRangeMin?: string | null
  refRangeMax?: string | null
  refRangeMinMale?: string | null
  refRangeMaxMale?: string | null
  refRangeMinFemale?: string | null
  refRangeMaxFemale?: string | null
  refRangeMinChild?: string | null
  refRangeMaxChild?: string | null
  refRangeMinNewborn?: string | null
  refRangeMaxNewborn?: string | null
  ageRanges?: AgeRangeBand[]
  valueType?: string
  customOptions?: string[]
  subTests: SubTestState[]
  propagate_to_labs: boolean
  overwrite_existing_prices: boolean
}

interface MasterTestFormModalProps {
  open: boolean
  onClose: () => void
  editingTest: MasterTestItem | null
  allTests: MasterTestItem[]
  onSave: (payload: MasterTestSavePayload, editingId?: string) => Promise<void>
  onInstantSaveInterpretation?: (testId: string, html: string) => Promise<void>
  onInstantSaveCustomLayout?: (testId: string, html: string) => Promise<void>
  onGenerateAiInterpretation: (params: {
    test_name: string
    category: string
    parameters: any[]
  }) => Promise<string | null>
  extraCategories?: string[]
}

const emptySubTest = (): SubTestState => ({
  name: '',
  unit: '',
  method: '',
  genderRefType: 'BOTH',
  rangeType: 'numeric',
  textRefRange: '',
  refRangeMin: '',
  refRangeMax: '',
  refRangeMinMale: '',
  refRangeMaxMale: '',
  refRangeMinFemale: '',
  refRangeMaxFemale: '',
  refRangeMinChild: '',
  refRangeMaxChild: '',
  refRangeMinNewborn: '',
  refRangeMaxNewborn: '',
  ageRanges: [],
  fieldType: 'Single Field',
  valueType: 'Numeric',
  customOptions: [],
  subTests: [],
})

export function MasterTestFormModal({
  open,
  onClose,
  editingTest,
  allTests,
  onSave,
  onInstantSaveInterpretation,
  onInstantSaveCustomLayout,
  onGenerateAiInterpretation,
  extraCategories = [],
}: MasterTestFormModalProps) {
  const [name, setName] = useState('')
  const [testCode, setTestCode] = useState('')
  const [category, setCategory] = useState('Biochemistry')
  const [customCategory, setCustomCategory] = useState('')
  const [price, setPrice] = useState('')
  const [resultFormat, setResultFormat] = useState<'parameters' | 'custom_table'>('parameters')
  const [customLayout, setCustomLayout] = useState('')
  const [interpretation, setInterpretation] = useState('')
  const [subTests, setSubTests] = useState<SubTestState[]>([emptySubTest()])

  const [propagateToLabs, setPropagateToLabs] = useState(true)
  const [overwritePrices, setOverwritePrices] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Popovers & nested modals
  const [openUnitIdx, setOpenUnitIdx] = useState<number | null>(null)
  const [openMethodIdx, setOpenMethodIdx] = useState<number | null>(null)
  const [methodSearch, setMethodSearch] = useState('')
  const [draggedSubIdx, setDraggedSubIdx] = useState<number | null>(null)

  const [ageModalIdx, setAgeModalIdx] = useState<{ idx: number; nestedIdx?: number } | null>(null)
  const [optionsModalIdx, setOptionsModalIdx] = useState<{ idx: number; nestedIdx?: number } | null>(null)
  const [pickerTarget, setPickerTarget] = useState<'root' | number | null>(null)
  const [richModalMode, setRichModalMode] = useState<'interpretation' | 'custom_layout' | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  const categoryList = useMemo(() => {
    const merged = new Set<string>(PATHOLOGY_DEPARTMENTS)
    extraCategories.forEach((c) => { if (c && c.trim()) merged.add(c.trim()) })
    return Array.from(merged)
  }, [extraCategories])

  useEffect(() => {
    if (!open) return
    setFormError('')
    setOpenUnitIdx(null)
    setOpenMethodIdx(null)
    setMethodSearch('')

    if (editingTest) {
      setName(editingTest.name || '')
      setTestCode(editingTest.testCode || editingTest.test_code || '')
      const cat = editingTest.category || 'Biochemistry'
      if (categoryList.includes(cat)) {
        setCategory(cat)
        setCustomCategory('')
      } else {
        setCategory('Other')
        setCustomCategory(cat)
      }
      setPrice(editingTest.price !== undefined && editingTest.price !== null ? String(editingTest.price) : '')
      setInterpretation(editingTest.interpretation || '')
      setCustomLayout(editingTest.customLayout || editingTest.custom_layout || '')

      const isCustom = isGenuineCustomEditorTest(editingTest)
      setResultFormat(isCustom ? 'custom_table' : 'parameters')

      const subs = Array.isArray(editingTest.subTests)
        ? editingTest.subTests
        : Array.isArray(editingTest.sub_tests)
          ? editingTest.sub_tests
          : []
      if (subs.length > 0) {
        setSubTests(subs.map((s) => mapRawTestToSubTestState(s)))
      } else {
        setSubTests([mapRawTestToSubTestState(editingTest)])
      }
      setPropagateToLabs(true)
      setOverwritePrices(false)
    } else {
      setName('')
      setTestCode('')
      setCategory('Biochemistry')
      setCustomCategory('')
      setPrice('')
      setResultFormat('parameters')
      setCustomLayout('')
      setInterpretation('')
      setSubTests([emptySubTest()])
      setPropagateToLabs(true)
      setOverwritePrices(false)
    }
  }, [open, editingTest, categoryList])

  const activeAgeBands: AgeRangeBand[] = useMemo(() => {
    if (!ageModalIdx) return []
    const parent = subTests[ageModalIdx.idx]
    if (!parent) return []
    if (ageModalIdx.nestedIdx !== undefined) {
      return parent.subTests?.[ageModalIdx.nestedIdx]?.ageRanges || []
    }
    return parent.ageRanges || []
  }, [ageModalIdx, subTests])

  const activeOptions: string[] = useMemo(() => {
    if (!optionsModalIdx) return []
    const parent = subTests[optionsModalIdx.idx]
    if (!parent) return []
    if (optionsModalIdx.nestedIdx !== undefined) {
      return parent.subTests?.[optionsModalIdx.nestedIdx]?.customOptions || []
    }
    return parent.customOptions || []
  }, [optionsModalIdx, subTests])

  if (!open) return null

  const resolvedCategory = category === 'Other' ? customCategory.trim() || 'General Pathology' : category

  const updateSub = (idx: number, patch: Partial<SubTestState>) => {
    setSubTests((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)))
  }

  const updateNestedSub = (parentIdx: number, nestedIdx: number, patch: Partial<SubTestState>) => {
    setSubTests((prev) =>
      prev.map((s, i) => {
        if (i !== parentIdx) return s
        const nested = Array.isArray(s.subTests) ? [...s.subTests] : []
        nested[nestedIdx] = { ...nested[nestedIdx], ...patch }
        return { ...s, subTests: nested }
      })
    )
  }

  const moveSub = (from: number, to: number) => {
    if (to < 0 || to >= subTests.length || from === to) return
    setSubTests((prev) => {
      const copy = [...prev]
      const [item] = copy.splice(from, 1)
      copy.splice(to, 0, item)
      return copy
    })
  }

  const handleImportParameters = (imported: SubTestState[]) => {
    if (pickerTarget === 'root') {
      setSubTests((prev) => {
        const cleaned =
          prev.length === 1 && !prev[0].name.trim() && !prev[0].unit.trim() ? [] : prev
        return [...cleaned, ...imported]
      })
    } else if (typeof pickerTarget === 'number') {
      setSubTests((prev) =>
        prev.map((s, idx) =>
          idx === pickerTarget
            ? { ...s, subTests: [...(s.subTests || []), ...imported] }
            : s
        )
      )
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (!name.trim()) {
      setFormError('Test Name is required.')
      return
    }
    const parsedPrice = Number(price)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError('Please enter a valid Base MRP Price (0 or above).')
      return
    }

    let payload: MasterTestSavePayload
    if (resultFormat === 'custom_table') {
      const htmlLayout =
        customLayout && customLayout.trim()
          ? customLayout
          : getCustomEditorInitialTemplate({ name, category: resolvedCategory })
      payload = {
        name: name.trim(),
        testCode: testCode.trim(),
        category: resolvedCategory,
        price: parsedPrice,
        type: 'SINGLE',
        fieldType: 'Custom Editor',
        customLayout: htmlLayout,
        interpretation,
        subTests: [],
        propagate_to_labs: propagateToLabs,
        overwrite_existing_prices: overwritePrices,
      }
    } else {
      const validSubs = subTests.filter((s) => s.name.trim().length > 0)
      if (validSubs.length === 1 && (!validSubs[0].subTests || validSubs[0].subTests.length === 0) && validSubs[0].name.trim().toLowerCase() === name.trim().toLowerCase()) {
        const single = validSubs[0]
        payload = {
          name: name.trim(),
          testCode: testCode.trim(),
          category: resolvedCategory,
          price: parsedPrice,
          type: 'SINGLE',
          fieldType: 'Single Field',
          interpretation,
          method: single.method,
          unit: single.unit,
          genderRefType: single.genderRefType,
          rangeType: single.rangeType,
          textRefRange: single.textRefRange,
          refRangeMin: single.refRangeMin || null,
          refRangeMax: single.refRangeMax || null,
          refRangeMinMale: single.refRangeMinMale || null,
          refRangeMaxMale: single.refRangeMaxMale || null,
          refRangeMinFemale: single.refRangeMinFemale || null,
          refRangeMaxFemale: single.refRangeMaxFemale || null,
          ageRanges: single.ageRanges || [],
          valueType: single.valueType,
          customOptions: single.customOptions || [],
          subTests: [],
          propagate_to_labs: propagateToLabs,
          overwrite_existing_prices: overwritePrices,
        }
      } else {
        const subsToSave = validSubs.length > 0
          ? validSubs
          : [{ ...emptySubTest(), name: name.trim() }]
        payload = {
          name: name.trim(),
          testCode: testCode.trim(),
          category: resolvedCategory,
          price: parsedPrice,
          type: subsToSave.length > 1 || (subsToSave[0]?.subTests?.length || 0) > 0 ? 'PROFILE' : 'SINGLE',
          fieldType: 'Multiple Field',
          interpretation,
          subTests: subsToSave,
          propagate_to_labs: propagateToLabs,
          overwrite_existing_prices: overwritePrices,
        }
      }
    }

    setSubmitting(true)
    try {
      await onSave(payload, editingTest?.id)
      onClose()
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save master test.')
    } finally {
      setSubmitting(false)
    }
  }

  const previewDraftItem: MasterTestItem = {
    id: editingTest?.id || 'draft-preview',
    name: name || 'Draft Investigation',
    testCode,
    category: resolvedCategory,
    price: Number(price || 0),
    type: subTests.length > 1 ? 'PROFILE' : 'SINGLE',
    fieldType: resultFormat === 'custom_table' ? 'Custom Editor' : 'Multiple Field',
    customLayout: resultFormat === 'custom_table' ? customLayout : null,
    interpretation,
    subTests: subTests as any,
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[90] bg-black/50 flex items-center justify-center p-0 sm:p-4"
        onClick={() => !submitting && onClose()}
      >
        <div
          className="w-full h-[100dvh] sm:h-[92vh] sm:max-w-5xl bg-white sm:rounded-xl border border-[#e5e8e6] shadow-2xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-[#e5e8e6] bg-white flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#101f1a] flex items-center gap-2 truncate">
                <span>
                  {editingTest ? `Edit Master Test: ${editingTest.name}` : 'Create Master Test / Panel'}
                </span>
              </h2>
              <p className="text-xs text-[#52635d] mt-0.5 hidden sm:block">
                Define parameters, reference intervals, units, methods &amp; interpretations synced globally across all laboratories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => !submitting && onClose()}
              aria-label="Close modal"
              className="h-9 w-9 rounded-full flex items-center justify-center text-[#52635d] hover:text-[#101f1a] bg-[#f4f6f5] border border-[#e5e8e6] cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[#fbfbfa]">
              {formError && (
                <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              {/* Section 1: Main Test Overview Card */}
              <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#e5e8e6] shadow-xs space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
                  <div className="sm:col-span-2 lg:col-span-5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block mb-1.5">
                      Test Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Complete Blood Count (CBC) / Lipid Profile"
                      required
                      className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm font-medium text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block mb-1.5">
                      Test Code
                    </label>
                    <input
                      type="text"
                      value={testCode}
                      onChange={(e) => setTestCode(e.target.value)}
                      placeholder="e.g., CBC01"
                      className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm font-mono uppercase text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block mb-1.5">
                      Department Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm font-medium text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                    >
                      {categoryList.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                      <option value="Other">+ Other / Custom Department</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block mb-1.5">
                      Base MRP (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="500"
                      required
                      className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm font-mono font-semibold text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                    />
                  </div>
                </div>

                {category === 'Other' && (
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block mb-1.5">
                      Custom Department Name
                    </label>
                    <input
                      type="text"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      placeholder="Enter custom department name"
                      className="w-full h-9 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs font-medium text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#e5e8e6]">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block">
                      Result Layout Format
                    </span>
                    <span className="text-xs text-[#52635d]">
                      Choose structured quantitative parameters or a custom rich table/narrative template.
                    </span>
                  </div>
                  <div className="inline-flex rounded-lg border border-[#e5e8e6] bg-[#f4f6f5] p-1 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setResultFormat('parameters')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                        resultFormat === 'parameters'
                          ? 'bg-white text-[#185e48] shadow-xs border border-[#e5e8e6]'
                          : 'text-[#52635d] hover:text-[#101f1a]'
                      }`}
                    >
                      Parameters
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultFormat('custom_table')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                        resultFormat === 'custom_table'
                          ? 'bg-white text-[#185e48] shadow-xs border border-[#e5e8e6]'
                          : 'text-[#52635d] hover:text-[#101f1a]'
                      }`}
                    >
                      Custom Table
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 2: Custom Table OR Structured Parameters */}
              {resultFormat === 'custom_table' ? (
                <div className="p-6 rounded-xl bg-white border border-[#e5e8e6] text-center space-y-3">
                  <FileText size={28} color="#185e48" className="mx-auto" />
                  <h4 className="text-sm font-bold text-[#101f1a]">Custom Table &amp; Rich Report Layout</h4>
                  <p className="text-xs text-[#52635d] max-w-md mx-auto">
                    Ideal for Culture &amp; Sensitivity antibiograms, Widal titration grids, Histopathology, FNAC, or Biopsy templates.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRichModalMode('custom_layout')}
                    className="h-9 px-4 rounded-lg bg-[#185e48] text-white text-xs font-semibold hover:bg-[#134c3a] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText size={14} />
                    <span>
                      {isMeaningfulContent(customLayout) ? 'Edit Custom Table Layout ✓' : 'Design Custom Table Layout'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#101f1a]">
                        Diagnostic Parameters &amp; Reference Intervals ({subTests.length})
                      </h3>
                      <p className="text-xs text-[#52635d]">
                        Drag cards to reorder, configure units, methods, gender/age ranges &amp; nested sub-parameters.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPickerTarget('root')}
                        className="h-8 px-3 rounded-lg border border-[#185e48]/30 bg-[#ecfdf5] text-[#185e48] text-xs font-semibold hover:bg-[#d1fae5] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Layers size={13} />
                        <span>+ Pick Preloaded Parameter</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubTests((prev) => [...prev, emptySubTest()])}
                        className="h-8 px-3 rounded-lg border border-[#e5e8e6] bg-white text-[#101f1a] text-xs font-semibold hover:bg-[#f4f6f5] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={13} />
                        <span>Add Blank Parameter</span>
                      </button>
                    </div>
                  </div>

                  {subTests.map((sub, idx) => (
                    <div
                      key={sub.id || idx}
                      draggable
                      onDragStart={() => setDraggedSubIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (draggedSubIdx !== null && draggedSubIdx !== idx) {
                          moveSub(draggedSubIdx, idx)
                        }
                        setDraggedSubIdx(null)
                      }}
                      className="p-4 sm:p-5 rounded-xl bg-white border border-[#e5e8e6] shadow-xs space-y-4 relative"
                    >
                      {/* Parameter Header Row */}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#e5e8e6]">
                        <div className="flex items-center gap-2">
                          <span className="cursor-grab text-[#52635d]" title="Drag to reorder">
                            <GripVertical size={15} />
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#f4f6f5] border border-[#e5e8e6] text-[11px] font-bold text-[#185e48]">
                            Parameter #{idx + 1}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSub(idx, idx - 1)}
                            disabled={idx === 0}
                            title="Move Up"
                            className="h-7 w-7 rounded border border-[#e5e8e6] flex items-center justify-center text-[#52635d] hover:text-[#101f1a] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSub(idx, idx + 1)}
                            disabled={idx === subTests.length - 1}
                            title="Move Down"
                            className="h-7 w-7 rounded border border-[#e5e8e6] flex items-center justify-center text-[#52635d] hover:text-[#101f1a] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown size={13} />
                          </button>
                          {subTests.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setSubTests((prev) => prev.filter((_, i) => i !== idx))}
                              title="Remove Parameter"
                              className="h-7 w-7 rounded border border-red-200 bg-red-50 flex items-center justify-center text-red-600 hover:bg-red-100 cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Parameter Main Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                        <div className="sm:col-span-2 lg:col-span-4">
                          <label className="text-[11px] font-semibold text-[#52635d] block mb-1">
                            Parameter Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={sub.name}
                            onChange={(e) => updateSub(idx, { name: e.target.value })}
                            placeholder="e.g., Hemoglobin"
                            className="w-full h-9 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs font-medium text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                          />
                        </div>

                        {/* Unit with Quick Popover */}
                        <div className="lg:col-span-2 relative">
                          <label className="text-[11px] font-semibold text-[#52635d] block mb-1">Unit</label>
                          <div className="flex gap-1">
                            <input
                              type="text"
                              value={sub.unit}
                              onChange={(e) => updateSub(idx, { unit: e.target.value })}
                              placeholder="mg/dL"
                              className="w-full h-9 px-2.5 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                            />
                            <button
                              type="button"
                              onClick={() => setOpenUnitIdx(openUnitIdx === idx ? null : idx)}
                              title="Pick standard unit"
                              className="h-9 px-2 rounded-lg border border-[#e5e8e6] bg-[#f4f6f5] text-[#52635d] hover:text-[#101f1a] cursor-pointer shrink-0"
                            >
                              <ChevronDown size={13} />
                            </button>
                          </div>
                          {openUnitIdx === idx && (
                            <div className="absolute left-0 top-full mt-1 z-30 w-72 max-w-[calc(100vw-2.5rem)] max-h-60 overflow-y-auto bg-white rounded-lg border border-[#e5e8e6] shadow-xl p-2.5 space-y-2">
                              {Object.entries(CATEGORIZED_UNITS).map(([group, units]) => (
                                <div key={group}>
                                  <p className="text-[10px] font-bold uppercase text-[#52635d] mb-1">{group}</p>
                                  <div className="flex flex-wrap gap-1">
                                    {units.map((u) => (
                                      <button
                                        key={u}
                                        type="button"
                                        onClick={() => {
                                          updateSub(idx, { unit: u })
                                          setOpenUnitIdx(null)
                                        }}
                                        className="px-2 py-0.5 rounded bg-[#f4f6f5] hover:bg-[#ecfdf5] text-[11px] font-mono text-[#101f1a] cursor-pointer"
                                      >
                                        {u}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Method Searchable Selector */}
                        <div className="lg:col-span-4 relative">
                          <label className="text-[11px] font-semibold text-[#52635d] block mb-1">Method</label>
                          <div className="flex gap-1">
                            <input
                              type="text"
                              value={sub.method || ''}
                              onChange={(e) => updateSub(idx, { method: e.target.value })}
                              placeholder="e.g., Automated Cell Counter"
                              className="w-full h-9 px-2.5 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs text-[#101f1a] focus:outline-none focus:border-[#185e48]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMethodIdx(openMethodIdx === idx ? null : idx)
                                setMethodSearch('')
                              }}
                              title="Pick clinical method"
                              className="h-9 px-2 rounded-lg border border-[#e5e8e6] bg-[#f4f6f5] text-[#52635d] hover:text-[#101f1a] cursor-pointer shrink-0"
                            >
                              <ChevronDown size={13} />
                            </button>
                          </div>
                          {openMethodIdx === idx && (
                            <div className="absolute left-0 sm:right-0 sm:left-auto top-full mt-1 z-30 w-80 max-w-[calc(100vw-2.5rem)] bg-white rounded-lg border border-[#e5e8e6] shadow-xl p-2 space-y-2">
                              <div className="relative">
                                <Search size={13} color="#52635d" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  value={methodSearch}
                                  onChange={(e) => setMethodSearch(e.target.value)}
                                  placeholder="Search clinical method..."
                                  className="w-full h-8 pl-8 pr-2 rounded border border-[#e5e8e6] text-xs"
                                />
                              </div>
                              <div className="max-h-44 overflow-y-auto space-y-1">
                                {INBUILT_METHODS.filter(
                                  (m) => !methodSearch || m.toLowerCase().includes(methodSearch.toLowerCase())
                                ).map((m) => (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() => {
                                      updateSub(idx, { method: m })
                                      setOpenMethodIdx(null)
                                    }}
                                    className="w-full text-left px-2 py-1.5 rounded hover:bg-[#ecfdf5] text-xs text-[#101f1a] cursor-pointer"
                                  >
                                    {m}
                                  </button>
                                ))}
                                {methodSearch.trim() && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateSub(idx, { method: methodSearch.trim() })
                                      setOpenMethodIdx(null)
                                    }}
                                    className="w-full text-left px-2 py-1.5 rounded bg-[#ecfdf5] text-xs font-semibold text-[#185e48] cursor-pointer"
                                  >
                                    + Add Custom Method: &ldquo;{methodSearch.trim()}&rdquo;
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Value Input Type */}
                        <div className="sm:col-span-2 lg:col-span-2">
                          <label className="text-[11px] font-semibold text-[#52635d] block mb-1">Value Type</label>
                          <select
                            value={sub.valueType || 'Numeric'}
                            onChange={(e) => updateSub(idx, { valueType: e.target.value })}
                            className="w-full h-9 px-2 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs text-[#101f1a]"
                          >
                            <option value="Numeric">Numeric</option>
                            <option value="Text">Text</option>
                            <option value="Positive/Negative">Positive / Negative</option>
                            <option value="Custom">Custom Dropdown</option>
                          </select>
                        </div>
                      </div>

                      {/* Reference Range Config Row */}
                      <div className="p-3 rounded-lg bg-[#fbfbfa] border border-[#e5e8e6] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={sub.rangeType}
                              onChange={(e) =>
                                updateSub(idx, { rangeType: e.target.value === 'text' ? 'text' : 'numeric' })
                              }
                              className="h-8 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs font-medium text-[#101f1a]"
                            >
                              <option value="numeric">Numeric Min - Max</option>
                              <option value="text">Descriptive Text Range</option>
                            </select>

                            {sub.rangeType === 'numeric' && (
                              <select
                                value={sub.genderRefType}
                                onChange={(e) => updateSub(idx, { genderRefType: e.target.value })}
                                className="h-8 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs font-medium text-[#101f1a]"
                              >
                                <option value="BOTH">Common (All Genders)</option>
                                <option value="GENDER_SPECIFIC">Gender Specific (Male / Female)</option>
                              </select>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setAgeModalIdx({ idx })}
                              className="h-8 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#185e48] hover:bg-[#ecfdf5] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Calendar size={12} />
                              <span>
                                Age Intervals
                                {sub.ageRanges && sub.ageRanges.length > 0 ? ` (${sub.ageRanges.length})` : ''}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setOptionsModalIdx({ idx })}
                              className="h-8 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#101f1a] hover:bg-[#f4f6f5] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sliders size={12} />
                              <span>
                                Configure Choices
                                {sub.customOptions && sub.customOptions.length > 0
                                  ? ` (${sub.customOptions.length})`
                                  : ''}
                              </span>
                            </button>
                          </div>
                        </div>

                        {sub.rangeType === 'text' ? (
                          <input
                            type="text"
                            value={sub.textRefRange}
                            onChange={(e) => updateSub(idx, { textRefRange: e.target.value })}
                            placeholder="e.g., Negative (< 1.0 Index) or Non-Reactive"
                            className="w-full h-9 px-3 rounded-lg border border-[#e5e8e6] bg-white text-xs text-[#101f1a]"
                          />
                        ) : sub.genderRefType === 'GENDER_SPECIFIC' ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <input
                              type="text"
                              value={sub.refRangeMinMale}
                              onChange={(e) => updateSub(idx, { refRangeMinMale: e.target.value })}
                              placeholder="Male Min"
                              className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                            />
                            <input
                              type="text"
                              value={sub.refRangeMaxMale}
                              onChange={(e) => updateSub(idx, { refRangeMaxMale: e.target.value })}
                              placeholder="Male Max"
                              className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                            />
                            <input
                              type="text"
                              value={sub.refRangeMinFemale}
                              onChange={(e) => updateSub(idx, { refRangeMinFemale: e.target.value })}
                              placeholder="Female Min"
                              className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                            />
                            <input
                              type="text"
                              value={sub.refRangeMaxFemale}
                              onChange={(e) => updateSub(idx, { refRangeMaxFemale: e.target.value })}
                              placeholder="Female Max"
                              className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                            />
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2 max-w-md">
                            <input
                              type="text"
                              value={sub.refRangeMin}
                              onChange={(e) => updateSub(idx, { refRangeMin: e.target.value })}
                              placeholder="Normal Min"
                              className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                            />
                            <input
                              type="text"
                              value={sub.refRangeMax}
                              onChange={(e) => updateSub(idx, { refRangeMax: e.target.value })}
                              placeholder="Normal Max"
                              className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                            />
                          </div>
                        )}
                      </div>

                      {/* Nested Sub-Parameters Section */}
                      <div className="pl-3 sm:pl-5 border-l-2 border-[#185e48]/25 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#52635d]">
                            Nested Sub-Parameters ({sub.subTests?.length || 0})
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPickerTarget(idx)}
                              className="h-7 px-2.5 rounded border border-[#185e48]/30 bg-[#ecfdf5] text-[11px] font-semibold text-[#185e48] cursor-pointer"
                            >
                              + Pick Existing
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateSub(idx, {
                                  subTests: [...(sub.subTests || []), emptySubTest()],
                                })
                              }
                              className="h-7 px-2.5 rounded border border-[#e5e8e6] bg-[#f4f6f5] text-[11px] font-semibold text-[#101f1a] cursor-pointer"
                            >
                              + Sub-Parameter
                            </button>
                          </div>
                        </div>

                        {(sub.subTests || []).map((nested, nIdx) => (
                          <div
                            key={nested.id || `${idx}-${nIdx}`}
                            className="p-3 rounded-lg bg-[#fbfbfa] border border-[#e5e8e6] space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono font-bold text-[#185e48]">
                                {idx + 1}.{nIdx + 1} Sub-Parameter
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSub(idx, {
                                    subTests: (sub.subTests || []).filter((_, i) => i !== nIdx),
                                  })
                                }
                                className="text-red-500 hover:text-red-700 cursor-pointer"
                                title="Remove Sub-Parameter"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                              <input
                                type="text"
                                value={nested.name}
                                onChange={(e) => updateNestedSub(idx, nIdx, { name: e.target.value })}
                                placeholder="Sub-parameter name"
                                className="sm:col-span-4 h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                              />
                              <input
                                type="text"
                                value={nested.unit}
                                onChange={(e) => updateNestedSub(idx, nIdx, { unit: e.target.value })}
                                placeholder="Unit"
                                className="sm:col-span-2 h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                              />
                              <input
                                type="text"
                                value={nested.refRangeMin}
                                onChange={(e) => updateNestedSub(idx, nIdx, { refRangeMin: e.target.value })}
                                placeholder="Min"
                                className="sm:col-span-2 h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                              />
                              <input
                                type="text"
                                value={nested.refRangeMax}
                                onChange={(e) => updateNestedSub(idx, nIdx, { refRangeMax: e.target.value })}
                                placeholder="Max"
                                className="sm:col-span-2 h-8 px-2.5 rounded border border-[#e5e8e6] bg-white text-xs"
                              />
                              <div className="sm:col-span-2 flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => setAgeModalIdx({ idx, nestedIdx: nIdx })}
                                  className="flex-1 h-8 px-2 rounded border border-[#e5e8e6] bg-white text-[11px] font-semibold text-[#185e48] cursor-pointer"
                                  title="Age Ranges"
                                >
                                  Age ({nested.ageRanges?.length || 0})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setOptionsModalIdx({ idx, nestedIdx: nIdx })}
                                  className="flex-1 h-8 px-2 rounded border border-[#e5e8e6] bg-white text-[11px] font-semibold text-[#101f1a] cursor-pointer"
                                  title="Choices"
                                >
                                  Opts ({nested.customOptions?.length || 0})
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Global Sync / Price Propagation Controls */}
              <div className="p-4 rounded-xl bg-white border border-[#e5e8e6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#101f1a] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={propagateToLabs}
                    onChange={(e) => setPropagateToLabs(e.target.checked)}
                    className="h-4 w-4 accent-[#185e48]"
                  />
                  <span>Sync changes across all laboratories automatically</span>
                </label>

                {propagateToLabs && editingTest && (
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#52635d] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={overwritePrices}
                      onChange={(e) => setOverwritePrices(e.target.checked)}
                      className="h-4 w-4 accent-[#185e48]"
                    />
                    <span>Overwrite custom lab prices (default preserves each lab&apos;s pricing)</span>
                  </label>
                )}
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="px-4 sm:px-6 py-3.5 border-t border-[#e5e8e6] bg-white flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRichModalMode('interpretation')}
                  className={`h-9 px-3.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    isMeaningfulContent(interpretation)
                      ? 'border-[#185e48]/40 bg-[#ecfdf5] text-[#185e48]'
                      : 'border-[#e5e8e6] bg-[#f4f6f5] text-[#101f1a]'
                  }`}
                >
                  <FileText size={14} />
                  <span>
                    {isMeaningfulContent(interpretation)
                      ? 'Clinical Interpretation ✓'
                      : 'Add Clinical Interpretation'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="h-9 px-3.5 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#101f1a] hover:bg-[#f4f6f5] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye size={14} />
                  <span>Live Preview</span>
                </button>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="h-9 px-4 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#52635d] hover:text-[#101f1a] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-5 rounded-lg bg-[#185e48] text-white text-xs font-semibold hover:bg-[#134c3a] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Saving &amp; Syncing...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} />
                      <span>{editingTest ? 'Save & Sync Globally' : 'Create Master Test'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Nested Modals */}
      <AgeRangesModal
        open={ageModalIdx !== null}
        onClose={() => setAgeModalIdx(null)}
        initialRanges={activeAgeBands}
        onSave={(ranges) => {
          if (!ageModalIdx) return
          if (ageModalIdx.nestedIdx !== undefined) {
            updateNestedSub(ageModalIdx.idx, ageModalIdx.nestedIdx, { ageRanges: ranges })
          } else {
            updateSub(ageModalIdx.idx, { ageRanges: ranges })
          }
        }}
      />

      <CustomOptionsModal
        open={optionsModalIdx !== null}
        onClose={() => setOptionsModalIdx(null)}
        initialOptions={activeOptions}
        onSave={(opts) => {
          if (!optionsModalIdx) return
          if (optionsModalIdx.nestedIdx !== undefined) {
            updateNestedSub(optionsModalIdx.idx, optionsModalIdx.nestedIdx, { customOptions: opts })
          } else {
            updateSub(optionsModalIdx.idx, { customOptions: opts })
          }
        }}
      />

      <ExistingParameterPickerModal
        isOpen={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        tests={allTests}
        onImport={handleImportParameters}
      />

      <CatalogRichTextModal
        open={richModalMode !== null}
        onClose={() => setRichModalMode(null)}
        mode={richModalMode || 'interpretation'}
        testName={name || editingTest?.name || ''}
        value={richModalMode === 'custom_layout' ? customLayout : interpretation}
        isEditingExisting={Boolean(editingTest?.id)}
        onSave={async (html, instant) => {
          if (richModalMode === 'custom_layout') {
            setCustomLayout(html)
            if (instant && editingTest?.id && onInstantSaveCustomLayout) {
              await onInstantSaveCustomLayout(editingTest.id, html)
            }
          } else {
            setInterpretation(html)
            if (instant && editingTest?.id && onInstantSaveInterpretation) {
              await onInstantSaveInterpretation(editingTest.id, html)
            }
          }
        }}
        onAiGenerate={
          richModalMode === 'interpretation'
            ? () =>
                onGenerateAiInterpretation({
                  test_name: name || editingTest?.name || '',
                  category: resolvedCategory,
                  parameters: subTests.map((s) => ({
                    name: s.name,
                    unit: s.unit,
                    refRangeMin: s.refRangeMin,
                    refRangeMax: s.refRangeMax,
                  })),
                })
            : undefined
        }
      />

      <TestPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        test={previewDraftItem}
      />
    </>
  )
}
