'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Receipt from '@icons-d2/react/icons/bill-list-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import Download from '@icons-d2/react/icons/download-linear'
import Printer from '@icons-d2/react/icons/printer-linear'
import Eye from '@icons-d2/react/icons/eye-linear'
import X from '@icons-d2/react/icons/close-circle-linear'
import Building2 from '@icons-d2/react/icons/buildings-2-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import RefreshCw from '@icons-d2/react/icons/refresh-linear'
import TrendingUp from '@icons-d2/react/icons/graph-up-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import Hash from '@icons-d2/react/icons/hashtag-linear'
import FileText from '@icons-d2/react/icons/file-text-linear'
import { SubscriptionTaxInvoiceSheet } from '@/app/components/subscription-tax-invoice'
import { getAdminApiBaseUrl } from '@/app/lib/api'

interface LabInvoice {
    id: number | string
    lab_id: number | string
    invoice_number: string
    order_id?: string
    invoice_date: string
    due_date?: string
    description: string
    sac_code?: string
    base_amount: number | string
    discount_amount?: number | string
    cgst_rate?: number | string
    cgst_amount?: number | string
    sgst_rate?: number | string
    sgst_amount?: number | string
    igst_rate?: number | string
    igst_amount?: number | string
    total_amount: number | string
    status: string
    payment_method?: string
    payment_reference?: string
    lab?: {
        id: number | string
        name: string
        centre_name?: string
        centreName?: string
        phone?: string
        email?: string
        address?: string
        city?: string
        state?: string
        pincode?: string
        gstin?: string
        contact_person?: string
        contactPerson?: string
        plan_price?: number | string
        plan_name?: string
        plan_period?: string
        [key: string]: any
    }
}

// Module-level in-memory cache for instant 0ms transition
let memoryInvoicesCache: {
    invoices: LabInvoice[]
    summary: { total_sale: number; total_revenue: number; total_gst: number; total_count: number }
    totalItems: number
    totalPages: number
    lastSearch: string
} | null = null

