'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Building2 from '@icons-d2/react/icons/buildings-2-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import RefreshCw from '@icons-d2/react/icons/refresh-linear'
import TrendingUp from '@icons-d2/react/icons/graph-up-linear'
import Users from '@icons-d2/react/icons/users-group-rounded-linear'
import Activity from '@icons-d2/react/icons/heart-pulse-linear'
import Calendar from '@icons-d2/react/icons/calendar-linear'
import Phone from '@icons-d2/react/icons/phone-linear'
import AlertOctagon from '@icons-d2/react/icons/danger-triangle-linear'
import Check from '@icons-d2/react/icons/check-circle-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import X from '@icons-d2/react/icons/close-circle-linear'
import Building from '@icons-d2/react/icons/buildings-linear'
import QrCode from '@icons-d2/react/icons/qr-code-linear'
import { fetchAdminApi } from '@/app/lib/api'

interface B2bClient {
    id: number | string
    name: string
    email: string
    phone?: string
    lab_name: string
    status: string
    created_at?: string
    parent_lab_name?: string
    parent_admin_name?: string
    parent_admin_phone?: string
    parent_admin_email?: string
    metrics: {
        total_patients: number
        today_patients: number
        month_patients: number
        total_sales: number
        today_sales: number
        month_sales: number
    }
}

interface PatientRecord {
    id: string
    custom_id: string
    name: string
    age: number
    gender: string
    phone: string
    vial_barcode?: string
    created_at: string
    collected_at?: string
    tests: string[]
    total_tests: number
    total_amount: number
    paid_amount: number
    balance_due: number
    payment_status: string
    status: string
    is_rejected: boolean
    rejection_reason?: string
    b2b_user?: {
        id: number | string
        name: string
        lab_name: string
        phone?: string
        email?: string
    }
    parent_lab_name?: string
}

