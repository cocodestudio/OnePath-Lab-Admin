'use client'
import React, { useState, useEffect } from 'react'
import Calendar from '@icons-d2/react/icons/calendar-linear'
import Plus from '@icons-d2/react/icons/add-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import Trash2 from '@icons-d2/react/icons/trash-bin-trash-linear'
import X from '@icons-d2/react/icons/close-linear'
import { AgeRangeBand, DEFAULT_STANDARD_AGE_STAGES } from '@/app/lib/test-catalog-types'

interface AgeRangesModalProps {
  open: boolean
  onClose: () => void
  initialRanges: AgeRangeBand[]
  onSave: (ranges: AgeRangeBand[]) => void
}

export function AgeRangesModal({ open, onClose, initialRanges, onSave }: AgeRangesModalProps) {
  const [bands, setBands] = useState<AgeRangeBand[]>([])

  useEffect(() => {
    if (!open) return
    if (Array.isArray(initialRanges) && initialRanges.length > 0) {
      setBands(JSON.parse(JSON.stringify(initialRanges)))
    } else {
      setBands(JSON.parse(JSON.stringify(DEFAULT_STANDARD_AGE_STAGES)))
    }
  }, [open, initialRanges])

  if (!open) return null

  const addStage = () => {
    setBands((prev) => [
      ...prev,
      {
        id: String(Date.now() + Math.random()),
        stageName: 'Custom Stage',
        minAge: 0,
        maxAge: 100,
        ageUnit: 'years',
        gender: 'BOTH',
        rangeType: 'numeric',
        refMin: '',
        refMax: '',
      },
    ])
  }

  const addGenderPair = () => {
    const base = Date.now()
    setBands((prev) => [
      ...prev,
      {
        id: `${base}_m`,
        stageName: 'Adult Male',
        minAge: 13,
        maxAge: 100,
        ageUnit: 'years',
        gender: 'MALE',
        rangeType: 'numeric',
        refMin: '',
        refMax: '',
      },
      {
        id: `${base}_f`,
        stageName: 'Adult Female',
        minAge: 13,
        maxAge: 100,
        ageUnit: 'years',
        gender: 'FEMALE',
        rangeType: 'numeric',
        refMin: '',
        refMax: '',
      },
    ])
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl bg-white rounded-xl border border-[#e5e8e6] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 px-6 border-b border-[#e5e8e6] bg-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#101f1a] flex items-center gap-2">
              <Calendar size={17} color="#185e48" />
              <span>Age-Graded Reference Ranges (Newborn, Child, Adult, Senior)</span>
            </h3>
            <p className="text-xs text-[#52635d] mt-0.5">
              Standard age intervals pre-configured. Edit reference values or adjust age spans.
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

        <div className="p-6 space-y-4 overflow-y-auto text-xs bg-[#fbfbfa]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={addStage}
                className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#185e48] text-white hover:bg-[#134e3b] cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>+ Add Age Stage</span>
              </button>
              <button
                type="button"
                onClick={addGenderPair}
                className="px-3.5 py-2 rounded-lg text-xs font-bold border border-[#185e48]/30 bg-[#ecfdf5] text-[#185e48] hover:bg-[#d1fae5] cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>+ Add Male &amp; Female Pair</span>
              </button>
              <button
                type="button"
                onClick={() => setBands(JSON.parse(JSON.stringify(DEFAULT_STANDARD_AGE_STAGES)))}
                className="px-3.5 py-2 rounded-lg text-xs font-bold border border-[#e5e8e6] bg-white text-[#52635d] hover:bg-[#f4f6f5] cursor-pointer inline-flex items-center gap-1.5"
              >
                <Sparkles size={14} />
                <span>Reset Standard (6)</span>
              </button>
            </div>
            <span className="text-xs text-[#52635d] font-medium">{bands.length} Age Stages Active</span>
          </div>

          <div className="space-y-2.5">
            {bands.map((band, bIdx) => (
              <div key={band.id || bIdx} className="p-3.5 rounded-lg bg-white border border-[#e5e8e6]">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-3 space-y-1">
                    <label className="font-bold text-[11px] text-[#52635d] uppercase">Stage / Name</label>
                    <input
                      type="text"
                      value={band.stageName}
                      onChange={(e) => {
                        const updated = [...bands]
                        updated[bIdx] = { ...updated[bIdx], stageName: e.target.value }
                        setBands(updated)
                      }}
                      placeholder="e.g. Newborn"
                      className="w-full h-10 px-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] font-bold text-xs text-[#101f1a]"
                    />
                  </div>
                  <div className="sm:col-span-4 space-y-1">
                    <label className="font-bold text-[11px] text-[#52635d] uppercase">Age Span (From - To)</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        value={band.minAge}
                        onChange={(e) => {
                          const updated = [...bands]
                          updated[bIdx] = { ...updated[bIdx], minAge: Number(e.target.value) }
                          setBands(updated)
                        }}
                        className="w-16 h-10 px-2 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] font-mono text-center text-xs"
                      />
                      <span className="text-[#52635d] font-semibold">to</span>
                      <input
                        type="number"
                        min="0"
                        value={band.maxAge}
                        onChange={(e) => {
                          const updated = [...bands]
                          updated[bIdx] = { ...updated[bIdx], maxAge: Number(e.target.value) }
                          setBands(updated)
                        }}
                        className="w-16 h-10 px-2 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] font-mono text-center text-xs"
                      />
                      <select
                        value={band.ageUnit}
                        onChange={(e) => {
                          const updated = [...bands]
                          updated[bIdx] = { ...updated[bIdx], ageUnit: e.target.value as AgeRangeBand['ageUnit'] }
                          setBands(updated)
                        }}
                        className="h-10 px-2.5 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs font-semibold"
                      >
                        <option value="days">Days</option>
                        <option value="months">Months</option>
                        <option value="years">Years</option>
                      </select>
                    </div>
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-[11px] text-[#52635d] uppercase">Gender</label>
                    <select
                      value={band.gender}
                      onChange={(e) => {
                        const updated = [...bands]
                        updated[bIdx] = { ...updated[bIdx], gender: e.target.value as AgeRangeBand['gender'] }
                        setBands(updated)
                      }}
                      className="w-full h-10 px-2.5 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs font-medium"
                    >
                      <option value="BOTH">Both (M/F)</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-[11px] text-[#52635d] uppercase">Ref Range</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={band.refMin ?? ''}
                        onChange={(e) => {
                          const updated = [...bands]
                          updated[bIdx] = { ...updated[bIdx], refMin: e.target.value }
                          setBands(updated)
                        }}
                        placeholder="Min"
                        className="w-full h-10 px-2 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] font-mono text-xs text-center"
                      />
                      <span className="font-bold text-[#52635d]">-</span>
                      <input
                        type="text"
                        value={band.refMax ?? ''}
                        onChange={(e) => {
                          const updated = [...bands]
                          updated[bIdx] = { ...updated[bIdx], refMax: e.target.value }
                          setBands(updated)
                        }}
                        placeholder="Max"
                        className="w-full h-10 px-2 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] font-mono text-xs text-center"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-1 flex justify-end pt-3 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => setBands((prev) => prev.filter((_, i) => i !== bIdx))}
                      aria-label="Remove age interval"
                      className="p-2 rounded text-[#52635d] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addStage}
            className="w-full py-2.5 rounded-lg border border-dashed border-[#185e48]/40 bg-[#ecfdf5]/60 hover:bg-[#ecfdf5] text-[#185e48] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>+ Add Another Custom Age Stage (Days / Months / Years)</span>
          </button>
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
              onSave(bands)
              onClose()
            }}
            className="px-5 py-2 rounded-lg bg-[#185e48] text-xs font-bold text-white hover:bg-[#134e3b] cursor-pointer"
          >
            Save Age Intervals
          </button>
        </div>
      </div>
    </div>
  )
}
