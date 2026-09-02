'use client'
import React, { useState, useEffect } from 'react'
import {
    LifeBuoy, Search, AlertCircle, CheckCircle2, MessageCircle, Ticket,
    Bug, MessageSquare, Lightbulb, User, Clock, Phone, Send, Loader2,
    Check, X, RefreshCw, ChevronRight, ShieldCheck, Tag
} from 'lucide-react'

interface SupportTicket {
    id: string;
    custom_id?: string;
    customId?: string;
    category: string;
    subject: string;
    description: string;
    mobile?: string;
    preferred_timing?: string;
    preferredTiming?: string;
    tags?: string[];
    priority: string;
    status: string;
    admin_reply?: string;
    adminReply?: string;
    replied_at?: string;
    repliedAt?: string;
    created_at?: string;
    createdAt?: string;
    lab?: {
        id: string;
        name: string;
        email: string;
    };
    user?: {
        name: string;
        email: string;
    };
}

export default function SupportTickets() {
    const [tickets, setTickets] = useState<SupportTicket[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [loading, setLoading] = useState(true)

    // Modal State
    const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
    const [replyText, setReplyText] = useState('')
    const [statusChoice, setStatusChoice] = useState('IN_PROGRESS')
    const [priorityChoice, setPriorityChoice] = useState('MEDIUM')
    const [saving, setSaving] = useState(false)
    const [actionMsg, setActionMsg] = useState<string | null>(null)

    useEffect(() => {
        fetchTickets()
    }, [categoryFilter, statusFilter])

    const fetchTickets = async () => {
        try {
            setLoading(true)
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'
            let url = `${baseUrl}/api/admin/support/tickets?`
            if (categoryFilter !== 'ALL') url += `category=${categoryFilter}&`
            if (statusFilter !== 'ALL') url += `status=${statusFilter}&`

            const res = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                }
            })
            const data = await res.json()
            const list = Array.isArray(data) ? data : (data?.data || [])
            setTickets(list)
        } catch (err) {
            console.error('Failed to load tickets:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleOpenTicket = (ticket: SupportTicket) => {
        setSelectedTicket(ticket)
        setReplyText(ticket.admin_reply || ticket.adminReply || '')
        setStatusChoice(ticket.status || 'OPEN')
        setPriorityChoice(ticket.priority || 'MEDIUM')
        setActionMsg(null)
    }

    const handleSaveReply = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedTicket) return

        setSaving(true)
        setActionMsg(null)

        try {
            const token = localStorage.getItem('admin_token')
            const payload = {
                status: statusChoice,
                priority: priorityChoice,
                admin_reply: replyText.trim(),
            }

            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'
            const res = await fetch(`${baseUrl}/api/admin/support/tickets/${selectedTicket.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(payload)
            })

            if (!res.ok) throw new Error('Failed to update ticket.')
            const updated = await res.json()

            setActionMsg('Reply sent and notification pushed to the lab!')
            setTickets(prev => prev.map(t => t.id === selectedTicket.id ? updated : t))
            setSelectedTicket(updated)
            setTimeout(() => {
                setActionMsg(null)
            }, 3000)
        } catch (err: any) {
            alert(err.message || 'Error updating ticket')
        } finally {
            setSaving(false)
        }
    }

    const filteredTickets = tickets.filter(ticket => {
        const customId = ticket.custom_id || ticket.customId || ''
        const sub = ticket.subject || ''
        const labName = ticket.lab?.name || ''
        const userName = ticket.user?.name || ''

        return (
            sub.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            labName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            userName.toLowerCase().includes(searchTerm.toLowerCase())
        )
    })

    const getCategoryBadge = (category: string) => {
        switch (category) {
            case 'ISSUE':
                return <span style={{ background: '#fef2f2', color: '#dc2626', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>ISSUE</span>
            case 'FEEDBACK':
                return <span style={{ background: '#ecfdf5', color: '#059669', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>FEEDBACK</span>
            case 'FEATURE_REQUEST':
                return <span style={{ background: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>FEATURE</span>
            default:
                return <span style={{ background: '#f8fafc', color: '#64748b', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>SUPPORT</span>
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'RESOLVED':
                return <span style={{ background: '#ecfdf5', color: '#059669', padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700 }}>RESOLVED</span>
            case 'IN_PROGRESS':
                return <span style={{ background: '#eff6ff', color: '#2563eb', padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700 }}>IN PROGRESS</span>
            default:
                return <span style={{ background: '#fffbeb', color: '#d97706', padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700 }}>OPEN</span>
        }
    }

    return (
        <div className="support-container animate-fade-in" style={{ padding: '24px 32px' }}>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                        <LifeBuoy size={28} color="#ef4444" /> Support Tickets & Queries
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>
                        Manage issues, feedbacks, and feature requests submitted by laboratories. Send instant replies to user portals.
                    </p>
                </div>

                <button
                    onClick={fetchTickets}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
                </button>
            </div>

            {/* Filter Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', background: '#fff', padding: 16, borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20 }}>
                
                {/* Search */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f8fafc', padding: '8px 14px', borderRadius: 10, border: '1px solid #e2e8f0', minWidth: 320 }}>
                    <Search size={16} color="#94a3b8" />
                    <input
                        type="text"
                        placeholder="Search ticket ID, lab name, or query..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, width: '100%' }}
                    />
                </div>

                {/* Category & Status Tabs */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ display: 'flex', background: '#f1f5f9', padding: 3, borderRadius: 8 }}>
                        {['ALL', 'ISSUE', 'FEEDBACK', 'FEATURE_REQUEST', 'GENERAL_SUPPORT'].map(cat => (
                            <button
                                key={cat}
                                onClick={() => setCategoryFilter(cat)}
                                style={{
                                    padding: '6px 12px', borderRadius: 6, border: 'none',
                                    background: categoryFilter === cat ? '#fff' : 'transparent',
                                    color: categoryFilter === cat ? '#0f172a' : '#64748b',
                                    fontWeight: 700, fontSize: 11, cursor: 'pointer',
                                    boxShadow: categoryFilter === cat ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                                }}
                            >
                                {cat === 'ALL' ? 'All Types' : cat === 'FEATURE_REQUEST' ? 'Features' : cat}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'flex', background: '#f1f5f9', padding: 3, borderRadius: 8 }}>
                        {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(st => (
                            <button
                                key={st}
                                onClick={() => setStatusFilter(st)}
                                style={{
                                    padding: '6px 12px', borderRadius: 6, border: 'none',
                                    background: statusFilter === st ? '#fff' : 'transparent',
                                    color: statusFilter === st ? '#0f172a' : '#64748b',
                                    fontWeight: 700, fontSize: 11, cursor: 'pointer',
                                    boxShadow: statusFilter === st ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                                }}
                            >
                                {st}
                            </button>
                        ))}
                    </div>
                </div>

            </div>

            {/* Tickets Table */}
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                {loading ? (
                    <div style={{ padding: 60, textAlign: 'center', color: '#64748b' }}>
                        <Loader2 size={28} className="animate-spin" style={{ margin: '0 auto 12px' }} />
                        <p style={{ fontSize: 14, fontWeight: 600 }}>Loading customer tickets & requests...</p>
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>
                        <LifeBuoy size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                        <p style={{ fontSize: 16, fontWeight: 700, color: '#334155' }}>No tickets found</p>
                        <p style={{ fontSize: 13 }}>No queries match the selected filters.</p>
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                <th style={{ padding: '14px 20px' }}>Ticket # & Type</th>
                                <th style={{ padding: '14px 20px' }}>Subject & Summary</th>
                                <th style={{ padding: '14px 20px' }}>Laboratory & Contact</th>
                                <th style={{ padding: '14px 20px' }}>Status</th>
                                <th style={{ padding: '14px 20px' }}>Submitted Date</th>
                                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTickets.map(ticket => (
                                <tr key={ticket.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '14px 20px', verticalAlign: 'middle' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#2563eb' }}>
                                                {ticket.custom_id || ticket.customId}
                                            </span>
                                            {getCategoryBadge(ticket.category)}
                                        </div>
                                    </td>

                                    <td style={{ padding: '14px 20px', verticalAlign: 'middle' }}>
                                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{ticket.subject}</div>
                                        <div style={{ color: '#64748b', fontSize: 12, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 300 }}>
                                            {ticket.description}
                                        </div>
                                    </td>

                                    <td style={{ padding: '14px 20px', verticalAlign: 'middle' }}>
                                        <div style={{ fontWeight: 600, color: '#1e293b' }}>{ticket.lab?.name || 'OnePath Partner Lab'}</div>
                                        <div style={{ color: '#64748b', fontSize: 12 }}>Ph: {ticket.mobile || 'N/A'}</div>
                                    </td>

                                    <td style={{ padding: '14px 20px', verticalAlign: 'middle' }}>
                                        {getStatusBadge(ticket.status)}
                                    </td>

                                    <td style={{ padding: '14px 20px', verticalAlign: 'middle', color: '#64748b' }}>
                                        {ticket.created_at || ticket.createdAt ? new Date(ticket.created_at || ticket.createdAt as string).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                    </td>

                                    <td style={{ padding: '14px 20px', textAlign: 'right', verticalAlign: 'middle' }}>
                                        <button
                                            onClick={() => handleOpenTicket(ticket)}
                                            style={{
                                                padding: '6px 14px', borderRadius: 8, border: '1px solid #2563eb',
                                                background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 12,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Manage & Reply
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Ticket Management & Reply Modal */}
            {selectedTicket && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 20 }}>
                    <div style={{ background: '#fff', borderRadius: 20, maxWidth: 680, width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 28, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: 16 }}>
                            <div>
                                <span style={{ fontFamily: 'monospace', fontWeight: 800, color: '#2563eb', fontSize: 14 }}>
                                    {selectedTicket.custom_id || selectedTicket.customId}
                                </span>
                                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginTop: 4 }}>
                                    {selectedTicket.subject}
                                </h3>
                                <p style={{ fontSize: 13, color: '#64748b' }}>
                                    Lab: <strong>{selectedTicket.lab?.name}</strong> · Contact: <strong>{selectedTicket.mobile}</strong>
                                </p>
                            </div>
                            <button onClick={() => setSelectedTicket(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {actionMsg && (
                            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '12px 16px', borderRadius: 10, marginTop: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                                <CheckCircle2 size={16} /> {actionMsg}
                            </div>
                        )}

                        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {/* User Description */}
                            <div style={{ background: '#f8fafc', padding: 16, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>
                                    User Query / Description
                                </div>
                                <div style={{ fontSize: 14, color: '#1e293b', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                    {selectedTicket.description}
                                </div>
                            </div>

                            {/* Ticket Status & Priority Controls */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
                                        Ticket Status
                                    </label>
                                    <select
                                        value={statusChoice}
                                        onChange={(e) => setStatusChoice(e.target.value)}
                                        style={{ width: '100%', height: 40, padding: '0 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, outline: 'none' }}
                                    >
                                        <option value="OPEN">OPEN (Under Review)</option>
                                        <option value="IN_PROGRESS">IN_PROGRESS (Working on it)</option>
                                        <option value="RESOLVED">RESOLVED (Completed)</option>
                                        <option value="CLOSED">CLOSED</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
                                        Priority Level
                                    </label>
                                    <select
                                        value={priorityChoice}
                                        onChange={(e) => setPriorityChoice(e.target.value)}
                                        style={{ width: '100%', height: 40, padding: '0 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, outline: 'none' }}
                                    >
                                        <option value="LOW">LOW</option>
                                        <option value="MEDIUM">MEDIUM</option>
                                        <option value="HIGH">HIGH</option>
                                        <option value="CRITICAL">CRITICAL</option>
                                    </select>
                                </div>
                            </div>

                            {/* Reply Input */}
                            <form onSubmit={handleSaveReply}>
                                <div>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
                                        Admin Response to Laboratory Portal
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Write your official reply or resolution steps here. This will be sent immediately to the user's LIS portal and notification bell..."
                                        style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, outline: 'none', resize: 'none' }}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16, borderTop: '1px solid #e2e8f0', paddingTop: 16 }}>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTicket(null)}
                                        style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        Close
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            padding: '8px 24px', borderRadius: 8, border: 'none',
                                            background: '#2563eb', color: '#fff', fontSize: 13, fontWeight: 700,
                                            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                                        }}
                                    >
                                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                        <span>Send Reply to Lab</span>
                                    </button>
                                </div>
                            </form>

                        </div>

                    </div>
                </div>
            )}

        </div>
    )
}