'use client'

import React, { useState, useEffect } from 'react'
import Sliders from '@icons-d2/react/icons/tuning-2-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import AlertTriangle from '@icons-d2/react/icons/danger-triangle-linear'
import RefreshCw from '@icons-d2/react/icons/refresh-linear'
import Key from '@icons-d2/react/icons/key-minimalistic-linear'
import Shield from '@icons-d2/react/icons/shield-check-linear'
import ExternalLink from '@icons-d2/react/icons/square-forward-linear'
import Copy from '@icons-d2/react/icons/copy-linear'
import Check from '@icons-d2/react/icons/check-circle-linear'
import Info from '@icons-d2/react/icons/info-circle-linear'
import Zap from '@icons-d2/react/icons/bolt-linear'
import { fetchAdminApi } from '@/app/lib/api'

interface Credentials {
    key: string
    salt: string
    action_url: string
}

interface ApiIntegrationData {
    gateway: string
    mode: 'live' | 'test'
    test_credentials: Credentials
    live_credentials: Credentials
    active_config: {
        mode: 'live' | 'test'
        key: string
        action_url: string
    }
}

export default function ApiIntegrationPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [data, setData] = useState<ApiIntegrationData | null>(null)
    const [mode, setMode] = useState<'live' | 'test'>('live')
    const [testKey, setTestKey] = useState('')
    const [testSalt, setTestSalt] = useState('')
    const [liveKey, setLiveKey] = useState('')
    const [liveSalt, setLiveSalt] = useState('')

    const [copiedField, setCopiedField] = useState<string | null>(null)
    const [successMsg, setSuccessMsg] = useState<string | null>(null)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const [showLiveSalt, setShowLiveSalt] = useState(false)

    useEffect(() => {
        loadSettings()
    }, [])

    const loadSettings = async () => {
        try {
            setLoading(true)
            const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
            const res = await fetchAdminApi('/api/admin/api-integration', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                }
            })

            const json = await res.json()
            if (json?.status === 'success' && json.data) {
                setData(json.data)
                setMode(json.data.mode || 'live')
                if (json.data.test_credentials?.key) setTestKey(json.data.test_credentials.key)
                setTestSalt(json.data.test_credentials?.salt || '')
                if (json.data.live_credentials?.key) setLiveKey(json.data.live_credentials.key)
                setLiveSalt(json.data.live_credentials?.salt || '')
            }
        } catch (err: any) {
            console.error('Failed to load API integration settings:', err)
            setErrorMsg(err.message || 'Failed to load settings.')
        } finally {
            setLoading(false)
        }
    }

    const handleToggleMode = async (newMode: 'live' | 'test') => {
        if (saving || mode === newMode) return
        setSaving(true)
        setErrorMsg(null)
        setSuccessMsg(null)

        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
            const res = await fetchAdminApi('/api/admin/api-integration', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    mode: newMode,
                })
            })

            const json = await res.json()
            if (res.ok && json?.status === 'success') {
                setMode(newMode)
                setSuccessMsg(`Payment Gateway environment switched to ${newMode.toUpperCase()} successfully!`)
                await loadSettings()
            } else {
                throw new Error(json.message || 'Failed to update gateway environment.')
            }
        } catch (err: any) {
            setErrorMsg(err.message || 'Failed to toggle mode.')
        } finally {
            setSaving(false)
        }
    }

    const handleSaveCredentials = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setErrorMsg(null)
        setSuccessMsg(null)

        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
            const res = await fetchAdminApi('/api/admin/api-integration', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    mode,
                    test_key: testKey,
                    ...(testSalt && !testSalt.includes('••••') ? { test_salt: testSalt } : {}),
                    live_key: liveKey,
                    ...(liveSalt && !liveSalt.includes('••••') ? { live_salt: liveSalt } : {}),
                })
            })

            const json = await res.json()
            if (res.ok && json?.status === 'success') {
                setSuccessMsg('API Integration credentials updated successfully!')
                await loadSettings()
            } else {
                throw new Error(json.message || 'Failed to save credentials.')
            }
        } catch (err: any) {
            setErrorMsg(err.message || 'Failed to save credentials.')
        } finally {
            setSaving(false)
        }
    }

    const copyToClipboard = (text: string, fieldId: string) => {
        navigator.clipboard.writeText(text)
        setCopiedField(fieldId)
        setTimeout(() => setCopiedField(null), 2000)
    }

    const isLive = mode === 'live'

    return (
        <div className="api-integration-container" style={{ padding: '24px 32px' }}>
            {/* Page Header */}
            <div className="page-header" style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 700, color: '#101f1a', fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Sliders size={28} color="#2563eb" /> API &amp; Payment Gateway Integration
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>
                        Configure PayU payment gateway keys and switch between <strong>Live (Production)</strong> and <strong>Test (Sandbox)</strong> modes for localhost debugging.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadSettings}
                    disabled={loading}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                        background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 10,
                        color: '#334155', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s'
                    }}
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                </button>
            </div>

            {/* Notification Messages */}
            {successMsg && (
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '14px 18px', borderRadius: 12, marginBottom: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={18} /> {successMsg}
                </div>
            )}

            {errorMsg && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '14px 18px', borderRadius: 12, marginBottom: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={18} /> {errorMsg}
                </div>
            )}

            {/* 1. MASTER ENVIRONMENT SWITCH CARD */}
            <div style={{
                background: isLive ? '#ffffff' : '#fffdf5',
                border: isLive ? '1.5px solid #22c55e' : '1.5px solid #eab308',
                borderRadius: 16,
                padding: '24px 28px',
                marginBottom: 24,
                boxShadow: isLive ? '0 4px 20px -2px rgba(34,197,94,0.12)' : '0 4px 20px -2px rgba(234,179,8,0.15)',
                display: 'flex',
                flexDirection: 'column',
                gap: 20
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                padding: '4px 12px', borderRadius: 100, fontSize: 12, fontWeight: 800,
                                background: isLive ? '#dcfce7' : '#fef9c3',
                                color: isLive ? '#15803d' : '#a16207',
                                textTransform: 'uppercase', letterSpacing: '0.05em'
                            }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: isLive ? '#16a34a' : '#ca8a04', display: 'inline-block' }} />
                                {isLive ? 'Live Mode Active' : 'Test Mode Active'}
                            </span>
                            <span style={{ fontSize: 13, color: '#64748b' }}>Gateway: <strong>PayU India Hosted Checkout</strong></span>
                        </div>

                        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginTop: 8, marginBottom: 4 }}>
                            {isLive ? 'Production Environment (Real Payments)' : 'Sandbox Environment (Localhost Testing)'}
                        </h2>
                        <p style={{ color: '#475569', fontSize: 14, margin: 0, maxWidth: 640 }}>
                            {isLive
                                ? 'All laboratory subscription renewals and usage settlements are processing real customer transactions via PayU Live gateway.'
                                : 'PayU Test Sandbox is active. All checkouts redirect to test.payu.in/_payment. You can simulate subscription renewals with test cards for zero cost.'}
                        </p>
                    </div>

                    {/* The Interactive Switch Button */}
                    <div style={{
                        display: 'flex', alignItems: 'center', background: '#0f172a',
                        padding: 6, borderRadius: 14, boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}>
                        <button
                            type="button"
                            onClick={() => handleToggleMode('live')}
                            disabled={saving}
                            style={{
                                padding: '10px 22px',
                                borderRadius: 10,
                                border: 'none',
                                background: isLive ? '#22c55e' : 'transparent',
                                color: isLive ? '#ffffff' : '#94a3b8',
                                fontWeight: 800,
                                fontSize: 13,
                                cursor: 'pointer',
                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                letterSpacing: '0.04em'
                            }}
                        >
                            {isLive && <Check size={16} />} LIVE MODE
                        </button>

                        <button
                            type="button"
                            onClick={() => handleToggleMode('test')}
                            disabled={saving}
                            style={{
                                padding: '10px 22px',
                                borderRadius: 10,
                                border: 'none',
                                background: !isLive ? '#eab308' : 'transparent',
                                color: !isLive ? '#0f172a' : '#94a3b8',
                                fontWeight: 800,
                                fontSize: 13,
                                cursor: 'pointer',
                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                letterSpacing: '0.04em'
                            }}
                        >
                            {!isLive && <Check size={16} />} TEST MODE
                        </button>
                    </div>
                </div>

                {!isLive && (
                    <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: '#9a3412' }}>
                        <Info size={18} style={{ flexShrink: 0 }} />
                        <span>
                            <strong>Testing Notice:</strong> You can now perform a test subscription purchase in LIS Lab Account (`/dashboard/account/lab?tab=subscription`) using test card details. The transaction will verify using test salt and automatically unlock referral vouchers!
                        </span>
                    </div>
                )}
            </div>

            {/* 2. CREDENTIALS CONFIGURATION FORM */}
            <form onSubmit={handleSaveCredentials} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', gap: 24 }}>
                    
                    {/* TEST CREDENTIALS BOX */}
                    <div style={{
                        background: '#ffffff',
                        border: !isLive ? '2px solid #facc15' : '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: '24px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        position: 'relative'
                    }}>
                        {!isLive && (
                            <span style={{
                                position: 'absolute', top: -11, right: 20, background: '#eab308',
                                color: '#0f172a', fontSize: 11, fontWeight: 800, padding: '2px 10px',
                                borderRadius: 100, textTransform: 'uppercase', letterSpacing: '0.05em'
                            }}>
                                Active for Checkouts
                            </span>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fef9c3', color: '#a16207', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Zap size={20} />
                            </div>
                            <div>
                                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>Test (Sandbox) Credentials</h3>
                                <span style={{ fontSize: 12, color: '#64748b' }}>Used for local testing, development &amp; debugging</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                                    Test Merchant Key
                                </label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input
                                        type="text"
                                        value={testKey}
                                        onChange={(e) => setTestKey(e.target.value)}
                                        style={{
                                            flex: 1, padding: '10px 14px', borderRadius: 8,
                                            border: '1px solid #cbd5e1', fontSize: 14, fontFamily: 'monospace', fontWeight: 600,
                                            outline: 'none', background: '#f8fafc', color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(testKey, 'test_key')}
                                        style={{ padding: '0 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer' }}
                                        title="Copy Key"
                                    >
                                        {copiedField === 'test_key' ? <Check size={16} color="#16a34a" /> : <Copy size={16} color="#64748b" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                                    Test Merchant Salt
                                </label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input
                                        type="text"
                                        value={testSalt}
                                        onChange={(e) => setTestSalt(e.target.value)}
                                        style={{
                                            flex: 1, padding: '10px 14px', borderRadius: 8,
                                            border: '1px solid #cbd5e1', fontSize: 14, fontFamily: 'monospace', fontWeight: 600,
                                            outline: 'none', background: '#f8fafc', color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(testSalt, 'test_salt')}
                                        style={{ padding: '0 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer' }}
                                        title="Copy Salt"
                                    >
                                        {copiedField === 'test_salt' ? <Check size={16} color="#16a34a" /> : <Copy size={16} color="#64748b" />}
                                    </button>
                                </div>
                            </div>

                            <div style={{ background: '#fbfbfa', border: '1px solid #e5e8e6', borderRadius: 6, padding: '10px 14px', fontSize: 12, color: '#52635d' }}>
                                <div style={{ fontWeight: 600, color: '#101f1a', marginBottom: 4 }}>PayU Test Endpoint:</div>
                                <code style={{ color: '#185e48', fontSize: 12 }}>https://test.payu.in/_payment</code>
                            </div>

                            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 6, padding: '10px 14px', fontSize: 12, color: '#185e48' }}>
                                <strong>Sandbox Test Card Guide:</strong><br />
                                &bull; Card: <code style={{ fontWeight: 700 }}>4012 0010 3714 1112</code><br />
                                &bull; Expiry: <code style={{ fontWeight: 700 }}>05/28</code> &bull; CVV: <code style={{ fontWeight: 700 }}>123</code> &bull; OTP: <code style={{ fontWeight: 700 }}>123456</code>
                            </div>
                        </div>
                    </div>

                    {/* LIVE CREDENTIALS BOX */}
                    <div style={{
                        background: '#ffffff',
                        border: isLive ? '2px solid #22c55e' : '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: '24px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        position: 'relative'
                    }}>
                        {isLive && (
                            <span style={{
                                position: 'absolute', top: -11, right: 20, background: '#16a34a',
                                color: '#ffffff', fontSize: 11, fontWeight: 800, padding: '2px 10px',
                                borderRadius: 100, textTransform: 'uppercase', letterSpacing: '0.05em'
                            }}>
                                Active for Checkouts
                            </span>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#dcfce7', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Shield size={20} />
                            </div>
                            <div>
                                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>Live (Production) Credentials</h3>
                                <span style={{ fontSize: 12, color: '#64748b' }}>Used for live customer billing &amp; real card transactions</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                                    Live Merchant Key
                                </label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input
                                        type="text"
                                        value={liveKey}
                                        onChange={(e) => setLiveKey(e.target.value)}
                                        style={{
                                            flex: 1, padding: '10px 14px', borderRadius: 8,
                                            border: '1px solid #cbd5e1', fontSize: 14, fontFamily: 'monospace', fontWeight: 600,
                                            outline: 'none', background: '#f8fafc', color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(liveKey, 'live_key')}
                                        style={{ padding: '0 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer' }}
                                        title="Copy Key"
                                    >
                                        {copiedField === 'live_key' ? <Check size={16} color="#16a34a" /> : <Copy size={16} color="#64748b" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                                        Live Merchant Salt
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setShowLiveSalt(!showLiveSalt)}
                                        style={{ border: 'none', background: 'transparent', color: '#185e48', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                                    >
                                        {showLiveSalt ? 'Hide Salt' : 'Show Salt'}
                                    </button>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input
                                        type={showLiveSalt ? 'text' : 'password'}
                                        value={liveSalt}
                                        onChange={(e) => setLiveSalt(e.target.value)}
                                        style={{
                                            flex: 1, padding: '10px 14px', borderRadius: 8,
                                            border: '1px solid #cbd5e1', fontSize: 14, fontFamily: 'monospace', fontWeight: 600,
                                            outline: 'none', background: '#f8fafc', color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(liveSalt, 'live_salt')}
                                        style={{ padding: '0 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer' }}
                                        title="Copy Salt"
                                    >
                                        {copiedField === 'live_salt' ? <Check size={16} color="#16a34a" /> : <Copy size={16} color="#64748b" />}
                                    </button>
                                </div>
                            </div>

                            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#64748b' }}>
                                <div style={{ fontWeight: 600, color: '#334155', marginBottom: 4 }}>PayU Production Endpoint:</div>
                                <code style={{ color: '#16a34a', fontSize: 12 }}>https://secure.payu.in/_payment</code>
                            </div>

                            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#15803d' }}>
                                <strong>Production Safety:</strong> Live credentials should only be changed if PayU issues a new merchant salt.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Save Credentials Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 10 }}>
                    <button
                        type="submit"
                        disabled={saving}
                        style={{
                            padding: '12px 24px',
                            borderRadius: 6,
                            border: 'none',
                            background: '#185e48',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: 14,
                            cursor: saving ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            opacity: saving ? 0.7 : 1
                        }}
                    >
                        {saving ? <RefreshCw size={16} className="animate-spin" /> : <Check size={16} />}
                        Save API Integration Settings
                    </button>
                </div>
            </form>
        </div>
    )
}
