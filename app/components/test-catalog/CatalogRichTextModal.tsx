'use client'
import React, { useState, useEffect } from 'react'
import FileText from '@icons-d2/react/icons/file-text-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import X from '@icons-d2/react/icons/close-linear'
import Loader2 from '@icons-d2/react/vadivam/icons/loader-circle'
import { CatalogTipTapEditor } from './CatalogTipTapEditor'

interface CatalogRichTextModalProps {
  open: boolean
  onClose: () => void
  mode: 'interpretation' | 'custom_layout'
  testName: string
  value: string
  onSave: (html: string, instantPersist?: boolean) => Promise<void> | void
  onAiGenerate?: () => Promise<string | null>
  isEditingExisting?: boolean
}

export function CatalogRichTextModal({
  open,
  onClose,
  mode,
  testName,
  value,
  onSave,
  onAiGenerate,
  isEditingExisting = false,
}: CatalogRichTextModalProps) {
  const [draft, setDraft] = useState(value || '')
  const [generatingAi, setGeneratingAi] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setDraft(value || '')
  }, [open, value])

  if (!open) return null

  const isInterp = mode === 'interpretation'

  const handleAiClick = async () => {
    if (!onAiGenerate || generatingAi) return
    setGeneratingAi(true)
    try {
      const generated = await onAiGenerate()
      if (generated) setDraft(generated)
    } finally {
      setGeneratingAi(false)
    }
  }

  const handleDone = async () => {
    setSaving(true)
    try {
      await onSave(draft, isEditingExisting)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full h-[100dvh] sm:h-[88vh] sm:max-w-6xl bg-white sm:rounded-xl border border-[#e5e8e6] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#e5e8e6] bg-white flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#101f1a] flex items-center gap-2 truncate">
              <FileText size={16} color="#185e48" />
              <span className="truncate">
                {isInterp
                  ? `Clinical Interpretation: ${testName || 'Main Test'}`
                  : `Custom Table & Report Layout: ${testName || 'Test'}`}
              </span>
            </h3>
            <p className="text-xs text-[#52635d] hidden sm:block mt-0.5">
              {isInterp
                ? 'Diagnostic guidelines, biological reference intervals, and pathological interpretation synced to all labs.'
                : 'Design or customize the result entry table, antibiotic sensitivity grid, or clinical format.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-9 w-9 rounded-full flex items-center justify-center text-[#52635d] hover:text-[#101f1a] bg-[#f4f6f5] border border-[#e5e8e6] cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-6 flex-1 overflow-y-auto bg-[#fbfbfa]">
          <div className="space-y-2">
            <label className="font-bold text-xs text-[#101f1a] block">
              {isInterp
                ? 'Diagnostic Significance & Pathological Guidelines:'
                : 'Report Table & Content Template:'}
            </label>
            <CatalogTipTapEditor
              value={draft}
              onChange={setDraft}
            />
          </div>
        </div>

        <div className="px-4 sm:px-6 py-3.5 border-t border-[#e5e8e6] bg-[#f4f6f5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          <span className="text-[11px] text-[#52635d] hidden sm:inline">
            {isInterp
              ? 'Clinical interpretation updates reflect automatically across all assigned labs.'
              : 'Layout changes are saved permanently to this master test template.'}
          </span>
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-2">
            {isInterp && onAiGenerate && (
              <button
                type="button"
                onClick={handleAiClick}
                disabled={generatingAi || saving}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {generatingAi ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                <span>{generatingAi ? 'Generating...' : 'AI Generate Interpretation'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#e5e8e6] bg-white text-xs font-semibold text-[#52635d] hover:bg-[#f4f6f5] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDone}
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#185e48] hover:bg-[#134e3b] text-xs font-bold text-white cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : isInterp ? 'Done / Save Interpretation' : 'Done / Save Layout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
