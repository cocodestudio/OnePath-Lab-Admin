'use client'
import React, { useState, useEffect } from 'react'
import X from '@icons-d2/react/icons/close-circle-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import Upload from '@icons-d2/react/icons/upload-linear'
import Building2 from '@icons-d2/react/icons/buildings-2-linear'
import { getAdminApiBaseUrl } from '@/app/lib/api'

export interface WhiteLabelUpdatePayload {
  lab_id: string
  white_label_enabled: boolean
  brand_name: string | null
  brand_logo_url: string | null
  white_label_expires_at: string | null
  white_label_price: number
  white_label_active: boolean
}

interface LabWhiteLabelModalProps {
  lab: any | null
  onClose: () => void
  onSaved: (updated: WhiteLabelUpdatePayload) => void
}

export function LabWhiteLabelModal({ lab, onClose, onSaved }: LabWhiteLabelModalProps) {
  const [enabled, setEnabled] = useState(false)
  const [brandName, setBrandName] = useState('')
  const [brandLogoUrl, setBrandLogoUrl] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [price, setPrice] = useState('0')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!lab) return
    const innerLab = lab.lab || {}
    setEnabled(Boolean(lab.white_label_enabled ?? innerLab.white_label_enabled))
    setBrandName(lab.brand_name || innerLab.brand_name || lab.lab_name || innerLab.name || '')
    setBrandLogoUrl(lab.brand_logo_url || innerLab.brand_logo_url || '')
    setExpiresAt(lab.white_label_expires_at || innerLab.white_label_expires_at || '')
    setPrice(String(lab.white_label_price ?? innerLab.white_label_price ?? 0))
    setErrorMsg(null)
  }, [lab])

  if (!lab) return null

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1500 * 1024) {
      setErrorMsg('Logo file must be under 1.5 MB.')
      return
    }
    setErrorMsg(null)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBrandLogoUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (enabled && !brandName.trim()) {
      setErrorMsg('Brand Name (e.g., Oxford Hospital) is required when White Labelling is active.')
      return
    }

    setIsSaving(true)
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()
      const res = await fetch(`${baseUrl}/api/admin/update-lab-white-label`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          lab_id: lab.lab_id || lab.lab?.id || undefined,
          user_id: lab.id,
          white_label_enabled: enabled,
          brand_name: brandName.trim() || null,
          brand_logo_url: brandLogoUrl.trim() || null,
          white_label_expires_at: expiresAt.trim() || null,
          white_label_price: Number(price) || 0,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorMsg(data.message || 'Failed to save White Label configuration.')
        return
      }
      onSaved({
        lab_id: String(data.lab_id || lab.lab_id || lab.lab?.id || ''),
        white_label_enabled: Boolean(data.white_label_enabled),
        brand_name: data.brand_name || null,
        brand_logo_url: data.brand_logo_url || null,
        white_label_expires_at: data.white_label_expires_at || null,
        white_label_price: Number(data.white_label_price || 0),
        white_label_active: Boolean(data.white_label_active),
      })
      onClose()
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error saving white label settings.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '18px',
          maxWidth: '540px',
          width: '100%',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '18px 22px',
            background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="#fbbf24" />
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                Paid White Labelling (Name & Logo)
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#c7d2fe' }}>
                {lab.lab_name || lab.name} · Replaces software brand name & logo only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.14)',
              border: 'none',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {errorMsg && (
            <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '12.5px', fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: '12px',
              background: enabled ? '#eef2ff' : '#f8fafc',
              border: enabled ? '1px solid #818cf8' : '1px solid #e2e8f0',
              cursor: 'pointer',
            }}
          >
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>
                Enable Paid White Labelling
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                Shows client Brand Name & Logo across LIS, Doctor Portal, Bills & Reports
              </div>
            </div>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#4f46e5', cursor: 'pointer' }}
            />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
              Client Brand Name {enabled && <span style={{ color: '#e11d48' }}>*</span>}
            </label>
            <input
              type="text"
              placeholder="e.g. Oxford Hospital"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#0f172a',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                Brand Logo (Upload Image or Paste URL)
              </label>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: '#4f46e5',
                  cursor: 'pointer',
                }}
              >
                <Upload size={13} />
                <span>Upload File</span>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogoFileChange} style={{ display: 'none' }} />
              </label>
            </div>
            <input
              type="text"
              placeholder="https://... or upload PNG/SVG logo above"
              value={brandLogoUrl}
              onChange={(e) => setBrandLogoUrl(e.target.value)}
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '12.5px',
                color: '#0f172a',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                Add-On Charge (₹)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                Valid Until (Optional)
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                }}
              />
            </div>
          </div>

          {/* Live Preview */}
          <div style={{ padding: '12px 14px', borderRadius: '12px', background: '#f8fafc', border: '1px dashed #cbd5e1', display: 'flex', alignItems: 'center', gap: '12px' }}>
            {brandLogoUrl ? (
              <img src={brandLogoUrl} alt="Logo Preview" style={{ width: '38px', height: '38px', objectFit: 'contain', borderRadius: '8px', background: '#fff', border: '1px solid #e2e8f0', padding: '2px' }} />
            ) : (
              <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <Building2 size={18} />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                Live Sidebar / Portal Preview
              </div>
              <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {enabled ? (brandName.trim() || 'Client Brand Name') : 'OnePath Lab (Default Branding)'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '10px 18px', borderRadius: '10px', background: '#f1f5f9', color: '#475569', border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '13px',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
              }}
            >
              <CheckCircle2 size={15} />
              <span>{isSaving ? 'Saving...' : 'Save White Label'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
