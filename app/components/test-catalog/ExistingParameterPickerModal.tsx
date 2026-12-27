'use client'
import React, { useMemo, useState } from 'react'
import Search from '@icons-d2/react/icons/magnifier-linear'
import Plus from '@icons-d2/react/icons/add-linear'
import Check from '@icons-d2/react/icons/check-linear'
import Layers from '@icons-d2/react/icons/layers-linear'
import X from '@icons-d2/react/icons/close-linear'
import {
  MasterTestItem,
  SubTestState,
  buildExistingParametersCatalog,
} from '@/app/lib/test-catalog-types'

interface ExistingParameterPickerModalProps {
  isOpen: boolean
  onClose: () => void
  tests: MasterTestItem[]
  onImport: (items: SubTestState[]) => void
  title?: string
}

export function ExistingParameterPickerModal({
  isOpen,
  onClose,
  tests,
  onImport,
  title = 'Pick Preloaded / Existing Parameters',
}: ExistingParameterPickerModalProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [selectedKeys, setSelectedKeys] = useState<Record<string, boolean>>({})

  const catalog = useMemo(() => buildExistingParametersCatalog(tests), [tests])

  const categories = useMemo(() => {
    const cats = Array.from(new Set(catalog.map((c) => c.category))).sort()
    return ['ALL', ...cats]
  }, [catalog])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return catalog.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.sourceTestName.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q)
      )
    })
  }, [catalog, search, selectedCategory])

  if (!isOpen) return null

  const selectedItems = catalog.filter((item) => selectedKeys[item.key])

  const toggleItem = (key: string) => {
    setSelectedKeys((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleConfirm = () => {
    if (selectedItems.length === 0) return
    const imported = selectedItems.map((item) => JSON.parse(JSON.stringify(item.subTestState)))
    onImport(imported)
    setSelectedKeys({})
    setSearch('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl h-[85vh] bg-white rounded-xl border border-[#e5e8e6] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 px-6 border-b border-[#e5e8e6] flex items-center justify-between bg-white">
          <div>
            <h3 className="text-base font-bold text-[#101f1a] flex items-center gap-2">
              <Layers size={17} color="#185e48" />
              <span>{title}</span>
            </h3>
            <p className="text-xs text-[#52635d] mt-0.5">
              Select preloaded parameters with units, methods, and reference ranges pre-configured.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close parameter picker"
            className="h-8 w-8 rounded-full flex items-center justify-center text-[#52635d] bg-[#f4f6f5] border border-[#e5e8e6] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 border-b border-[#e5e8e6] bg-[#fbfbfa] flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search size={15} color="#52635d" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search parameter (e.g. Hemoglobin, Creatinine, TSH, Bilirubin)..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#e5e8e6] bg-white text-sm sm:text-xs text-[#101f1a] outline-none"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#101f1a]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'ALL' ? `All Departments (${catalog.length})` : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#fbfbfa]">
          {filtered.slice(0, 120).map((item) => {
            const isSelected = !!selectedKeys[item.key]
            return (
              <div
                key={item.key}
                onClick={() => toggleItem(item.key)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'border-[#185e48] bg-[#ecfdf5]/70'
                    : 'border-[#e5e8e6] bg-white hover:border-[#185e48]/40'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-[#101f1a]">{item.name}</span>
                    {item.unit && (
                      <span className="px-2 py-0.5 rounded bg-[#f4f6f5] font-mono text-[11px] text-[#52635d]">
                        {item.unit}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-[#ecfdf5] text-[#185e48] text-[11px] font-semibold">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#52635d] mt-1">
                    Ref: <span className="font-mono font-semibold text-[#101f1a]">{item.rangeSummary}</span>
                    {item.sourceTestName ? ` • From: ${item.sourceTestName}` : ''}
                  </div>
                </div>
                <div
                  className={`h-6 w-6 rounded-md border flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[#185e48] border-[#185e48] text-white'
                      : 'bg-white border-[#cbd5e1]'
                  }`}
                >
                  {isSelected && <Check size={14} />}
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="py-12 text-center text-xs text-[#52635d]">
              No matching parameters found.
            </div>
          )}
        </div>

        <div className="p-4 px-6 border-t border-[#e5e8e6] bg-[#f4f6f5] flex items-center justify-between">
          <span className="text-xs font-semibold text-[#52635d]">
            {selectedItems.length} parameter(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#52635d] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={selectedItems.length === 0}
              className="px-5 py-2 rounded-lg bg-[#185e48] text-xs font-bold text-white hover:bg-[#134e3b] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>Import Selected ({selectedItems.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
