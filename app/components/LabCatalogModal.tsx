'use client'
import React, { useState, useEffect, useMemo } from 'react'
import X from '@icons-d2/react/icons/close-circle-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import SlidersHorizontal from '@icons-d2/react/icons/tuning-2-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import { getAdminApiBaseUrl } from '@/app/lib/api'

interface CategoryInfo {
  name: string
  count: number
  group: string
}

interface PresetInfo {
  key: string
  label: string
  description: string
  categories: string[] | null
}

interface LabCatalogModalProps {
  lab: any | null
  onClose: () => void
  onSaved: (updated: { lab_id: string; catalog_profile: string; allowed_test_categories: string[] | null }) => void
}

export function LabCatalogModal({ lab, onClose, onSaved }: LabCatalogModalProps) {
  const [presets, setPresets] = useState<Record<string, PresetInfo>>({})
  const [categories, setCategories] = useState<CategoryInfo[]>([])
  const [totalTests, setTotalTests] = useState<number>(2603)
  const [isLoadingMeta, setIsLoadingMeta] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [selectedProfile, setSelectedProfile] = useState<string>('FULL_CATALOG')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [catSearch, setCatSearch] = useState<string>('')

  useEffect(() => {
    if (!lab) return
    const currentProfile = (lab.catalog_profile || lab.lab?.catalog_profile || 'FULL_CATALOG').toUpperCase()
    const currentCats = lab.allowed_test_categories || lab.lab?.allowed_test_categories || null
    setSelectedProfile(currentProfile)
    setSelectedCategories(Array.isArray(currentCats) ? currentCats : [])
    setCatSearch('')

    const fetchPresets = async () => {
      setIsLoadingMeta(true)
      try {
        const token = localStorage.getItem('admin_token')
        const baseUrl = getAdminApiBaseUrl()
        const res = await fetch(`${baseUrl}/api/admin/catalog-presets`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        })
        if (res.ok) {
          const data = await res.json()
          if (data?.presets) setPresets(data.presets)
          if (data?.summary?.categories) setCategories(data.summary.categories)
          if (data?.summary?.total_tests) setTotalTests(data.summary.total_tests)
        }
      } catch (err) {
        console.error('Error loading catalog presets:', err)
      } finally {
        setIsLoadingMeta(false)
      }
    }
    fetchPresets()
  }, [lab])

  const handleSelectProfile = (profileKey: string) => {
    setSelectedProfile(profileKey)
    if (profileKey === 'FULL_CATALOG') {
      setSelectedCategories([])
    } else if (presets[profileKey]?.categories) {
      setSelectedCategories(presets[profileKey].categories || [])
    }
  }

  const toggleCategory = (catName: string) => {
    setSelectedProfile('CUSTOM')
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    )
  }

  const selectGroup = (groupName: string) => {
    setSelectedProfile('CUSTOM')
    const groupCats = categories.filter((c) => c.group === groupName).map((c) => c.name)
    setSelectedCategories((prev) => Array.from(new Set([...prev, ...groupCats])))
  }

  const clearSelection = () => {
    setSelectedProfile('CUSTOM')
    setSelectedCategories([])
  }

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase()
    if (!q) return categories
    return categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    )
  }, [categories, catSearch])

  const activeTestsEstimate = useMemo(() => {
    if (selectedProfile === 'FULL_CATALOG') return totalTests
    const set = new Set(selectedCategories.map((c) => c.toLowerCase()))
    return categories.reduce((sum, c) => (set.has(c.name.toLowerCase()) ? sum + c.count : sum), 0)
  }, [selectedProfile, selectedCategories, categories, totalTests])

  if (!lab) return null

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedProfile === 'CUSTOM' && selectedCategories.length === 0) {
      alert('Please select at least one test department/category for Custom mode.')
      return
    }

    setIsSaving(true)
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()
      const res = await fetch(`${baseUrl}/api/admin/update-lab-catalog`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: lab.id,
          lab_id: lab.lab_id || lab.lab?.id,
          catalog_profile: selectedProfile,
          allowed_test_categories: selectedProfile === 'CUSTOM' ? selectedCategories : null,
        }),
      })
      const data = await res.json()
      if (res.ok && data.status === 'success') {
        const syncedMsg = Number(data.synced_count || 0) > 0
          ? ` ${data.synced_count} missing tests were automatically synced to the lab.`
          : ' Lab test catalog is automatically up to date.'
        alert((data.message || 'Lab test departments updated!') + syncedMsg)
        onSaved({
          lab_id: data.lab_id || String(lab.lab_id || lab.lab?.id),
          catalog_profile: data.catalog_profile,
          allowed_test_categories: data.allowed_test_categories ?? null,
        })
        onClose()
      } else {
        alert(data.message || 'Failed to update lab catalog settings.')
      }
    } catch (err) {
      console.error('Failed to save lab catalog:', err)
      alert('Network error updating lab test catalog.')
    } finally {
      setIsSaving(false)
    }
  }

  const presetCards = [
    {
      key: 'PATHOLOGY_ONLY',
      title: 'Pathology Only',
      subtitle: 'Hematology, Biochemistry, Serology, Micro, Clinical Path (~678 tests)',
      badge: 'Ultra-Fast',
      color: '#059669',
      bg: '#ecfdf5',
      border: '#a7f3d0',
    },
    {
      key: 'PATHOLOGY_RADIOLOGY',
      title: 'Pathology + Radiology',
      subtitle: 'All Core Pathology + X-Ray, USG, CT, MRI & ECG (~1,146 tests)',
      badge: 'Diagnostic Centre',
      color: '#185e48',
      bg: '#ecfdf5',
      border: '#a7f3d0',
    },
    {
      key: 'FULL_CATALOG',
      title: 'Full Hospital Catalog',
      subtitle: `All ${totalTests.toLocaleString()} tests (Pathology, Radiology, Surgery, Specialties)`,
      badge: 'Default / All',
      color: '#475569',
      bg: '#f8fafc',
      border: '#cbd5e1',
    },
    {
      key: 'CUSTOM',
      title: 'Custom Departments',
      subtitle: 'Pick exact departments to show for this lab & its centers',
      badge: `${selectedCategories.length} selected`,
      color: '#7c3aed',
      bg: '#f5f3ff',
      border: '#ddd6fe',
    },
  ]

  return (
    <div className="sub-modal-backdrop" onClick={onClose}>
      <div
        className="sub-modal-dialog"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sub-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '10px', borderRadius: '12px' }}>
              <SlidersHorizontal size={22} color="#34d399" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Test Catalog & Department Scope</h3>
              <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#94a3b8' }}>
                {lab.lab_name} ({lab.email})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Summary Banner */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Active Catalog Mode</span>
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>{selectedProfile.replace(/_/g, ' ')}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Visible Standard Tests</span>
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#059669' }}>
                ~{activeTestsEstimate.toLocaleString()} of {totalTests.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Preset Mode Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {presetCards.map((card) => {
              const isSelected = selectedProfile === card.key
              return (
                <div
                  key={card.key}
                  onClick={() => handleSelectProfile(card.key)}
                  style={{
                    border: `2px solid ${isSelected ? card.color : '#e2e8f0'}`,
                    background: isSelected ? card.bg : '#ffffff',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                    <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>{card.title}</span>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 7px', borderRadius: '20px', background: '#ffffff', color: card.color, border: `1px solid ${card.border}` }}>
                      {card.badge}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '5px', lineHeight: '1.35' }}>
                    {card.subtitle}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Department / Category Checklist */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#fafafa' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} color="#6366f1" />
                Department Categories ({selectedProfile === 'FULL_CATALOG' ? 'All Allowed' : `${selectedCategories.length} selected`})
              </span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => selectGroup('Pathology & Lab')}
                  style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', cursor: 'pointer' }}
                >
                  + Pathology Group
                </button>
                <button
                  type="button"
                  onClick={() => selectGroup('Radiology & Cardiology')}
                  style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: '#ecfdf5', color: '#185e48', border: '1px solid #a7f3d0', cursor: 'pointer' }}
                >
                  + Radiology Group
                </button>
                <button
                  type="button"
                  onClick={clearSelection}
                  style={{ fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '6px', background: '#ffffff', color: '#64748b', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div style={{ position: 'relative', marginBottom: '10px' }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="Search category (e.g. Hematology, Biochemistry, Radiology)..."
                style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#ffffff', outline: 'none' }}
              />
            </div>

            {isLoadingMeta ? (
              <div style={{ padding: '20px', textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
                Loading department catalog list...
              </div>
            ) : (
              <div style={{ maxHeight: '210px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', paddingRight: '4px' }}>
                {filteredCategories.map((cat) => {
                  const isChecked =
                    selectedProfile === 'FULL_CATALOG' ||
                    selectedCategories.some((c) => c.toLowerCase() === cat.name.toLowerCase())
                  return (
                    <label
                      key={cat.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        padding: '7px 10px',
                        borderRadius: '8px',
                        border: `1px solid ${isChecked ? '#93c5fd' : '#e2e8f0'}`,
                        background: isChecked ? '#ffffff' : '#f8fafc',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: isChecked ? 700 : 500, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (selectedProfile === 'FULL_CATALOG') {
                              // Transition smoothly from all-allowed to everything except this unchecked category
                              const allExcept = categories.filter((c) => c.name !== cat.name).map((c) => c.name)
                              setSelectedProfile('CUSTOM')
                              setSelectedCategories(allExcept)
                            } else {
                              toggleCategory(cat.name)
                            }
                          }}
                          style={{ accentColor: '#185e48', cursor: 'pointer' }}
                        />
                        <span title={cat.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat.name}</span>
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', flexShrink: 0 }}>
                        {cat.count}
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '11.5px', color: '#64748b', lineHeight: 1.4 }}>
            Existing patient bills & historical reports remain 100% intact. Newly assigned departments and any missing standard tests are automatically synced to this lab without requiring manual sync clicks.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '10px 18px', borderRadius: '10px', background: '#f1f5f9', color: '#475569', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              style={{
                padding: '10px 22px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '13.5px',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.28)',
              }}
            >
              <CheckCircle2 size={16} />
              <span>{isSaving ? 'Applying Scope...' : 'Save Catalog Scope'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
