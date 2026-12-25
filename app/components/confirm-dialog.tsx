'use client'

import React, { useEffect } from 'react'
import AlertTriangle from '@icons-d2/react/icons/danger-triangle-linear'
import ShieldCheck from '@icons-d2/react/icons/shield-check-linear'
import X from '@icons-d2/react/icons/close-circle-linear'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'primary'
  isBusy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Accessible confirmation modal replacing browser-native window.confirm() calls.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  isBusy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onCancel()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, isBusy, onCancel])

  if (!open) return null

  const isDanger = variant === 'danger'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => !isBusy && onCancel()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(16, 31, 26, 0.48)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 440,
          backgroundColor: '#ffffff',
          borderRadius: 8,
          border: '1px solid #e5e8e6',
          boxShadow: '0 20px 45px -12px rgba(16, 31, 26, 0.22)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #e5e8e6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isDanger ? '#fef2f2' : '#ecfdf5',
                color: isDanger ? '#dc2626' : '#185e48',
                flexShrink: 0,
              }}
            >
              {isDanger ? <AlertTriangle size={18} /> : <ShieldCheck size={18} />}
            </span>
            <h2
              id="confirm-dialog-title"
              style={{ fontSize: 15, fontWeight: 700, color: '#101f1a', margin: 0 }}
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            aria-label="Close confirmation dialog"
            style={{
              background: 'none',
              border: 'none',
              color: '#52635d',
              cursor: isBusy ? 'not-allowed' : 'pointer',
              padding: 4,
              borderRadius: 4,
              display: 'inline-flex',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', fontSize: 13.5, lineHeight: 1.6, color: '#52635d' }}>
          {message}
        </div>

        <div
          style={{
            padding: '12px 20px',
            backgroundColor: '#fbfbfa',
            borderTop: '1px solid #e5e8e6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            style={{
              padding: '8px 14px',
              borderRadius: 6,
              border: '1px solid #e5e8e6',
              backgroundColor: '#ffffff',
              color: '#101f1a',
              fontSize: 13,
              fontWeight: 600,
              cursor: isBusy ? 'not-allowed' : 'pointer',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            autoFocus
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: 'none',
              backgroundColor: isDanger ? '#dc2626' : '#185e48',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              cursor: isBusy ? 'not-allowed' : 'pointer',
              opacity: isBusy ? 0.7 : 1,
            }}
          >
            {isBusy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