export default function B2bSalesPage() {
    const [clients, setClients] = useState<B2bClient[]>([])
    const [selectedB2bId, setSelectedB2bId] = useState<string>('')
    const [period, setPeriod] = useState<'all' | 'today' | 'this_month' | 'custom'>('all')
    const [fromDate, setFromDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [perPage, setPerPage] = useState(15)

    const [isLoadingClients, setIsLoadingClients] = useState(true)
    const [isLoadingSales, setIsLoadingSales] = useState(true)
    const [apiError, setApiError] = useState<string | null>(null)

    const [summary, setSummary] = useState({
        total_sales: 0,
        total_patients: 0,
        total_tests: 0
    })
    const [patients, setPatients] = useState<PatientRecord[]>([])
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 15
    })

    const fetchClients = useCallback(async () => {
        setIsLoadingClients(true)
        try {
            const token = localStorage.getItem('admin_token')
            const res = await fetchAdminApi('/api/admin/b2b/clients', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            if (res.ok) {
                const json = await res.json()
                setClients(json.data || [])
            } else {
                const errJson = await res.json().catch(() => ({}))
                setApiError(errJson?.message || `Unable to load B2B partners (HTTP ${res.status}).`)
            }
        } catch (err) {
            console.error('Error fetching B2B clients:', err)
            setApiError('Unable to connect to the B2B partners endpoint. Please retry.')
        } finally {
            setIsLoadingClients(false)
        }
    }, [])

    const fetchSales = useCallback(async () => {
        setIsLoadingSales(true)
        try {
            const token = localStorage.getItem('admin_token')
            const params = new URLSearchParams()
            if (selectedB2bId) params.set('b2b_user_id', selectedB2bId)
            params.set('period', period)
            if (period === 'custom') {
                if (fromDate) params.set('from_date', fromDate)
                if (toDate) params.set('to_date', toDate)
            }
            if (search.trim()) params.set('search', search.trim())
            params.set('page', String(page))
            params.set('per_page', String(perPage))

            const res = await fetchAdminApi(`/api/admin/b2b/sales?${params.toString()}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            if (res.ok) {
                const json = await res.json()
                setApiError(null)
                setSummary(json.summary || { total_sales: 0, total_patients: 0, total_tests: 0 })
                setPatients(json.patients?.data || [])
                setPagination({
                    current_page: json.patients?.current_page || 1,
                    last_page: json.patients?.last_page || 1,
                    total: json.patients?.total || 0,
                    per_page: json.patients?.per_page || perPage
                })
            } else {
                const errJson = await res.json().catch(() => ({}))
                setApiError(errJson?.message || `Unable to load B2B sales analytics (HTTP ${res.status}).`)
            }
        } catch (err) {
            console.error('Error fetching B2B sales:', err)
            setApiError('Unable to fetch B2B sales records. Please check your connection and retry.')
        } finally {
            setIsLoadingSales(false)
        }
    }, [selectedB2bId, period, fromDate, toDate, search, page, perPage])

    useEffect(() => {
        fetchClients()
    }, [fetchClients])

    useEffect(() => {
        fetchSales()
    }, [fetchSales])

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(amount || 0)
    }

    const formatExactDate = (dateString?: string) => {
        if (!dateString) return 'N/A'
        const d = new Date(dateString)
        if (isNaN(d.getTime())) return 'N/A'
        return d.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        })
    }

    const selectedClientObj = clients.find(c => String(c.id) === String(selectedB2bId))

    return (
        <div className="b2b-page-container animate-fade-in">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        <Building2 size={24} color="#185e48" />
                        <span>B2B Clients & Sales Analytics</span>
                    </h1>
                    <p className="page-subtitle">
                        Monitor revenue, daily/monthly collections, and test parameter entries across all B2B diagnostic partners.
                    </p>
                </div>

                <div className="header-actions">
                    <button
                        type="button"
                        onClick={() => {
                            setApiError(null)
                            fetchClients()
                            fetchSales()
                        }}
                        className="btn-refresh"
                        title="Reload latest B2B data"
                    >
                        <RefreshCw size={15} className={isLoadingSales ? 'spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {apiError && (
                <div
                    role="alert"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#991b1b',
                        padding: '12px 16px',
                        borderRadius: 6,
                        fontSize: 13.5,
                        fontWeight: 600,
                    }}
                >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AlertOctagon size={17} color="#dc2626" />
                        <span>{apiError}</span>
                    </span>
                    <button
                        type="button"
                        onClick={() => {
                            setApiError(null)
                            fetchClients()
                            fetchSales()
                        }}
                        style={{
                            padding: '6px 12px',
                            borderRadius: 6,
                            border: '1px solid #fca5a5',
                            background: '#ffffff',
                            color: '#b91c1c',
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Metrics Grid */}
            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#ecfdf5', color: '#185e48' }}>
                        <TrendingUp size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">Total B2B Sales</span>
                        <h3 className="metric-value">{formatCurrency(summary.total_sales)}</h3>
                        <p className="metric-sub">
                            {selectedClientObj ? `Sales for ${selectedClientObj.lab_name}` : 'Aggregated across all B2B clients'}
                        </p>
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#ecfdf5', color: '#059669' }}>
                        <Users size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">Total Patients</span>
                        <h3 className="metric-value">{summary.total_patients}</h3>
                        <p className="metric-sub">Samples registered in selected period</p>
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#fdf4ff', color: '#9333ea' }}>
                        <Activity size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">Total Tests Booked</span>
                        <h3 className="metric-value">{summary.total_tests}</h3>
                        <p className="metric-sub">Diagnostic parameters conducted</p>
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#fffbeb', color: '#d97706' }}>
                        <Building size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">B2B Partners</span>
                        <h3 className="metric-value">{clients.length}</h3>
                        <p className="metric-sub">Authorized diagnostic partners</p>
                    </div>
                </div>
            </div>

            {/* B2B Partners Quick Selector Row */}
            <div className="partner-selector-section">
                <div className="partner-selector-header">
                    <span className="selector-title">Select B2B Partner:</span>
                    <span className="selector-count">{clients.length} Active Partners</span>
                </div>

                <div className="partner-cards-scroller">
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedB2bId('')
                            setPage(1)
                        }}
                        className={`partner-chip ${!selectedB2bId ? 'active' : ''}`}
                    >
                        <div className="partner-chip-top">
                            <span className="partner-chip-name">All B2B Partners</span>
                            <span className="partner-chip-badge">Aggregated</span>
                        </div>
                        <div className="partner-chip-stats">
                            <span>Total Clients: <strong>{clients.length}</strong></span>
                        </div>
                    </button>

                    {clients.map(client => {
                        const isSelected = String(client.id) === String(selectedB2bId)
                        return (
                            <button
                                key={client.id}
                                type="button"
                                onClick={() => {
                                    setSelectedB2bId(String(client.id))
                                    setPage(1)
                                }}
                                className={`partner-chip ${isSelected ? 'active' : ''}`}
                            >
                                <div className="partner-chip-top">
                                    <span className="partner-chip-name" title={client.lab_name}>{client.lab_name}</span>
                                    {isSelected && <Check size={14} color="#2563eb" />}
                                </div>
                                <div className="partner-chip-contact">
                                    {client.name} {client.phone ? `· ${client.phone}` : ''}
                                </div>
                                <div className="partner-chip-stats">
                                    <span>Today: <strong>{formatCurrency(client.metrics.today_sales)}</strong></span>
                                    <span>Total: <strong>{formatCurrency(client.metrics.total_sales)}</strong></span>
                                </div>
                                {client.parent_lab_name && (
                                    <div className="partner-parent-tag">
                                        Central Lab: {client.parent_lab_name}
                                    </div>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Filters Bar & Table Section */}
            <div className="table-card">
                <div className="table-header-bar">
                    {/* Period Buttons */}
                    <div className="period-pills-bar">
                        <button
                            type="button"
                            onClick={() => {
                                setPeriod('all')
                                setPage(1)
                            }}
                            className={`period-pill ${period === 'all' ? 'active' : ''}`}
                        >
                            All Time
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setPeriod('today')
                                setPage(1)
                            }}
                            className={`period-pill ${period === 'today' ? 'active' : ''}`}
                        >
                            Today
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setPeriod('this_month')
                                setPage(1)
                            }}
                            className={`period-pill ${period === 'this_month' ? 'active' : ''}`}
                        >
                            This Month
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setPeriod('custom')
                                setPage(1)
                            }}
                            className={`period-pill ${period === 'custom' ? 'active' : ''}`}
                        >
                            Custom Range
                        </button>
                    </div>

                    {/* Custom Date Pickers */}
                    {period === 'custom' && (
                        <div className="custom-date-box">
                            <div className="date-input-group">
                                <span className="date-label">From:</span>
                                <input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) => {
                                        setFromDate(e.target.value)
                                        setPage(1)
                                    }}
                                    className="date-input"
                                />
                            </div>
                            <div className="date-input-group">
                                <span className="date-label">To:</span>
                                <input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => {
                                        setToDate(e.target.value)
                                        setPage(1)
                                    }}
                                    className="date-input"
                                />
                            </div>
                        </div>
                    )}

                    {/* Search Field */}
                    <div className="search-box">
                        <Search size={16} color="#94a3b8" />
                        <input
                            type="text"
                            placeholder="Search patient name, ID or barcode..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value)
                                setPage(1)
                            }}
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('')
                                    setPage(1)
                                }}
                                className="search-clear-btn"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Patient Details</th>
                                <th>B2B Partner & Central Lab</th>
                                <th>Tests & Parameters</th>
                                <th>Intake Date & Time</th>
                                <th style={{ textAlign: 'right' }}>B2B Rate / Bill</th>
                                <th style={{ textAlign: 'center' }}>Sample Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoadingSales ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                                        <div className="spinner" style={{ margin: '0 auto', borderColor: '#3b82f6', borderRightColor: 'transparent' }}></div>
                                        <div style={{ marginTop: 12, fontWeight: 600 }}>Loading B2B patient & sales records...</div>
                                    </td>
                                </tr>
                            ) : patients.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                                        <Building2 size={36} color="#cbd5e1" style={{ marginBottom: 12 }} />
                                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', marginBottom: 4 }}>No patient entries found</h3>
                                        <p style={{ fontSize: 13.5, margin: 0 }}>Try changing the selected date period or B2B partner filter.</p>
                                    </td>
                                </tr>
                            ) : (
                                patients.map((patient) => {
                                    return (
                                        <tr key={patient.id}>
                                            {/* Col 1: Patient Details */}
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                                    <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '13.5px' }}>
                                                        {patient.name}
                                                    </span>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748b' }}>
                                                        <span>{patient.age}Y / {patient.gender}</span>
                                                        <span>·</span>
                                                        <span className="font-mono text-primary font-bold">{patient.custom_id}</span>
                                                    </div>
                                                    {patient.vial_barcode && (
                                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px', width: 'fit-content', marginTop: '2px' }}>
                                                            <QrCode size={11} color="#64748b" />
                                                            <span className="font-mono" style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }}>
                                                                {patient.vial_barcode}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Col 2: B2B Partner */}
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '13px' }}>
                                                        {patient.b2b_user?.lab_name || 'B2B Partner'}
                                                    </div>
                                                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                                                        {patient.b2b_user?.name || 'Authorized Client'}
                                                    </div>
                                                    {patient.parent_lab_name && (
                                                        <div className="parent-lab-pill" title={`Central Lab: ${patient.parent_lab_name}`}>
                                                            <span>Central Lab: <strong>{patient.parent_lab_name}</strong></span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Col 3: Tests & Parameters */}
                                            <td>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '320px' }}>
                                                    {patient.tests.length > 0 ? (
                                                        patient.tests.map((t, idx) => (
                                                            <span key={idx} className="test-badge">
                                                                {t}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>
                                                            Standard Clinical Panel
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Col 4: Date & Time */}
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '12.5px' }}>
                                                        {formatExactDate(patient.created_at)}
                                                    </span>
                                                    {patient.collected_at && (
                                                        <span style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                                            Point: {patient.collected_at}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Col 5: Bill Amount */}
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                                                    <span className="font-mono" style={{ fontWeight: 800, color: '#0f172a', fontSize: '14px' }}>
                                                        {formatCurrency(patient.total_amount)}
                                                    </span>
                                                    <span className={`status-pill ${patient.payment_status === 'PAID' ? 'paid' : 'unpaid'}`}>
                                                        {patient.payment_status || 'UNPAID'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Col 6: Sample Status */}
                                            <td style={{ textAlign: 'center' }}>
                                                {patient.is_rejected ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                                                        <span className="badge-rejected">
                                                            <AlertOctagon size={12} />
                                                            <span>Sample Rejected</span>
                                                        </span>
                                                        <span style={{ fontSize: '10.5px', color: '#e11d48', fontWeight: 600 }}>
                                                            {patient.rejection_reason || 'Hemolytic Sample'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="badge-normal">
                                                        <CheckCircle2 size={12} />
                                                        <span>{patient.status || 'Received'}</span>
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.total > 0 && (
                    <div className="pagination-container">
                        <div className="pagination-info">
                            Showing <strong>{Math.min((pagination.current_page - 1) * pagination.per_page + 1, pagination.total)}</strong> to <strong>{Math.min(pagination.current_page * pagination.per_page, pagination.total)}</strong> of <strong>{pagination.total}</strong> records
                        </div>

                        <div className="pagination-controls">
                            <div className="pagination-size">
                                <span>Per page:</span>
                                <select
                                    value={perPage}
                                    onChange={(e) => {
                                        setPerPage(Number(e.target.value))
                                        setPage(1)
                                    }}
                                    className="pagination-select"
                                >
                                    <option value={10}>10</option>
                                    <option value={15}>15</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                </select>
                            </div>

                            <div className="pagination-buttons">
                                <button
                                    type="button"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={pagination.current_page === 1}
                                    className="btn-page"
                                >
                                    Previous
                                </button>
                                <span className="btn-page-indicator">
                                    Page {pagination.current_page} of {pagination.last_page}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))}
                                    disabled={pagination.current_page >= pagination.last_page}
                                    className="btn-page"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                .b2b-page-container {
                    padding: 24px;
                    max-width: 1440px;
                    margin: 0 auto;
                    width: 100%;
                    overflow-x: hidden;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                    font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
                }

                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    flex-wrap: wrap;
                    gap: 16px;
                }

                .page-title {
                    font-size: 24px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                    letter-spacing: -0.02em;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .page-subtitle {
                    font-size: 13.5px;
                    color: #64748b;
                    margin-top: 4px;
                }

                .btn-refresh {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 16px;
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    font-size: 13px;
                    font-weight: 600;
                    color: #334155;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                .btn-refresh:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    color: #0f172a;
                }

                .spin {
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                /* Metrics Grid */
                .metrics-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
                    gap: 16px;
                }

                .metric-card {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    padding: 18px;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
                }

                .metric-icon-wrap {
                    width: 46px;
                    height: 46px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .metric-content {
                    display: flex;
                    flex-direction: column;
                }

                .metric-label {
                    font-size: 11.5px;
                    font-weight: 700;
                    color: #64748b;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                }

                .metric-value {
                    font-size: 22px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 2px 0;
                    letter-spacing: -0.02em;
                }

                .metric-sub {
                    font-size: 11.5px;
                    color: #94a3b8;
                    margin: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    max-width: 180px;
                }

                /* Partner Selector Row */
                .partner-selector-section {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    padding: 16px 20px;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
                }

                .partner-selector-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 12px;
                }
                .selector-title {
                    font-size: 12px;
                    font-weight: 700;
                    color: #475569;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                }
                .selector-count {
                    font-size: 11.5px;
                    color: #64748b;
                    font-weight: 600;
                }

                .partner-cards-scroller {
                    display: flex;
                    gap: 12px;
                    overflow-x: auto;
                    padding-bottom: 6px;
                    -webkit-overflow-scrolling: touch;
                }

                .partner-chip {
                    flex-shrink: 0;
                    width: 230px;
                    background: #f8fafc;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 12px;
                    cursor: pointer;
                    text-align: left;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    transition: all 0.2s ease;
                }
                .partner-chip:hover {
                    border-color: #cbd5e1;
                    background: #f1f5f9;
                }
                .partner-chip.active {
                    border-color: #185e48;
                    background: #ecfdf5;
                    box-shadow: 0 2px 8px rgba(24, 94, 72, 0.1);
                }

                .partner-chip-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 6px;
                }
                .partner-chip-name {
                    font-size: 13px;
                    font-weight: 700;
                    color: #101f1a;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .partner-chip-badge {
                    font-size: 11px;
                    font-weight: 700;
                    padding: 2px 6px;
                    border-radius: 4px;
                    background: #f4f6f5;
                    color: #52635d;
                }
                .partner-chip.active .partner-chip-badge {
                    background: #185e48;
                    color: #ffffff;
                }

                .partner-chip-contact {
                    font-size: 11.5px;
                    color: #64748b;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .partner-chip-stats {
                    display: flex;
                    justify-content: space-between;
                    font-size: 11px;
                    color: #475569;
                    margin-top: 4px;
                    padding-top: 4px;
                    border-top: 1px dashed #e2e8f0;
                }
                .partner-chip.active .partner-chip-stats {
                    border-top-color: #bfdbfe;
                }
                .partner-chip-stats strong {
                    color: #0f172a;
                }

                .partner-parent-tag {
                    font-size: 10px;
                    color: #1e40af;
                    background: #dbeafe;
                    padding: 2px 6px;
                    border-radius: 4px;
                    width: fit-content;
                    margin-top: 2px;
                    font-weight: 600;
                }

                /* Table Card */
                .table-card {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
                }

                .table-header-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 14px 20px;
                    border-bottom: 1px solid #e2e8f0;
                    background: #ffffff;
                    gap: 14px;
                    flex-wrap: wrap;
                }

                .period-pills-bar {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: #f1f5f9;
                    padding: 4px;
                    border-radius: 10px;
                }

                .period-pill {
                    padding: 6px 14px;
                    border-radius: 8px;
                    border: none;
                    background: transparent;
                    color: #64748b;
                    font-size: 12.5px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .period-pill:hover {
                    color: #0f172a;
                }
                .period-pill.active {
                    background: #ffffff;
                    color: #2563eb;
                    font-weight: 700;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
                }

                .custom-date-box {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .date-input-group {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                .date-label {
                    font-size: 11.5px;
                    font-weight: 600;
                    color: #64748b;
                }
                .date-input {
                    padding: 6px 10px;
                    border-radius: 8px;
                    border: 1px solid #cbd5e1;
                    font-size: 12.5px;
                    color: #0f172a;
                    outline: none;
                }

                .search-box {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: #fbfbfa;
                    border: 1px solid #e5e8e6;
                    border-radius: 6px;
                    padding: 7px 12px;
                    width: 280px;
                    max-width: 100%;
                }
                .search-box:focus-within {
                    border-color: #185e48;
                    background: #ffffff;
                }
                .search-box input {
                    border: none;
                    background: transparent;
                    width: 100%;
                    outline: none;
                    font-size: 14px;
                    color: #101f1a;
                }
                .search-clear-btn {
                    background: transparent;
                    border: none;
                    color: #52635d;
                    cursor: pointer;
                    padding: 0;
                    display: flex;
                }

                /* Table */
                .table-responsive {
                    overflow-x: auto;
                    width: 100%;
                    max-width: 100%;
                }
                .custom-table {
                    width: 100%;
                    border-collapse: collapse;
                    text-align: left;
                    font-size: 13px;
                    min-width: 820px;
                }
                .custom-table th {
                    background: #fbfbfa;
                    color: #52635d;
                    font-weight: 700;
                    padding: 12px 18px;
                    border-bottom: 1px solid #e5e8e6;
                    white-space: nowrap;
                    font-size: 11.5px;
                    text-transform: uppercase;
                    letter-spacing: 0.03em;
                }
                .custom-table td {
                    padding: 14px 18px;
                    border-bottom: 1px solid #f1f5f9;
                    vertical-align: middle;
                }
                .custom-table tbody tr:hover {
                    background: #fbfbfa;
                }

                .test-badge {
                    font-size: 11px;
                    font-weight: 600;
                    padding: 2px 7px;
                    border-radius: 4px;
                    background: #ecfdf5;
                    color: #185e48;
                    border: 1px solid #a7f3d0;
                    white-space: nowrap;
                }

                .status-pill {
                    font-size: 10.5px;
                    font-weight: 700;
                    padding: 1px 6px;
                    border-radius: 4px;
                    text-transform: uppercase;
                }
                .status-pill.paid {
                    background: #ecfdf5;
                    color: #059669;
                }
                .status-pill.unpaid {
                    background: #fef2f2;
                    color: #dc2626;
                }

                .badge-rejected {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    padding: 3px 8px;
                    border-radius: 6px;
                    background: #fff1f2;
                    color: #e11d48;
                    font-size: 11px;
                    font-weight: 700;
                    border: 1px solid #ffe4e6;
                }
                .badge-normal {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    padding: 3px 8px;
                    border-radius: 6px;
                    background: #f0fdf4;
                    color: #16a34a;
                    font-size: 11px;
                    font-weight: 600;
                    border: 1px solid #dcfce7;
                }

                .parent-lab-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 11px;
                    color: #475569;
                    background: #f1f5f9;
                    padding: 1px 6px;
                    border-radius: 4px;
                    border: 1px solid #e2e8f0;
                    margin-top: 2px;
                    width: fit-content;
                }

                /* Pagination */
                .pagination-container {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 20px;
                    border-top: 1px solid #e2e8f0;
                    background: #f8fafc;
                    flex-wrap: wrap;
                    gap: 12px;
                    font-size: 13px;
                    color: #64748b;
                }
                .pagination-info strong { color: #0f172a; }
                .pagination-controls { display: flex; align-items: center; gap: 16px; }
                .pagination-size { display: flex; align-items: center; gap: 8px; }
                .pagination-select {
                    padding: 4px 8px;
                    border-radius: 6px;
                    border: 1px solid #cbd5e1;
                    background: #fff;
                    font-size: 12.5px;
                    font-weight: 600;
                }
                .pagination-buttons { display: flex; align-items: center; gap: 6px; }
                .btn-page {
                    padding: 6px 12px;
                    border-radius: 8px;
                    border: 1px solid #e2e8f0;
                    background: #fff;
                    color: #334155;
                    font-size: 12.5px;
                    font-weight: 600;
                    cursor: pointer;
                }
                .btn-page:hover:not(:disabled) {
                    background: #f1f5f9;
                    color: #0f172a;
                }
                .btn-page:disabled {
                    opacity: 0.45;
                    cursor: not-allowed;
                }
                .btn-page-indicator {
                    font-size: 12.5px;
                    font-weight: 600;
                    color: #334155;
                    padding: 0 4px;
                }

                @media (max-width: 768px) {
                    .b2b-page-container {
                        padding: 16px;
                    }
                    .table-header-bar {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    .period-pills-bar {
                        overflow-x: auto;
                        width: 100%;
                    }
                    .search-box {
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    )
}
