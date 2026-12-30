'use client'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import FlaskConical from '@icons-d2/react/vadivam/icons/flask-conical'
import Search from '@icons-d2/react/icons/magnifier-linear'
import Plus from '@icons-d2/react/icons/add-linear'
import Eye from '@icons-d2/react/icons/eye-linear'
import Edit from '@icons-d2/react/icons/pen-new-square-linear'
import Trash2 from '@icons-d2/react/icons/trash-bin-trash-linear'
import ChevronDown from '@icons-d2/react/icons/alt-arrow-down-linear'
import ChevronUp from '@icons-d2/react/icons/alt-arrow-up-linear'
import ChevronLeft from '@icons-d2/react/icons/alt-arrow-left-linear'
import ChevronRight from '@icons-d2/react/icons/alt-arrow-right-linear'
import FileText from '@icons-d2/react/icons/file-text-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import AlertTriangle from '@icons-d2/react/icons/danger-triangle-linear'
import RefreshCw from '@icons-d2/react/icons/refresh-linear'
import Loader2 from '@icons-d2/react/vadivam/icons/loader-circle'
import { fetchAdminApi } from '@/app/lib/api'
import {
  MasterTestItem,
  getPaginationRange,
  isGenuineCustomEditorTest,
  isMeaningfulContent,
  sanitizeCatalogHtml,
} from '@/app/lib/test-catalog-types'
import { ConfirmDialog } from '@/app/components/confirm-dialog'
import {
  MasterTestFormModal,
  MasterTestSavePayload,
} from '@/app/components/test-catalog/MasterTestFormModal'
import { TestPreviewModal } from '@/app/components/test-catalog/TestPreviewModal'
import { CatalogRichTextModal } from '@/app/components/test-catalog/CatalogRichTextModal'

interface CategoryCountItem {
  name: string
  count: number
}

async function fetchAdminJson(endpoint: string, options: RequestInit = {}): Promise<any> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
  const response = await fetchAdminApi(endpoint, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('admin_token')
    window.location.href = '/'
    throw new Error('Admin session expired. Please log in again.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`)
  }
  return data
}

function formatCompactRefRange(sub: MasterTestItem): string {
  const ageRanges = sub.ageRanges ?? sub.age_ranges
  if (Array.isArray(ageRanges) && ageRanges.length > 0) {
    return `${ageRanges.length} Age Bands`
  }
  const rt = String(sub.rangeType || sub.range_type || 'numeric').toLowerCase()
  if (rt === 'text') return sub.textRefRange || sub.text_ref_range || '-'
  const gType = String(sub.genderRefType || sub.gender_ref_type || 'BOTH').toUpperCase()
  if (gType === 'GENDER_SPECIFIC') {
    const mMin = sub.refRangeMinMale ?? sub.ref_range_min_male ?? ''
    const mMax = sub.refRangeMaxMale ?? sub.ref_range_max_male ?? ''
    const fMin = sub.refRangeMinFemale ?? sub.ref_range_min_female ?? ''
    const fMax = sub.refRangeMaxFemale ?? sub.ref_range_max_female ?? ''
    return `M: ${mMin}-${mMax} | F: ${fMin}-${fMax}`
  }
  const min = sub.refRangeMin ?? sub.ref_range_min
  const max = sub.refRangeMax ?? sub.ref_range_max
  if (min !== null && min !== undefined && max !== null && max !== undefined) {
    return `${min} - ${max}`
  }
  return '-'
}

