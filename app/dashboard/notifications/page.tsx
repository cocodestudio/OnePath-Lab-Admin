'use client'
import React, { useState, useEffect } from 'react'
import Send from '@icons-d2/react/icons/send-square-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import AlertTriangle from '@icons-d2/react/icons/danger-triangle-linear'
import Users from '@icons-d2/react/icons/users-group-rounded-linear'
import Radio from '@icons-d2/react/icons/transmission-circle-linear'
import Loader2 from '@icons-d2/react/icons/refresh-linear'
import Megaphone from '@icons-d2/react/icons/bell-ring-linear'
import { getAdminApiBaseUrl } from '@/app/lib/api'

export default function BroadcastNotifications() {
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')
    const [type, setType] = useState('GENERAL')
    const [target, setTarget] = useState('ALL')
    const [labId, setLabId] = useState('')
    const [labs, setLabs] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [successMsg, setSuccessMsg] = useState<string | null>(null)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    useEffect(() => {
        fetchApprovedLabs()
    }, [])

    const fetchApprovedLabs = async () => {
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()
            const res = await fetch(`${baseUrl}/api/admin/approved-users`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                }
            })
            const data = await res.json()
            if (Array.isArray(data)) {
                setLabs(data)
            } else if (data?.data && Array.isArray(data.data)) {
                setLabs(data.data)
            }
        } catch (err) {
            console.error('Failed to load labs for broadcast:', err)
        }
    }

    const handleBroadcast = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim() || !message.trim()) {
            setErrorMsg('Title and message are required.')
            return
        }

        setLoading(true)
        setErrorMsg(null)
        setSuccessMsg(null)

        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()
            const payload: any = {
                title: title.trim(),
                message: message.trim(),
                type,
                target,
            }
            if (target === 'SPECIFIC' && labId) {
                payload.lab_id = labId
            }

            const res = await fetch(`${baseUrl}/api/admin/notifications`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(payload)
            })

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}))
                throw new Error(errData.message || 'Failed to dispatch broadcast.')
            }

            setSuccessMsg('Notification broadcasted successfully to all target lab portals!')
            setTitle('')
            setMessage('')
        } catch (err: any) {
            setErrorMsg(err.message || 'Failed to dispatch notification.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="notifications-container animate-fade-in">
            <div className="page-header" style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: '#101f1a', fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Megaphone size={24} color="#185e48" /> Broadcast Notifications
                </h1>
                <p style={{ color: '#52635d', fontSize: 14, marginTop: 4 }}>
                    Push live announcements, critical system alerts, and updates to all laboratory portals or specific lab accounts.
                </p>
            </div>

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

            <div style={{ maxWidth: 760, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '28px 32px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    
                    {/* Target Selector */}
                    <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                            Broadcast Target
                        </label>
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => setTarget('ALL')}
                                style={{
                                    flex: '1 1 200px', padding: '12px 16px', borderRadius: 6,
                                    border: target === 'ALL' ? '2px solid #185e48' : '1px solid #dce2df',
                                    background: target === 'ALL' ? '#ecfdf5' : '#fff',
                                    color: target === 'ALL' ? '#185e48' : '#52635d',
                                    fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                                }}
                            >
                                <Users size={16} /> All Laboratories (Global)
                            </button>
                            <button
                                type="button"
                                onClick={() => setTarget('SPECIFIC')}
                                style={{
                                    flex: '1 1 200px', padding: '12px 16px', borderRadius: 6,
                                    border: target === 'SPECIFIC' ? '2px solid #185e48' : '1px solid #dce2df',
                                    background: target === 'SPECIFIC' ? '#ecfdf5' : '#fff',
                                    color: target === 'SPECIFIC' ? '#185e48' : '#52635d',
                                    fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                                }}
                            >
                                <Radio size={16} /> Specific Lab Account
                            </button>
                        </div>
                    </div>

                    {/* Specific Lab Select if chosen */}
                    {target === 'SPECIFIC' && (
                        <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                                Select Target Lab
                            </label>
                            <select
                                value={labId}
                                onChange={(e) => setLabId(e.target.value)}
                                style={{ width: '100%', height: 44, padding: '0 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, outline: 'none', background: '#fff' }}
                            >
                                <option value="">-- Choose Laboratory --</option>
                                {labs.map(lab => (
                                    <option key={lab.id} value={lab.id}>{lab.name || lab.lab_name} ({lab.email})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Notification Type */}
                    <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                            Notification Type
                        </label>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            {[
                                { id: 'GENERAL', label: 'General Info' },
                                { id: 'ALERT', label: 'Urgent Alert' },
                                { id: 'UPDATE', label: 'System Update' },
                            ].map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setType(item.id)}
                                    style={{
                                        padding: '8px 16px', borderRadius: 6,
                                        border: type === item.id ? '2px solid #185e48' : '1px solid #dce2df',
                                        background: type === item.id ? '#ecfdf5' : '#fff',
                                        color: type === item.id ? '#185e48' : '#52635d',
                                        fontWeight: 600, fontSize: 13, cursor: 'pointer'
                                    }}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                            Notification Title
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Scheduled System Maintenance Notice"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            style={{ width: '100%', height: 44, padding: '0 14px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    {/* Message Body */}
                    <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                            Notification Message Body
                        </label>
                        <textarea
                            rows={4}
                            placeholder="Write the complete announcement or instructions here..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            required
                            style={{ width: '100%', padding: 14, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, outline: 'none', resize: 'none' }}
                        />
                    </div>

                    {/* Action Button */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 10 }}>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                background: '#185e48',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 6,
                                padding: '12px 24px',
                                fontSize: 14,
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8
                            }}
                        >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                            <span>Broadcast to Portals</span>
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}
