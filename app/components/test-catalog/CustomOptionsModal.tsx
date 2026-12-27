'use client'
import React, { useState, useEffect } from 'react'
import Sliders from '@icons-d2/react/icons/tuning-2-linear'
import X from '@icons-d2/react/icons/close-linear'
import { QUICK_OPTION_PRESETS } from '@/app/lib/test-catalog-types'

interface CustomOptionsModalProps {
  open: boolean
  onClose: () => void
  initialOptions: string[]
  onSave: (options: string[]) => void
}

export function CustomOptionsModal({ open, onClose, initialOptions, onSave }: CustomOptionsModalProps) {
  const [options, setOptions] = useState<string[]>([])
  const [newOption, setNewOption] = useState('')

  useEffect(() => {
    if (!open) return
    setOptions([...(initialOptions || [])])
    setNewOption('')
  }, [open, initialOptions])

  if (!open) return null

  const handleAddOption = () => {
    const trimmed = newOption.trim()
    if (!trimmed || options.includes(trimmed)) return
    setOptions((prev) => [...prev, trimmed])
    setNewOption('')
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl bg-white rounded-xl border border-[#e5e8e6] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 px-6 border-b border-[#e5e8e6] bg-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#101f1a] flex items-center gap-2">
              <Sliders size={17} color="#185e48" />
              <span>Configure Qualitative Dropdown Options</span>
            </h3>
            <p className="text-xs text-[#52635d] mt-0.5">
              Select pre-built clinical choice sets or define custom qualitative values.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-8 w-8 rounded-full flex items-center justify-center text-[#52635d] hover:text-[#101f1a] bg-[#f4f6f5] border border-[#e5e8e6] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 overflow-y-auto">
          <div className="md:col-span-6 space-y-3 md:border-r md:border-[#e5e8e6] md:pr-4">
            <p className="font-bold text-xs text-[#101f1a] uppercase tracking-wider">
              Quick Clinical Preset Packs
            </p>
            <div className="space-y-2">
              {QUICK_OPTION_PRESETS.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setOptions([...p.options])}
                  className="p-3 rounded-lg border border-[#e5e8e6] bg-white hover:border-[#185e48] hover:bg-[#ecfdf5]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#101f1a]">{p.title}</span>
                    <span className="text-[11px] font-bold text-[#185e48]">Apply &rarr;</span>
                  </div>
                  <p className="text-[11px] text-[#52635d] mt-0.5">{p.desc}</p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {p.options.map((opt) => (
                      <span key={opt} className="px-2 py-0.5 rounded bg-[#f4f6f5] text-[11px] font-mono text-[#52635d]">
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 space-y-4">
            <div>
              <p className="font-bold text-xs text-[#101f1a] uppercase tracking-wider">
                Active Options List ({options.length})
              </p>
              <p className="text-xs text-[#52635d]">
                Displayed as a dropdown during laboratory result entry.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddOption()
                  }
                }}
                placeholder="Type new option (e.g. 2+ (100 mg/dL))..."
                className="flex-1 h-10 px-3.5 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs font-medium text-[#101f1a] outline-none"
              />
              <button
                type="button"
                onClick={handleAddOption}
                className="rounded-lg px-4 h-10 bg-[#185e48] text-xs font-bold text-white hover:bg-[#134e3b] cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="min-h-[140px] p-3 rounded-lg bg-[#fbfbfa] border border-[#e5e8e6] flex flex-wrap gap-1.5 items-start content-start">
              {options.length === 0 ? (
                <p className="text-xs text-[#52635d] italic m-auto">
                  No options added yet. Click a preset pack or type above.
                </p>
              ) : (
                options.map((opt, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#e5e8e6] text-xs font-semibold text-[#101f1a]"
                  >
                    <span>{opt}</span>
                    <button
                      type="button"
                      onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${opt}`}
                      className="text-[#52635d] hover:text-red-600 text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="p-4 px-6 border-t border-[#e5e8e6] bg-[#f4f6f5] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#52635d] hover:bg-[#fbfbfa] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(options)
              onClose()
            }}
            className="px-5 py-2 rounded-lg bg-[#185e48] text-xs font-bold text-white hover:bg-[#134e3b] cursor-pointer"
          >
            Save Options
          </button>
        </div>
      </div>
    </div>
  )
}