export default function AdminTestCatalogPage() {
  const [tests, setTests] = useState<MasterTestItem[]>([])
  const [pickerTests, setPickerTests] = useState<MasterTestItem[]>([])
  const [categoriesSummary, setCategoriesSummary] = useState<CategoryCountItem[]>([])
  const [totalMasterCount, setTotalMasterCount] = useState(0)
  const [filteredTotal, setFilteredTotal] = useState(0)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({})

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [lastPage, setLastPage] = useState(1)

  // Modals
  const [formOpen, setFormOpen] = useState(false)
  const [editingTest, setEditingTest] = useState<MasterTestItem | null>(null)
  const [previewTest, setPreviewTest] = useState<MasterTestItem | null>(null)
  const [interpTest, setInterpTest] = useState<MasterTestItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<MasterTestItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Debounce search input (350ms) to keep server queries snappy
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Sync with top header global search bar
  useEffect(() => {
    const onGlobalSearch = (e: any) => {
      setSearchInput(String(e?.detail ?? ''))
    }
    window.addEventListener('admin-global-search', onGlobalSearch)
    return () => window.removeEventListener('admin-global-search', onGlobalSearch)
  }, [])

  const loadMasterTests = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true)
      else setLoading(true)

      try {
        const params = new URLSearchParams({
          page: String(page),
          per_page: String(pageSize),
        })
        if (selectedCategory !== 'ALL') {
          params.set('category', selectedCategory)
        }
        if (debouncedSearch) {
          params.set('search', debouncedSearch)
        }

        const res = await fetchAdminJson(`/api/admin/master-tests?${params.toString()}`)
        const list = Array.isArray(res?.data) ? res.data : []
        const meta = res?.meta || {}
        const sumCats = Array.isArray(res?.summary?.categories) ? res.summary.categories : []

        setTests(list)
        setFilteredTotal(Number(meta.total ?? list.length))
        setLastPage(Math.max(1, Number(meta.last_page ?? 1)))
        setTotalMasterCount(Number(res?.summary?.total_tests ?? meta.total ?? list.length))
        setCategoriesSummary(sumCats)
        setBanner((prev) => (prev?.type === 'error' ? null : prev))
      } catch (err: any) {
        setBanner({
          type: 'error',
          text: err?.message || 'Failed to load Master Test Catalog.',
        })
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [page, pageSize, selectedCategory, debouncedSearch]
  )

  useEffect(() => {
    loadMasterTests(false)
  }, [loadMasterTests])

  const ensurePickerCatalogLoaded = useCallback(async () => {
    if (pickerTests.length > 0) return
    try {
      const res = await fetchAdminJson('/api/admin/master-tests?picker=1')
      if (Array.isArray(res?.data)) {
        setPickerTests(res.data)
      }
    } catch {
      // Fallback safely to currently visible tests page if picker endpoint fails
      setPickerTests(tests)
    }
  }, [pickerTests.length, tests])

  const openAddModal = () => {
    setEditingTest(null)
    setFormOpen(true)
    void ensurePickerCatalogLoaded()
  }

  const openEditModal = (t: MasterTestItem) => {
    setEditingTest(t)
    setFormOpen(true)
    void ensurePickerCatalogLoaded()
  }

  const toggleExpand = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleSaveMasterTest = async (payload: MasterTestSavePayload, editingId?: string) => {
    const url = editingId ? `/api/admin/master-tests/${editingId}` : '/api/admin/master-tests'
    const method = editingId ? 'PUT' : 'POST'
    const res = await fetchAdminJson(url, {
      method,
      body: JSON.stringify(payload),
    })

    setPickerTests([])
    await loadMasterTests(true)

    setBanner({
      type: 'success',
      text: res?.message || `Master test saved and propagated to ${res?.labs_synced ?? 0} labs.`,
    })
  }

  const handleInstantSaveInterpretation = async (testId: string, html: string) => {
    const res = await fetchAdminJson(`/api/admin/master-tests/${testId}`, {
      method: 'PUT',
      body: JSON.stringify({
        interpretation: html,
        propagate_to_labs: true,
      }),
    })
    if (res?.data) {
      setTests((prev) => prev.map((item) => (item.id === testId ? res.data : item)))
    }
    setBanner({
      type: 'success',
      text: res?.message || `Clinical interpretation updated & synced to ${res?.labs_synced ?? 0} labs.`,
    })
  }

  const handleInstantSaveCustomLayout = async (testId: string, html: string) => {
    const res = await fetchAdminJson(`/api/admin/master-tests/${testId}`, {
      method: 'PUT',
      body: JSON.stringify({
        custom_layout: html,
        field_type: 'Custom Editor',
        propagate_to_labs: true,
      }),
    })
    if (res?.data) {
      setTests((prev) => prev.map((item) => (item.id === testId ? res.data : item)))
    }
    setBanner({
      type: 'success',
      text: res?.message || `Custom report layout updated & synced to ${res?.labs_synced ?? 0} labs.`,
    })
  }

  const handleGenerateAiInterpretation = async (params: {
    test_name: string
    category: string
    parameters: any[]
  }): Promise<string | null> => {
    try {
      const res = await fetchAdminJson('/api/admin/master-tests/ai-generate-interpretation', {
        method: 'POST',
        body: JSON.stringify(params),
      })
      return res?.interpretation || null
    } catch (err: any) {
      setBanner({
        type: 'error',
        text: err?.message || 'AI interpretation generation failed.',
      })
      return null
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetchAdminJson(`/api/admin/master-tests/${deleteTarget.id}`, {
        method: 'DELETE',
      })
      setPickerTests([])
      setDeleteTarget(null)
      await loadMasterTests(true)
      setBanner({
        type: 'success',
        text: res?.message || 'Master test removed and synced across all laboratories.',
      })
    } catch (err: any) {
      setBanner({
        type: 'error',
        text: err?.message || 'Failed to delete master test.',
      })
    } finally {
      setDeleting(false)
    }
  }

  const safePage = Math.min(page, lastPage)
  const rangeStart = filteredTotal === 0 ? 0 : (safePage - 1) * pageSize + 1
  const rangeEnd = Math.min(safePage * pageSize, filteredTotal)

  const extraCategories = useMemo(
    () => categoriesSummary.map((c) => c.name),
    [categoriesSummary]
  )

  return (
    <div className="w-full max-w-full min-w-0 space-y-5">
      {/* Responsive Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <span className="h-10 w-10 rounded-lg bg-[#ecfdf5] border border-[#185e48]/20 flex items-center justify-center text-[#185e48] shrink-0 mt-0.5">
            <FlaskConical size={20} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#101f1a] tracking-tight break-words">
              Global Test Catalog Master
            </h1>
            <p className="text-xs sm:text-sm text-[#52635d] mt-0.5 leading-relaxed">
              Centrally manage diagnostic tests, parameters, biological ranges &amp; interpretations synced across all laboratories.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={() => loadMasterTests(true)}
            disabled={refreshing}
            className="h-10 px-4 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#101f1a] hover:bg-[#f4f6f5] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="h-10 px-4 rounded-lg bg-[#185e48] text-white text-xs font-semibold hover:bg-[#134c3a] inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            <Plus size={15} />
            <span>Add Master Test</span>
          </button>
        </div>
      </div>

      {/* Status Banner */}
      {banner && (
        <div
          className={`px-4 py-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold ${
            banner.type === 'success'
              ? 'bg-[#ecfdf5] border-[#185e48]/25 text-[#185e48]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span className="flex items-start sm:items-center gap-2 min-w-0">
            {banner.type === 'success' ? (
              <CheckCircle2 size={15} className="shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertTriangle size={15} className="shrink-0 mt-0.5 sm:mt-0" />
            )}
            <span className="break-words">{banner.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs underline cursor-pointer shrink-0 self-end sm:self-auto"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search, Department Select & Quick Category Strip */}
      <div className="bg-white rounded-xl border border-[#e5e8e6] p-3.5 sm:p-4 space-y-3.5 min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-6 min-w-0">
            <Search
              size={15}
              color="#52635d"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search test name, code, parameter, or department..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm sm:text-xs font-medium text-[#101f1a] focus:outline-none focus:border-[#185e48] focus:bg-white transition-colors"
            />
          </div>

          <div className="lg:col-span-4 min-w-0">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by department"
              className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm sm:text-xs font-semibold text-[#101f1a] focus:outline-none focus:border-[#185e48]"
            >
              <option value="ALL">All Departments ({totalMasterCount})</option>
              {categoriesSummary.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 min-w-0">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              aria-label="Rows per page"
              className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-sm sm:text-xs font-semibold text-[#101f1a] focus:outline-none focus:border-[#185e48]"
            >
              {[15, 25, 50, 100, 250, 500, 3000].map((size) => (
                <option key={size} value={size}>
                  {size >= 3000 ? 'All Tests' : `${size} / page`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Horizontally scrollable Category Filter Pills */}
        {categoriesSummary.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto py-0.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL')
                setPage(1)
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border cursor-pointer transition-colors shrink-0 ${
                selectedCategory === 'ALL'
                  ? 'bg-[#185e48] text-white border-[#185e48]'
                  : 'bg-[#f4f6f5] text-[#52635d] border-[#e5e8e6] hover:text-[#101f1a]'
              }`}
            >
              All ({totalMasterCount})
            </button>
            {categoriesSummary.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.name)
                  setPage(1)
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border cursor-pointer transition-colors shrink-0 ${
                  selectedCategory === cat.name
                    ? 'bg-[#185e48] text-white border-[#185e48]'
                    : 'bg-[#f4f6f5] text-[#52635d] border-[#e5e8e6] hover:text-[#101f1a]'
                }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Catalog Table (Desktop lg+) + Responsive Cards (Mobile & Tablet <lg) */}
      <div className="bg-white rounded-xl border border-[#e5e8e6] overflow-hidden min-w-0">
        {loading ? (
          <div className="p-14 text-center space-y-2.5 text-[#52635d]">
            <Loader2 size={24} className="animate-spin mx-auto text-[#185e48]" />
            <p className="text-xs font-semibold">Loading Global Master Test Catalog...</p>
          </div>
        ) : tests.length === 0 ? (
          <div className="p-12 sm:p-14 text-center space-y-2">
            <p className="text-sm font-bold text-[#101f1a]">No master tests match your filter</p>
            <p className="text-xs text-[#52635d]">
              Try adjusting your search query, choosing another department, or adding a new global test.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table (1024px+) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f4f6f5] border-b border-[#e5e8e6] text-[11px] font-bold uppercase tracking-wider text-[#52635d]">
                    <th className="py-3 px-4">Test Name &amp; Structure</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Base MRP</th>
                    <th className="py-3 px-3 text-center">Interpretation</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e8e6] text-xs">
                  {tests.map((t) => {
                    const subs = Array.isArray(t.subTests)
                      ? t.subTests
                      : Array.isArray(t.sub_tests)
                        ? t.sub_tests
                        : []
                    const isExpanded = Boolean(expandedRows[t.id])
                    const hasInterp = isMeaningfulContent(t.interpretation)
                    const isCustomEditor = isGenuineCustomEditorTest(t)

                    return (
                      <React.Fragment key={t.id}>
                        <tr className="hover:bg-[#fbfbfa] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-start gap-2.5">
                              <button
                                type="button"
                                onClick={() => toggleExpand(t.id)}
                                aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                                className="mt-0.5 h-6 w-6 rounded border border-[#e5e8e6] bg-[#f4f6f5] flex items-center justify-center text-[#52635d] hover:text-[#101f1a] cursor-pointer shrink-0"
                              >
                                {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                              </button>
                              <div className="min-w-0">
                                <p className="font-bold text-[#101f1a] text-[13px] leading-snug">{t.name}</p>
                                <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[#52635d]">
                                  {(t.testCode || t.test_code) && (
                                    <span className="font-mono bg-[#f4f6f5] px-1.5 py-0.5 rounded border border-[#e5e8e6]">
                                      {t.testCode || t.test_code}
                                    </span>
                                  )}
                                  <span>
                                    {isCustomEditor
                                      ? 'Custom Rich Table Layout'
                                      : subs.length > 0
                                        ? `${subs.length} parameters`
                                        : t.unit
                                          ? `Unit: ${t.unit}`
                                          : 'Single parameter'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#185e48] font-semibold text-[11px] whitespace-nowrap">
                              {t.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-[11px] text-[#52635d] whitespace-nowrap">
                            {isCustomEditor ? 'CUSTOM TABLE' : t.type || (subs.length > 1 ? 'PROFILE' : 'SINGLE')}
                          </td>
                          <td className="py-3.5 px-3 font-mono font-bold text-[#101f1a] whitespace-nowrap">
                            ₹{Number(t.price || 0).toFixed(0)}
                          </td>
                          <td className="py-3.5 px-3 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setInterpTest(t)}
                              className={`h-7 px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer border ${
                                hasInterp
                                  ? 'bg-[#ecfdf5] border-[#185e48]/30 text-[#185e48]'
                                  : 'bg-[#f4f6f5] border-[#e5e8e6] text-[#52635d] hover:text-[#101f1a]'
                              }`}
                            >
                              <FileText size={11} />
                              <span>{hasInterp ? 'Interp ✓' : '+ Interp'}</span>
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewTest(t)}
                                title="Preview Format"
                                className="h-8 w-8 rounded-lg border border-[#e5e8e6] bg-white hover:bg-[#f4f6f5] inline-flex items-center justify-center text-[#52635d] hover:text-[#101f1a] cursor-pointer"
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(t)}
                                title="Edit Test & Sync Globally"
                                className="h-8 px-2.5 rounded-lg border border-[#185e48]/30 bg-[#ecfdf5] hover:bg-[#d1fae5] inline-flex items-center gap-1 text-[11px] font-semibold text-[#185e48] cursor-pointer"
                              >
                                <Edit size={13} />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(t)}
                                title="Delete Master Test"
                                className="h-8 w-8 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 inline-flex items-center justify-center text-red-600 cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable Parameters & Interpretation Drawer Row */}
                        {isExpanded && (
                          <tr className="bg-[#fbfbfa]">
                            <td colSpan={6} className="px-6 py-4 space-y-3 border-t border-[#e5e8e6]">
                              {subs.length > 0 && (
                                <div className="rounded-lg border border-[#e5e8e6] bg-white overflow-hidden">
                                  <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                      <tr className="bg-[#f4f6f5] border-b border-[#e5e8e6] text-[10px] font-bold uppercase text-[#52635d]">
                                        <th className="py-2 px-3">Parameter</th>
                                        <th className="py-2 px-3">Unit</th>
                                        <th className="py-2 px-3">Reference Range</th>
                                        <th className="py-2 px-3">Method</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#e5e8e6]">
                                      {subs.map((sub, sIdx) => {
                                        const nested = Array.isArray(sub.subTests)
                                          ? sub.subTests
                                          : Array.isArray(sub.sub_tests)
                                            ? sub.sub_tests
                                            : []
                                        return (
                                          <React.Fragment key={sub.id || sIdx}>
                                            <tr>
                                              <td className="py-2 px-3 font-semibold text-[#101f1a]">{sub.name}</td>
                                              <td className="py-2 px-3 text-[#52635d]">{sub.unit || '-'}</td>
                                              <td className="py-2 px-3 font-mono text-[11px]">{formatCompactRefRange(sub)}</td>
                                              <td className="py-2 px-3 text-[#52635d]">{sub.method || '-'}</td>
                                            </tr>
                                            {nested.map((ss, nIdx) => (
                                              <tr key={ss.id || `${sIdx}-${nIdx}`} className="bg-[#fbfbfa]">
                                                <td className="py-1.5 px-3 pl-7 text-[#52635d]">
                                                  &bull; <span className="text-[#101f1a] font-medium">{ss.name}</span>
                                                </td>
                                                <td className="py-1.5 px-3 text-[#52635d]">{ss.unit || '-'}</td>
                                                <td className="py-1.5 px-3 font-mono text-[11px]">{formatCompactRefRange(ss)}</td>
                                                <td className="py-1.5 px-3 text-[#52635d]">{ss.method || '-'}</td>
                                              </tr>
                                            ))}
                                          </React.Fragment>
                                        )
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}

                              {hasInterp && (
                                <div className="p-3.5 rounded-lg border border-[#e5e8e6] bg-white">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#185e48] mb-1.5">
                                    Clinical Interpretation
                                  </p>
                                  <div
                                    className="prose prose-xs max-w-none text-xs text-[#52635d]"
                                    dangerouslySetInnerHTML={{ __html: sanitizeCatalogHtml(t.interpretation || '') }}
                                  />
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile (1-col) & Tablet (2-col) Responsive Card Grid (<1024px) */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3 p-3 sm:p-4 bg-[#fbfbfa]">
              {tests.map((t) => {
                const subs = Array.isArray(t.subTests)
                  ? t.subTests
                  : Array.isArray(t.sub_tests)
                    ? t.sub_tests
                    : []
                const hasInterp = isMeaningfulContent(t.interpretation)
                const isExpanded = Boolean(expandedRows[t.id])
                const isCustomEditor = isGenuineCustomEditorTest(t)

                return (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[#e5e8e6] bg-white p-4 flex flex-col justify-between gap-3 shadow-2xs min-w-0"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#101f1a] leading-snug break-words">
                            {t.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px]">
                            <span className="px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#185e48] font-semibold">
                              {t.category}
                            </span>
                            {(t.testCode || t.test_code) && (
                              <span className="font-mono bg-[#f4f6f5] px-1.5 py-0.5 rounded border border-[#e5e8e6] text-[#52635d]">
                                {t.testCode || t.test_code}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-sm text-[#101f1a] shrink-0">
                          ₹{Number(t.price || 0).toFixed(0)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#52635d]">
                        <span>
                          {isCustomEditor
                            ? 'Custom Rich Table'
                            : subs.length > 0
                              ? `${subs.length} diagnostic parameters`
                              : t.unit
                                ? `Single · Unit: ${t.unit}`
                                : 'Single parameter'}
                        </span>
                        {(subs.length > 0 || hasInterp) && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(t.id)}
                            className="inline-flex items-center gap-1 font-semibold text-[#185e48] cursor-pointer py-1"
                          >
                            <span>{isExpanded ? 'Hide Details' : 'View Params'}</span>
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                        )}
                      </div>

                      {isExpanded && (
                        <div className="p-2.5 rounded-lg bg-[#fbfbfa] border border-[#e5e8e6] space-y-2 text-xs">
                          {subs.length > 0 && (
                            <div className="space-y-1.5">
                              {subs.slice(0, 8).map((sub, sIdx) => (
                                <div key={sub.id || sIdx} className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="font-medium text-[#101f1a] truncate">{sub.name}</span>
                                  <span className="font-mono text-[#52635d] shrink-0">
                                    {formatCompactRefRange(sub)} {sub.unit || ''}
                                  </span>
                                </div>
                              ))}
                              {subs.length > 8 && (
                                <p className="text-[11px] text-[#52635d]">
                                  + {subs.length - 8} more parameters (click Preview or Edit)
                                </p>
                              )}
                            </div>
                          )}
                          {hasInterp && (
                            <p className="text-[11px] font-semibold text-[#185e48]">
                              ✓ Clinical interpretation attached
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-2 border-t border-[#e5e8e6]">
                      <button
                        type="button"
                        onClick={() => setInterpTest(t)}
                        className="h-9 px-2.5 rounded-lg border border-[#e5e8e6] bg-[#f4f6f5] text-[11px] font-semibold text-[#185e48] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <FileText size={12} />
                        <span>{hasInterp ? 'Interp ✓' : '+ Interp'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTest(t)}
                        className="h-9 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-[11px] font-semibold text-[#101f1a] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye size={12} />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(t)}
                        className="h-9 px-3 rounded-lg bg-[#185e48] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Edit size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(t)}
                        className="h-9 px-2.5 rounded-lg border border-red-200 bg-red-50 text-[11px] font-semibold text-red-600 inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Responsive Pagination Footer */}
            <div className="px-4 py-3.5 border-t border-[#e5e8e6] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#52635d] text-center sm:text-left">
                Showing <strong className="text-[#101f1a]">{rangeStart}–{rangeEnd}</strong> of{' '}
                <strong className="text-[#101f1a]">{filteredTotal}</strong> master tests
              </p>
              <div className="flex items-center justify-center sm:justify-end gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  aria-label="Previous page"
                  className="h-9 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs text-[#52635d] disabled:opacity-40 cursor-pointer inline-flex items-center justify-center"
                >
                  <ChevronLeft size={14} />
                </button>
                {getPaginationRange(safePage, lastPage).map((item, i) =>
                  typeof item === 'number' ? (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      className={`h-9 min-w-[34px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        safePage === item
                          ? 'bg-[#185e48] text-white border-[#185e48]'
                          : 'bg-white text-[#52635d] border-[#e5e8e6] hover:text-[#101f1a]'
                      }`}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={`ellipsis-${i}`} className="px-1.5 text-xs text-[#52635d]">
                      ...
                    </span>
                  )
                )}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                  disabled={safePage >= lastPage}
                  aria-label="Next page"
                  className="h-9 px-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs text-[#52635d] disabled:opacity-40 cursor-pointer inline-flex items-center justify-center"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Master Test Modal */}
      <MasterTestFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingTest(null)
        }}
        editingTest={editingTest}
        allTests={pickerTests.length > 0 ? pickerTests : tests}
        onSave={handleSaveMasterTest}
        onInstantSaveInterpretation={handleInstantSaveInterpretation}
        onInstantSaveCustomLayout={handleInstantSaveCustomLayout}
        onGenerateAiInterpretation={handleGenerateAiInterpretation}
        extraCategories={extraCategories}
      />

      {/* Quick Interpretation Modal from Table Row */}
      <CatalogRichTextModal
        open={interpTest !== null}
        onClose={() => setInterpTest(null)}
        mode="interpretation"
        testName={interpTest?.name || ''}
        value={interpTest?.interpretation || ''}
        isEditingExisting
        onSave={async (html) => {
          if (interpTest?.id) {
            await handleInstantSaveInterpretation(interpTest.id, html)
          }
        }}
        onAiGenerate={
          interpTest
            ? () =>
                handleGenerateAiInterpretation({
                  test_name: interpTest.name,
                  category: interpTest.category,
                  parameters: (interpTest.subTests || interpTest.sub_tests || []).map((s) => ({
                    name: s.name,
                    unit: s.unit,
                    refRangeMin: s.refRangeMin ?? s.ref_range_min,
                    refRangeMax: s.refRangeMax ?? s.ref_range_max,
                  })),
                })
            : undefined
        }
      />

      {/* Preview Modal */}
      <TestPreviewModal
        open={previewTest !== null}
        onClose={() => setPreviewTest(null)}
        test={previewTest}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Master Test Globally?"
        message={`Deleting "${deleteTarget?.name || ''}" removes it from the Master Catalog and propagates across all laboratories. Labs with historical patient reports referencing this test will automatically keep it hidden without losing any signed reports.`}
        confirmLabel="Delete & Sync"
        variant="danger"
        isBusy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  )
}