export default function AdminInvoicesPage() {
    const [invoices, setInvoices] = useState<LabInvoice[]>(() => memoryInvoicesCache?.invoices || [])
    const [summary, setSummary] = useState(() => memoryInvoicesCache?.summary || { total_sale: 0, total_revenue: 0, total_gst: 0, total_count: 0 })
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState<boolean>(() => !memoryInvoicesCache)
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(15)
    const [totalPages, setTotalPages] = useState(() => memoryInvoicesCache?.totalPages || 1)
    const [totalItems, setTotalItems] = useState(() => memoryInvoicesCache?.totalItems || 0)

    // Modal state for selected invoice
    const [selectedInvoice, setSelectedInvoice] = useState<LabInvoice | null>(null)

    const router = useRouter()

    const fetchInvoices = async (page = currentPage, search = searchTerm, perPage = itemsPerPage, silent = false) => {
        if (!silent && !memoryInvoicesCache) {
            setIsLoading(true)
        }
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()

            const queryParams = new URLSearchParams({
                page: String(page),
                per_page: String(perPage),
                ...(search.trim() ? { search: search.trim() } : {})
            })

            const response = await fetch(`${baseUrl}/api/admin/invoices?${queryParams}`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.status === 401) {
                alert('Session expired. Please log in again.')
                localStorage.removeItem('admin_token')
                router.push('/')
                return
            }

            if (response.ok) {
                const data = await response.json()
                const paginated = data.invoices || data.data
                let fetchedInvoices: LabInvoice[] = []
                let newCurrentPage = 1
                let newTotalPages = 1
                let newTotalItems = 0

                if (paginated && paginated.data) {
                    fetchedInvoices = paginated.data
                    newCurrentPage = paginated.current_page || 1
                    newTotalPages = paginated.last_page || 1
                    newTotalItems = paginated.total || 0
                } else if (Array.isArray(paginated)) {
                    fetchedInvoices = paginated
                    newTotalItems = paginated.length
                    newTotalPages = Math.max(1, Math.ceil(paginated.length / perPage))
                }

                setInvoices(fetchedInvoices)
                setCurrentPage(newCurrentPage)
                setTotalPages(newTotalPages)
                setTotalItems(newTotalItems)

                const newSummary = data.summary ? {
                    total_sale: Number(data.summary.total_sale) || 0,
                    total_revenue: Number(data.summary.total_revenue) || 0,
                    total_gst: Number(data.summary.total_gst) || 0,
                    total_count: Number(data.summary.total_count) || 0
                } : summary

                if (data.summary) {
                    setSummary(newSummary)
                }

                if (!search.trim() && page === 1) {
                    memoryInvoicesCache = {
                        invoices: fetchedInvoices,
                        summary: newSummary,
                        totalItems: newTotalItems,
                        totalPages: newTotalPages,
                        lastSearch: ''
                    }
                }
            }
        } catch (error) {
            console.error('Failed to fetch admin invoices:', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchInvoices(1, searchTerm, itemsPerPage, !!memoryInvoicesCache)
    }, [itemsPerPage])

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        setCurrentPage(1)
        fetchInvoices(1, searchTerm, itemsPerPage)
    }

    const handlePageChange = (newPage: number) => {
        if (newPage < 1 || newPage > totalPages) return
        setCurrentPage(newPage)
        fetchInvoices(newPage, searchTerm, itemsPerPage)
    }

    const formatExactDateTime = (dateString?: string, fallbackString?: string) => {
        let str = dateString
        if ((!str || str.includes('00:00:00') || str.endsWith('T00:00:00.000000Z') || str.endsWith('T00:00:00Z')) && fallbackString) {
            str = fallbackString
        }
        if (!str) return { date: 'N/A', time: '' }
        const d = new Date(str)
        if (isNaN(d.getTime())) return { date: str, time: '' }
        return {
            date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
        }
    }

    const formatCurrency = (amount: number | string | undefined) => {
        const num = Number(amount) || 0
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(num)
    }

    return (
        <div className="invoices-page-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="header-icon-box">
                            <Receipt size={22} color="#185e48" />
                        </div>
                        <h1 className="page-title">GST Tax Invoices &amp; Revenue</h1>
                    </div>
                    <p className="page-subtitle">
                        Official GST-compliant tax invoices automatically generated upon software license purchase and over-quota settlements.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => fetchInvoices(currentPage, searchTerm, itemsPerPage)}
                        className="btn-refresh"
                        title="Refresh Invoices"
                    >
                        <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="metrics-grid">
                {/* Card 1: Total Sale (Realized subscription revenue from paid plans) */}
                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#ecfdf5', color: '#059669' }}>
                        <TrendingUp size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">Total Sale</span>
                        <h3 className="metric-value">{formatCurrency(summary.total_sale)}</h3>
                        <p className="metric-sub">Realized subscription revenue from paid plans</p>
                    </div>
                </div>

                {/* Card 2: Total GST Collected (18%) */}
                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#fdf4ff', color: '#9333ea' }}>
                        <Sparkles size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">Total GST Collected (18%)</span>
                        <h3 className="metric-value">{formatCurrency(summary.total_gst)}</h3>
                        <p className="metric-sub">CGST (9%) + SGST (9%) / IGST (18%)</p>
                    </div>
                </div>

                {/* Card 3: Total Tax Invoices */}
                <div className="metric-card">
                    <div className="metric-icon-wrap" style={{ background: '#fffbeb', color: '#d97706' }}>
                        <Hash size={22} />
                    </div>
                    <div className="metric-content">
                        <span className="metric-label">Total Tax Invoices</span>
                        <h3 className="metric-value">{summary.total_count || totalItems}</h3>
                        <p className="metric-sub">Generated automatically via PayU</p>
                    </div>
                </div>
            </div>

            {/* Table & Controls Section */}
            <div className="table-card">
                {/* Search & Actions Bar */}
                <div className="table-header-bar">
                    <form onSubmit={handleSearch} className="search-box">
                        <Search size={18} color="#94a3b8" />
                        <input
                            type="text"
                            placeholder="Search by Invoice #, Order ID, Lab Name, Phone, or City..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchTerm('')
                                    fetchInvoices(1, '', itemsPerPage)
                                }}
                                className="search-clear-btn"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </form>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#64748b' }}>
                            Total <strong>{totalItems}</strong> Invoices
                        </span>
                    </div>
                </div>

                {/* Invoices Table */}
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th style={{ width: '18%' }}>Invoice &amp; Order ID</th>
                                <th style={{ width: '25%' }}>Diagnostic Centre</th>
                                <th style={{ width: '18%' }}>Plan / Item</th>
                                <th style={{ width: '13%' }}>Date &amp; Time (IST)</th>
                                <th style={{ width: '15%', textAlign: 'right' }}>Amount &amp; GST</th>
                                <th style={{ width: '11%', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading && invoices.length === 0 ? (
                                [...Array(5)].map((_, idx) => (
                                    <tr key={idx} className="skeleton-row">
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <div className="skeleton-shimmer" style={{ width: 110, height: 14, borderRadius: 4 }}></div>
                                                <div className="skeleton-shimmer" style={{ width: 70, height: 12, borderRadius: 4 }}></div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <div className="skeleton-shimmer" style={{ width: 34, height: 34, borderRadius: 8, flexShrink: 0 }}></div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                                    <div className="skeleton-shimmer" style={{ width: 130, height: 13, borderRadius: 4 }}></div>
                                                    <div className="skeleton-shimmer" style={{ width: 80, height: 10, borderRadius: 4 }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="skeleton-shimmer" style={{ width: 120, height: 14, borderRadius: 4 }}></div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                <div className="skeleton-shimmer" style={{ width: 75, height: 12, borderRadius: 4 }}></div>
                                                <div className="skeleton-shimmer" style={{ width: 50, height: 10, borderRadius: 4 }}></div>
                                            </div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                                                <div className="skeleton-shimmer" style={{ width: 70, height: 14, borderRadius: 4 }}></div>
                                                <div className="skeleton-shimmer" style={{ width: 95, height: 10, borderRadius: 4 }}></div>
                                            </div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div className="skeleton-shimmer" style={{ width: 64, height: 28, borderRadius: 6, marginLeft: 'auto' }}></div>
                                        </td>
                                    </tr>
                                ))
                            ) : invoices.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '56px 20px', color: '#64748b' }}>
                                        <Receipt size={36} color="#94a3b8" style={{ marginBottom: 12, opacity: 0.5 }} />
                                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', marginBottom: 4 }}>No tax invoices found</h3>
                                        <p style={{ fontSize: 13, margin: 0 }}>Official invoices generate automatically when labs complete plan purchases.</p>
                                    </td>
                                </tr>
                            ) : (
                                invoices.map((inv) => {
                                    const { date, time } = formatExactDateTime(inv.invoice_date, (inv as any).created_at || (inv as any).createdAt)
                                    const orderId = inv.order_id || `OD${inv.id}`
                                    const labName = inv.lab?.centre_name || inv.lab?.centreName || inv.lab?.name || 'Laboratory User'
                                    const city = inv.lab?.city || inv.lab?.state || 'India'
                                    const is6M = Boolean(
                                        inv.description?.toLowerCase().includes('6 month') ||
                                        inv.description?.toLowerCase().includes('6-month') ||
                                        inv.description?.toLowerCase().includes('semi-annual') ||
                                        Number(inv.base_amount) === 17099 ||
                                        Number(inv.base_amount) === 3999 ||
                                        Number(inv.base_amount) === 2499 ||
                                        Number(inv.lab?.plan_price) === 17099 ||
                                        Number(inv.lab?.plan_price) === 3999 ||
                                        inv.lab?.plan_name?.toLowerCase().includes('6 month') ||
                                        inv.lab?.plan_name?.toLowerCase().includes('6-month') ||
                                        inv.lab?.plan_period?.toLowerCase().includes('6 month')
                                    )
                                    const rawBase = Number(inv.base_amount) || 0
                                    const taxable = (rawBase > 0 && !(is6M && (rawBase === 29000 || rawBase === 5999))) ? rawBase : (is6M ? 17099 : 29000)
                                    const gstVal = Math.round(taxable * 0.18 * 100) / 100
                                    const total = Math.round(taxable * 1.18 * 100) / 100

                                    return (
                                        <tr key={inv.id}>
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <FileText size={14} color="#185e48" style={{ flexShrink: 0 }} />
                                                        <span className="font-mono" style={{ fontWeight: 700, color: '#0f172a', fontSize: '12.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={inv.invoice_number || `CCS/2026-27/${inv.id}`}>
                                                            {inv.invoice_number || `CCS/2026-27/${inv.id}`}
                                                        </span>
                                                    </div>
                                                    <span className="order-id-badge font-mono" title={`Order ID: ${orderId}`}>
                                                        {orderId}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div className="lab-avatar-square" style={{ background: '#f0fdf4', width: 34, height: 34 }}>
                                                        <Building2 size={16} color="#16a34a" />
                                                    </div>
                                                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                                                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={labName}>
                                                            {labName}
                                                        </div>
                                                        <div style={{ fontSize: '11.5px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {city} · {inv.lab?.phone || 'No phone'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ fontWeight: 600, color: '#334155', fontSize: '12.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={inv.description || 'Pathology LIS Platform License'}>
                                                        {inv.description || 'Pathology LIS Platform License'}
                                                    </div>
                                                    <span style={{ fontSize: '11px', color: '#64748b' }}>SAC: {inv.sac_code || '998314'}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                    <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '12.5px' }}>{date}</span>
                                                    <span className="font-mono" style={{ fontSize: '11px', color: '#64748b' }}>{time}</span>
                                                </div>
                                            </td>

                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                                    <span className="font-mono" style={{ fontWeight: 800, color: '#0f172a', fontSize: '13.5px' }}>
                                                        {formatCurrency(total)}
                                                    </span>
                                                    <span style={{ fontSize: '10.5px', color: '#64748b' }}>
                                                        Base: {formatCurrency(taxable)} + GST: {formatCurrency(gstVal)}
                                                    </span>
                                                </div>
                                            </td>

                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                                                    <button
                                                        onClick={() => setSelectedInvoice(inv)}
                                                        className="btn-action btn-view"
                                                        title="View &amp; Print GST Tax Invoice"
                                                    >
                                                        <Eye size={13} />
                                                        <span>View</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {totalItems > 0 && (
                    <div className="pagination-container">
                        <div className="pagination-info">
                            Showing <strong>{Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}</strong> to <strong>{Math.min(currentPage * itemsPerPage, totalItems)}</strong> of <strong>{totalItems}</strong> invoices
                        </div>

                        <div className="pagination-controls">
                            <div className="pagination-size">
                                <span>Rows per page:</span>
                                <select
                                    value={itemsPerPage}
                                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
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
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="btn-page"
                                >
                                    Previous
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .filter((p) => {
                                        if (totalPages <= 7) return true
                                        if (p === 1 || p === totalPages) return true
                                        return Math.abs(p - currentPage) <= 1
                                    })
                                    .map((p, idx, arr) => {
                                        const prev = arr[idx - 1]
                                        const showEllipsis = prev && p - prev > 1

                                        return (
                                            <React.Fragment key={p}>
                                                {showEllipsis && <span className="pagination-ellipsis">...</span>}
                                                <button
                                                    type="button"
                                                    onClick={() => handlePageChange(p)}
                                                    className={`btn-page-number ${currentPage === p ? 'active' : ''}`}
                                                >
                                                    {p}
                                                </button>
                                            </React.Fragment>
                                        )
                                    })}

                                <button
                                    type="button"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="btn-page"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* View Tax Invoice Modal */}
            {selectedInvoice && (
                <div className="invoice-modal-backdrop" onClick={() => setSelectedInvoice(null)}>
                    <div onClick={(e) => e.stopPropagation()} className="animate-scale-in flex justify-center w-full max-w-[900px]">
                        {(() => {
                            const isSelected6M = Boolean(
                                selectedInvoice.description?.toLowerCase().includes('6 month') ||
                                selectedInvoice.description?.toLowerCase().includes('6-month') ||
                                selectedInvoice.description?.toLowerCase().includes('semi-annual') ||
                                Number(selectedInvoice.base_amount) === 17099 ||
                                Number(selectedInvoice.base_amount) === 3999 ||
                                Number(selectedInvoice.base_amount) === 2499 ||
                                Number(selectedInvoice.lab?.plan_price) === 17099 ||
                                Number(selectedInvoice.lab?.plan_price) === 3999 ||
                                selectedInvoice.lab?.plan_name?.toLowerCase().includes('6 month') ||
                                selectedInvoice.lab?.plan_name?.toLowerCase().includes('6-month') ||
                                selectedInvoice.lab?.plan_period?.toLowerCase().includes('6 month')
                            )
                            const selBase = Number(selectedInvoice.base_amount) || 0
                            const effectiveBase = (selBase > 0 && !(isSelected6M && (selBase === 29000 || selBase === 5999)))
                                ? selBase
                                : (isSelected6M ? 17099 : 29000)
                            const effectiveCgst = Math.round(effectiveBase * 0.09 * 100) / 100
                            const effectiveSgst = Math.round(effectiveBase * 0.09 * 100) / 100
                            const effectiveTotal = Math.round(effectiveBase * 1.18 * 100) / 100

                            return (
                                <SubscriptionTaxInvoiceSheet
                                    invoice={{
                                        id: selectedInvoice.id,
                                        orderId: selectedInvoice.order_id,
                                        invoiceNumber: selectedInvoice.invoice_number,
                                        invoiceDate: selectedInvoice.invoice_date,
                                        createdAt: (selectedInvoice as any).created_at || (selectedInvoice as any).createdAt,
                                        planName: selectedInvoice.description || (isSelected6M ? '6 Months Professional Plan' : 'Enterprise Annual Plan'),
                                        planDuration: isSelected6M ? '6_MONTHS' : '1_YEAR',
                                        description: selectedInvoice.description,
                                        sacCode: selectedInvoice.sac_code || '998314',
                                        baseAmount: effectiveBase,
                                        discount: Number(selectedInvoice.discount_amount) || 0,
                                        cgstRate: Number(selectedInvoice.cgst_rate) || 9,
                                        cgstAmount: effectiveCgst,
                                        sgstRate: Number(selectedInvoice.sgst_rate) || 9,
                                        sgstAmount: effectiveSgst,
                                        igstRate: Number(selectedInvoice.igst_rate) || 18,
                                        igstAmount: 0,
                                        totalAmount: (isSelected6M && (Number(selectedInvoice.total_amount) === 34220 || Number(selectedInvoice.total_amount) === 7078.82 || Number(selectedInvoice.total_amount) === 7079)) ? effectiveTotal : (Number(selectedInvoice.total_amount) || effectiveTotal),
                                        status: selectedInvoice.status || 'PAID',
                                        paymentMethod: selectedInvoice.payment_method || 'Online PayU Checkout',
                                        transactionId: selectedInvoice.payment_reference,
                                        customer: {
                                            name: selectedInvoice.lab?.centre_name || selectedInvoice.lab?.centreName || selectedInvoice.lab?.name || 'Laboratory User',
                                            contactPerson: selectedInvoice.lab?.contact_person || selectedInvoice.lab?.contactPerson || selectedInvoice.lab?.name,
                                            address: selectedInvoice.lab?.address,
                                            city: selectedInvoice.lab?.city,
                                            state: selectedInvoice.lab?.state || 'Uttar Pradesh',
                                            pincode: selectedInvoice.lab?.pincode,
                                            gstin: selectedInvoice.lab?.gstin,
                                            phone: selectedInvoice.lab?.phone,
                                            email: selectedInvoice.lab?.email
                                        }
                                    }}
                                    onClose={() => setSelectedInvoice(null)}
                                />
                            )
                        })()}
                    </div>
                </div>
            )}

            <style>{`
                .invoices-page-container {
                    padding: 28px 48px;
                    max-width: 1480px;
                    margin: 0 auto;
                    width: 100%;
                    overflow-x: hidden;
                    box-sizing: border-box;
                }

                @media (max-width: 1024px) {
                    .invoices-page-container {
                        padding: 20px 24px;
                    }
                }

                @media (max-width: 640px) {
                    .invoices-page-container {
                        padding: 16px 12px;
                    }
                }

                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 24px;
                    flex-wrap: wrap;
                    gap: 16px;
                }

                .header-icon-box {
                    width: 44px;
                    height: 44px;
                    border-radius: 8px;
                    background: #ecfdf5;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .page-title {
                    font-size: 24px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                    letter-spacing: -0.02em;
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
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 20px;
                    margin-bottom: 28px;
                }

                .metric-card {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
                }

                .metric-icon-wrap {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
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
                    font-size: 12px;
                    font-weight: 700;
                    color: #64748b;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                }

                .metric-value {
                    font-size: 24px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 4px 0 2px 0;
                    letter-spacing: -0.02em;
                }

                .metric-sub {
                    font-size: 12px;
                    color: #94a3b8;
                    margin: 0;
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
                    padding: 16px 20px;
                    border-bottom: 1px solid #e2e8f0;
                    background: #ffffff;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                .search-box {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    padding: 8px 14px;
                    width: 100%;
                    max-width: 460px;
                    transition: all 0.2s ease;
                }

                .search-box:focus-within {
                    border-color: #185e48;
                    background: #ffffff;
                    box-shadow: 0 0 0 3px rgba(24, 94, 72, 0.1);
                }

                .search-box input {
                    border: none;
                    background: transparent;
                    width: 100%;
                    outline: none;
                    font-size: 13.5px;
                    color: #0f172a;
                }

                .search-clear-btn {
                    background: transparent;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                    padding: 2px;
                    display: flex;
                    align-items: center;
                }

                .table-responsive {
                    overflow-x: hidden;
                    width: 100%;
                }

                .custom-table {
                    width: 100%;
                    table-layout: fixed;
                    border-collapse: collapse;
                    text-align: left;
                    font-size: 13px;
                }

                .custom-table th {
                    background: #f8fafc;
                    color: #475569;
                    font-weight: 700;
                    padding: 11px 14px;
                    border-bottom: 1px solid #e2e8f0;
                    white-space: nowrap;
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                }

                .custom-table td {
                    padding: 11px 14px;
                    border-bottom: 1px solid #f1f5f9;
                    vertical-align: middle;
                    color: #334155;
                    overflow: hidden;
                }

                .custom-table tbody tr:hover {
                    background: #f8fafc;
                }

                .skeleton-shimmer {
                    background: #eef1ef;
                }

                .order-id-badge {
                    display: inline-block;
                    font-size: 11px;
                    font-weight: 700;
                    background: #ecfdf5;
                    color: #185e48;
                    padding: 1px 6px;
                    border-radius: 4px;
                    border: 1px solid #a7f3d0;
                    margin-top: 2px;
                    width: fit-content;
                }

                .lab-avatar-square {
                    width: 38px;
                    height: 38px;
                    border-radius: 6px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .badge {
                    padding: 4px 10px;
                    border-radius: 4px;
                    font-size: 11px;
                    font-weight: 700;
                    display: inline-block;
                    white-space: nowrap;
                }

                .badge-active {
                    background: #ecfdf5;
                    color: #059669;
                    border: 1px solid #a7f3d0;
                }

                .btn-action {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 7px 14px;
                    border-radius: 6px;
                    font-size: 12.5px;
                    font-weight: 600;
                    border: none;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .btn-view {
                    background: #ecfdf5;
                    color: #185e48;
                    border: 1px solid #a7f3d0;
                }

                .btn-view:hover {
                    background: #185e48;
                    color: #ffffff;
                }

                /* Pagination */
                .pagination-container {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 14px 20px;
                    border-top: 1px solid #e2e8f0;
                    background: #f8fafc;
                    flex-wrap: wrap;
                    gap: 12px;
                    font-size: 13px;
                    color: #64748b;
                }

                .pagination-info strong {
                    color: #0f172a;
                }

                .pagination-controls {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: wrap;
                }

                .pagination-size {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .pagination-select {
                    padding: 4px 8px;
                    border-radius: 6px;
                    border: 1px solid #cbd5e1;
                    background: #fff;
                    color: #0f172a;
                    font-size: 13px;
                    font-weight: 600;
                    outline: none;
                    cursor: pointer;
                }

                .pagination-buttons {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .btn-page {
                    padding: 6px 12px;
                    border-radius: 8px;
                    border: 1px solid #e2e8f0;
                    background: #fff;
                    color: #334155;
                    font-size: 12.5px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }

                .btn-page:hover:not(:disabled) {
                    background: #f1f5f9;
                    color: #0f172a;
                    border-color: #cbd5e1;
                }

                .btn-page:disabled {
                    opacity: 0.45;
                    cursor: not-allowed;
                }

                .btn-page-number {
                    min-width: 32px;
                    height: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px;
                    border: 1px solid transparent;
                    background: transparent;
                    color: #475569;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }

                .btn-page-number:hover {
                    background: #f1f5f9;
                    color: #0f172a;
                }

                .btn-page-number.active {
                    background: #185e48;
                    color: #ffffff;
                    font-weight: 700;
                }

                .pagination-ellipsis {
                    padding: 0 4px;
                    color: #94a3b8;
                    font-size: 14px;
                }

                /* Modal Backdrop & Dialog */
                .invoice-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 9999;
                    background: rgba(16, 31, 26, 0.7);
                    backdrop-filter: blur(6px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 24px 32px;
                    box-sizing: border-box;
                }

                .invoice-modal-dialog {
                    background: #ffffff;
                    border-radius: 8px;
                    width: 100%;
                    max-width: 920px;
                    max-height: 90vh;
                    margin: 0 auto;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    overflow: hidden;
                }

                .invoice-modal-bar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 16px 24px;
                    border-bottom: 1px solid #e5e8e6;
                    background: #fbfbfa;
                }

                .btn-print {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 16px;
                    background: #185e48;
                    color: #ffffff;
                    border: none;
                    border-radius: 6px;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .btn-print:hover {
                    background: #134e3b;
                }

                .btn-close-modal {
                    background: transparent;
                    border: none;
                    color: #64748b;
                    cursor: pointer;
                    padding: 4px;
                    border-radius: 6px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .btn-close-modal:hover {
                    background: #e2e8f0;
                    color: #0f172a;
                }

                .invoice-modal-body {
                    padding: 24px;
                    overflow-y: auto;
                    background: #f1f5f9;
                }

                .tax-invoice-sheet {
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
                }

                .spinner {
                    width: 24px;
                    height: 24px;
                    border: 3px solid #e2e8f0;
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                }

                .animate-scale-in {
                    animation: scaleIn 0.2s ease-out forwards;
                }

                @keyframes scaleIn {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }

                .font-mono {
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                }
            `}</style>
        </div>
    )
}
