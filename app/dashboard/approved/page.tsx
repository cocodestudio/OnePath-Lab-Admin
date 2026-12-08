'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
    CheckCircle, 
    Search, 
    Building, 
    Ban, 
    Eye, 
    Trash2, 
    PlayCircle, 
    ChevronDown, 
    ChevronUp, 
    Mail, 
    Phone, 
    Users, 
    Calendar, 
    Crown, 
    Clock, 
    CheckCircle2, 
    X, 
    CreditCard, 
    Sparkles,
    CalendarDays,
    Building2,
    SlidersHorizontal,
    Plus,
    Minus,
    ArrowRight,
    KeyRound
} from 'lucide-react'
import { getAdminApiBaseUrl } from '@/app/lib/api'
import { LabCatalogModal } from '@/app/components/LabCatalogModal'

// Module-level in-memory cache for instant 0ms transitions
let memoryApprovedLabsCache: any[] | null = null

export default function ApprovedLabs() {
    const [labs, setLabs] = useState<any[]>(() => memoryApprovedLabsCache || [])
    const [activeTab, setActiveTab] = useState<'admin' | 'b2b' | 'cc'>('admin')
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState<boolean>(() => !memoryApprovedLabsCache)
    const [expandedLabId, setExpandedLabId] = useState<number | null>(null)
    
    // Subscription Modal State
    const [subModalLab, setSubModalLab] = useState<any | null>(null)
    const [subTab, setSubTab] = useState<'presets' | 'exact_date' | 'quick_adjust'>('presets')
    const [planType, setPlanType] = useState<'6month' | '1year' | 'trial_7' | 'custom'>('1year')
    const [customDays, setCustomDays] = useState<number>(30)
    const [customPrice, setCustomPrice] = useState<number>(0)
    const [exactExpiryDate, setExactExpiryDate] = useState<string>('')
    const [deltaDays, setDeltaDays] = useState<number>(7)
    const [paymentRef, setPaymentRef] = useState<string>('')
    const [isSavingSub, setIsSavingSub] = useState<boolean>(false)
    const [isResettingPassword, setIsResettingPassword] = useState<number | null>(null)

    const router = useRouter()

    const fetchApprovedLabs = async (silent = false) => {
        if (!silent && !memoryApprovedLabsCache) {
            setIsLoading(true)
        }
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()

            const response = await fetch(`${baseUrl}/api/admin/approved-users`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.status === 401) {
                console.error("401 Error: Token is invalid or expired. Redirecting to login.")
                alert("Session expired. Please log in again.");
                localStorage.removeItem('admin_token');
                document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;";
                setIsLoading(false)
                router.push('/')
                return
            }

            const data = await response.json()
            const labsList = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : (Array.isArray(data?.users) ? data.users : []))
            if (response.ok && Array.isArray(labsList)) {
                const formattedData = labsList.map((lab: any) => ({
                    ...lab,
                    lab_name: lab.lab_name || lab.labName || lab.lab?.name || lab.lab?.centre_name || lab.lab?.centreName || 'Diagnostic Laboratory',
                    labName: lab.lab_name || lab.labName || lab.lab?.name || lab.lab?.centre_name || lab.lab?.centreName || 'Diagnostic Laboratory',
                    created_at: lab.created_at || lab.createdAt || lab.lab?.created_at || lab.lab?.createdAt || '',
                    createdAt: lab.created_at || lab.createdAt || lab.lab?.created_at || lab.lab?.createdAt || '',
                    status: lab.status || 'active'
                }))
                memoryApprovedLabsCache = formattedData
                setLabs(formattedData)
            }
        } catch (error) {
            console.error("Fetch Error:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        // If cached, fetch silently in background (SWR pattern)
        fetchApprovedLabs(!!memoryApprovedLabsCache)

        const handleGlobalSearch = (e: any) => {
            setSearchTerm(e.detail || '')
        }
        window.addEventListener('admin-global-search', handleGlobalSearch)

        if (typeof window !== 'undefined') {
            const initialQ = new URLSearchParams(window.location.search).get('q')
            if (initialQ) setSearchTerm(initialQ)
        }

        return () => {
            window.removeEventListener('admin-global-search', handleGlobalSearch)
        }
    }, [])

    const [catalogModalLab, setCatalogModalLab] = useState<any | null>(null)

    const toggleExpand = (id: number) => {
        setExpandedLabId(expandedLabId === id ? null : id)
    }

    const handleOpenSubModal = (lab: any) => {
        setSubModalLab(lab)
        setSubTab('presets')
        setPlanType('1year')
        setPaymentRef('')
        setCustomDays(30)
        setCustomPrice(5999)

        const currentExp = lab.lab?.plan_expires_at || lab.trial_ends_at
        if (currentExp) {
            const d = new Date(currentExp)
            if (!isNaN(d.getTime())) {
                setExactExpiryDate(d.toISOString().split('T')[0])
            } else {
                const today = new Date()
                today.setDate(today.getDate() + 365)
                setExactExpiryDate(today.toISOString().split('T')[0])
            }
        } else {
            const today = new Date()
            today.setDate(today.getDate() + 365)
            setExactExpiryDate(today.toISOString().split('T')[0])
        }
        setDeltaDays(7)
    }

    const handleSaveSubscription = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!subModalLab) return

        setIsSavingSub(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()

            let payload: any = {
                user_id: subModalLab.id,
                payment_ref: paymentRef,
            }

            if (subTab === 'exact_date') {
                if (!exactExpiryDate) {
                    alert('Please select an expiry date.')
                    setIsSavingSub(false)
                    return
                }
                payload.exact_expiry_date = exactExpiryDate
                payload.price = customPrice || 0
            } else if (subTab === 'quick_adjust') {
                if (!deltaDays || deltaDays === 0) {
                    alert('Please specify the number of days to adjust.')
                    setIsSavingSub(false)
                    return
                }
                payload.delta_days = deltaDays
                payload.price = customPrice || 0
            } else {
                // Preset plans
                let price = 5999
                let durationDays = 365

                if (planType === '6month') {
                    price = 3999
                    durationDays = 180
                } else if (planType === 'trial_7') {
                    price = 0
                    durationDays = 7
                } else if (planType === 'custom') {
                    price = customPrice
                    durationDays = customDays
                }

                payload.plan_type = planType
                payload.duration_days = durationDays
                payload.price = price
            }

            const res = await fetch(`${baseUrl}/api/admin/update-subscription`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            })

            const data = await res.json()

            if (res.ok) {
                alert(data.message || 'Subscription updated successfully!')
                const newPlanExpiresAt = data.user?.lab?.plan_expires_at || data.user?.plan_expires_at || data.user?.trial_ends_at;
                const updatedLabs = labs.map(l => l.id === subModalLab.id ? {
                    ...l,
                    trial_ends_at: data.user?.trial_ends_at || l.trial_ends_at,
                    trialEndsAt: data.user?.trial_ends_at || l.trialEndsAt,
                    lab: data.user?.lab || l.lab,
                    plan_expires_at: newPlanExpiresAt || l.plan_expires_at,
                    planExpiresAt: newPlanExpiresAt || l.planExpiresAt,
                    status: data.user?.status || (data.user?.lab?.plan_status === 'Expired' ? 'expired' : l.status)
                } : l)
                setLabs(updatedLabs)
                memoryApprovedLabsCache = updatedLabs
                setSubModalLab(null)
            } else {
                alert('Failed to update subscription: ' + (data.message || res.status))
            }
        } catch (error) {
            alert('Error updating subscription.')
        } finally {
            setIsSavingSub(false)
        }
    }

    const handleResetPassword = async (lab: any) => {
        const labName = lab.lab_name || lab.labName || lab.name || 'this laboratory';
        const userEmail = lab.email || '';
        const confirmed = window.confirm(
            `Are you sure you want to reset password for "${labName}" (${userEmail})?\n\n` +
            `• Password will be set to: onepathlab\n` +
            `• Any login attempt lockout (Too many attempts) will be cleared\n\n` +
            `Click OK to reset now.`
        );

        if (!confirmed) return;

        setIsResettingPassword(lab.id);
        try {
            const token = localStorage.getItem('admin_token');
            const baseUrl = getAdminApiBaseUrl();

            const res = await fetch(`${baseUrl}/api/admin/reset-user-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ user_id: lab.id })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                alert(`Password Reset Successful!\n\nLaboratory: ${labName}\nEmail: ${userEmail}\nNew Password: onepathlab\n\nUser can now log in using 'onepathlab'.`);
            } else {
                alert(`Reset Failed: ${data.message || 'Unable to reset password.'}`);
            }
        } catch (err: any) {
            alert(`Error resetting password: ${err.message || 'Network error'}`);
        } finally {
            setIsResettingPassword(null);
        }
    }

    const handleToggleSuspend = async (id: number, labName: string, currentStatus: string) => {
        const isSuspending = currentStatus !== 'suspended';
        const actionText = isSuspending ? 'SUSPEND' : 'UNSUSPEND';

        if (confirm(`Are you sure you want to ${actionText} access for ${labName}?`)) {
            try {
                const token = localStorage.getItem('admin_token');
                const baseUrl = getAdminApiBaseUrl()

                const response = await fetch(`${baseUrl}/api/admin/suspend-user`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({ id })
                });

                if (response.ok) {
                    const updatedLabs = labs.map(lab => lab.id === id ? { 
                        ...lab, 
                        status: isSuspending ? 'suspended' : 'active',
                        lab: lab.lab ? { ...lab.lab, plan_status: isSuspending ? 'Suspended' : 'Active' } : lab.lab
                    } : lab);
                    setLabs(updatedLabs);
                    memoryApprovedLabsCache = updatedLabs;
                    alert(`${labName} status updated successfully.`);
                } else {
                    alert('Action failed. Status code: ' + response.status);
                }
            } catch (error) {
                alert('Action failed. Check console.');
                console.error(error);
            }
        }
    }

    const handleDelete = async (id: number, labName: string) => {
        if (confirm(`⚠️ WARNING: Are you sure you want to permanently DELETE ${labName}?`)) {
            try {
                const token = localStorage.getItem('admin_token');
                const baseUrl = getAdminApiBaseUrl()

                const response = await fetch(`${baseUrl}/api/admin/reject-user`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({ id })
                });

                if (response.ok) {
                    const updatedLabs = labs.filter(lab => lab.id !== id);
                    setLabs(updatedLabs);
                    memoryApprovedLabsCache = updatedLabs;
                    if (expandedLabId === id) setExpandedLabId(null);
                    alert(`${labName} deleted successfully.`);
                } else {
                    alert('Deletion failed. Status code: ' + response.status);
                }
            } catch (error) {
                alert('Deletion failed.');
            }
        }
    }

    const adminLabs = labs.filter(l => !l.role || l.role === 'ADMIN')
    const b2bLabs = labs.filter(l => l.role === 'B2B')
    const ccLabs = labs.filter(l => l.role === 'COLLECTION_CENTER')

    const currentTabLabs = activeTab === 'admin' ? adminLabs : (activeTab === 'b2b' ? b2bLabs : ccLabs)

    const query = searchTerm.toLowerCase().trim()
    const filteredLabs = currentTabLabs.filter(lab => {
        if (!query) return true
        const labName = (lab.lab_name || '').toLowerCase()
        const ownerName = (lab.name || '').toLowerCase()
        const email = (lab.email || '').toLowerCase()
        const phone = (lab.phone || '').toLowerCase()
        const parentLab = (lab.parent_lab_name || '').toLowerCase()
        const parentAdmin = (lab.parent_admin_name || '').toLowerCase()
        const parentPhone = (lab.parent_admin_phone || '').toLowerCase()

        return labName.includes(query) ||
               ownerName.includes(query) ||
               email.includes(query) ||
               phone.includes(query) ||
               parentLab.includes(query) ||
               parentAdmin.includes(query) ||
               parentPhone.includes(query)
    })

    const [currentPage, setCurrentPage] = useState<number>(1)
    const [itemsPerPage, setItemsPerPage] = useState<number>(10)

    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm, activeTab])

    const totalPages = Math.max(1, Math.ceil(filteredLabs.length / itemsPerPage))
    const paginatedLabs = filteredLabs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

    const formatDate = (dateString?: any) => {
        if (!dateString) return 'N/A'
        const date = new Date(dateString)
        if (isNaN(date.getTime()) || date.getFullYear() <= 1970) return 'N/A'
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    }

    // Helper to calculate target expiry for real-time preview in modal
    const getPreviewNewExpiry = () => {
        if (!subModalLab) return 'N/A'
        const currentExpStr = subModalLab.plan_expires_at || subModalLab.planExpiresAt || subModalLab.lab?.plan_expires_at || subModalLab.lab?.planExpiresAt || subModalLab.trial_ends_at || subModalLab.trialEndsAt
        let baseDate = currentExpStr ? new Date(currentExpStr) : new Date()
        if (isNaN(baseDate.getTime()) || baseDate.getTime() < Date.now()) {
            baseDate = new Date()
        }

        if (subTab === 'exact_date') {
            if (!exactExpiryDate) return 'Please select date'
            return formatDate(exactExpiryDate)
        }

        if (subTab === 'quick_adjust') {
            const preview = new Date(baseDate.getTime() + (deltaDays * 24 * 60 * 60 * 1000))
            return formatDate(preview.toISOString())
        }

        // presets
        let daysToAdd = 365
        if (planType === '6month') daysToAdd = 180
        else if (planType === 'trial_7') daysToAdd = 7
        else if (planType === 'custom') daysToAdd = customDays || 30

        const preview = new Date(baseDate.getTime() + (daysToAdd * 24 * 60 * 60 * 1000))
        return formatDate(preview.toISOString())
    }

    const getPlanBadge = (lab: any) => {
        const labObj = lab.lab || {}
        const planName = labObj.plan_name || labObj.planName || (lab.plan_type ? `${lab.plan_type.toUpperCase()} Plan` : '7-Day Free Trial')
        const expiresAt = lab.plan_expires_at || lab.planExpiresAt || labObj.plan_expires_at || labObj.planExpiresAt || lab.trial_ends_at || lab.trialEndsAt
        const status = (labObj.plan_status || lab.status || '').toLowerCase()

        let isExpired = false
        let daysLeft = 0

        if (status === 'expired' || status === 'suspended') {
            isExpired = true
        }

        if (expiresAt) {
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const expDate = new Date(expiresAt)
            expDate.setHours(0, 0, 0, 0)
            if (expDate.getTime() <= today.getTime()) {
                isExpired = true
                daysLeft = 0
            } else {
                daysLeft = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
            }
        }

        if (isExpired) {
            return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span className="badge" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                        Expired ({formatDate(expiresAt)})
                    </span>
                    <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 600 }}>Needs Renewal</span>
                </div>
            )
        }

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span className="badge" style={{
                    background: planName.includes('Year') ? '#eff6ff' : (planName.includes('6') ? '#f5f3ff' : '#ecfdf5'),
                    color: planName.includes('Year') ? '#2563eb' : (planName.includes('6') ? '#7c3aed' : '#059669'),
                    border: '1px solid rgba(0,0,0,0.05)'
                }}>
                    {planName}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                    Expires: {formatDate(expiresAt)} ({daysLeft > 0 ? `${daysLeft}d left` : 'Today'})
                </span>
            </div>
        )
    }

    return (
        <div className="approved-container animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CheckCircle size={28} color="#10b981" /> Approved Labs & Subscriptions
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>
                        Manage active laboratories, assign plans, adjust trial/expiry dates, or toggle lab access.
                    </p>
                </div>

                <div className="header-actions">
                    <div className="local-search">
                        <Search size={18} color="#94a3b8" />
                        <input
                            type="text"
                            placeholder="Search by lab name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* 3 Portal Categories Tabs */}
            <div className="portal-tabs-bar">
                <button
                    type="button"
                    className={`portal-tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
                    onClick={() => setActiveTab('admin')}
                >
                    <Building size={16} />
                    <span>Lab Admins</span>
                    <span className="tab-count-pill">{adminLabs.length}</span>
                </button>

                <button
                    type="button"
                    className={`portal-tab-btn ${activeTab === 'b2b' ? 'active' : ''}`}
                    onClick={() => setActiveTab('b2b')}
                >
                    <Building2 size={16} />
                    <span>B2B Partners</span>
                    <span className="tab-count-pill">{b2bLabs.length}</span>
                </button>

                <button
                    type="button"
                    className={`portal-tab-btn ${activeTab === 'cc' ? 'active' : ''}`}
                    onClick={() => setActiveTab('cc')}
                >
                    <Users size={16} />
                    <span>Collection Centers (CC)</span>
                    <span className="tab-count-pill">{ccLabs.length}</span>
                </button>
            </div>

            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th style={{ width: '28%' }}>{activeTab === 'admin' ? 'Lab Details' : (activeTab === 'b2b' ? 'B2B Partner Details' : 'Collection Center Details')}</th>
                                <th style={{ width: '21%' }}>Contact Info</th>
                                <th style={{ width: '18%' }}>Subscription Plan</th>
                                <th style={{ width: '9%' }}>Status</th>
                                <th style={{ width: '10%' }}>Registered</th>
                                <th style={{ width: '14%', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading && labs.length === 0 ? (
                                [...Array(5)].map((_, idx) => (
                                    <tr key={idx} className="skeleton-row">
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div className="skeleton-shimmer" style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0 }}></div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                    <div className="skeleton-shimmer" style={{ width: 140, height: 14, borderRadius: 4 }}></div>
                                                    <div className="skeleton-shimmer" style={{ width: 90, height: 10, borderRadius: 4 }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                                <div className="skeleton-shimmer" style={{ width: 130, height: 12, borderRadius: 4 }}></div>
                                                <div className="skeleton-shimmer" style={{ width: 85, height: 10, borderRadius: 4 }}></div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="skeleton-shimmer" style={{ width: 100, height: 22, borderRadius: 12 }}></div>
                                        </td>
                                        <td>
                                            <div className="skeleton-shimmer" style={{ width: 55, height: 20, borderRadius: 10 }}></div>
                                        </td>
                                        <td>
                                            <div className="skeleton-shimmer" style={{ width: 75, height: 12, borderRadius: 4 }}></div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                                                <div className="skeleton-shimmer" style={{ width: 44, height: 28, borderRadius: 8 }}></div>
                                                <div className="skeleton-shimmer" style={{ width: 28, height: 28, borderRadius: 8 }}></div>
                                                <div className="skeleton-shimmer" style={{ width: 58, height: 28, borderRadius: 8 }}></div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : filteredLabs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                                        <Building size={32} color="#94a3b8" style={{ marginBottom: 12 }} />
                                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', marginBottom: 4 }}>No laboratories found</h3>
                                        <p style={{ fontSize: 14, margin: 0 }}>Try adjusting your search criteria.</p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedLabs.map((lab) => {
                                    const isExpanded = expandedLabId === lab.id
                                    const isSuspended = lab.status === 'suspended'
                                    return (
                                        <React.Fragment key={lab.id}>
                                            <tr className={isExpanded ? 'row-expanded' : ''}>
                                                <td>
                                                    <div className="lab-cell">
                                                        <div className="lab-avatar-square" style={{ background: isSuspended ? '#fef2f2' : (activeTab === 'b2b' ? '#f5f3ff' : (activeTab === 'cc' ? '#ecfdf5' : '#eff6ff')) }}>
                                                            {activeTab === 'b2b' ? (
                                                                <Building2 size={18} color={isSuspended ? '#ef4444' : '#7c3aed'} />
                                                            ) : activeTab === 'cc' ? (
                                                                <Users size={18} color={isSuspended ? '#ef4444' : '#059669'} />
                                                            ) : (
                                                                <Building size={18} color={isSuspended ? '#ef4444' : '#3b82f6'} />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="lab-name-text">{lab.lab_name || 'Unnamed Lab'}</div>
                                                            <div className="lab-contact-name">Contact: {lab.name || 'N/A'}</div>
                                                            {lab.parent_lab_name && (
                                                                <div className="parent-lab-pill" title={`Parent Lab: ${lab.parent_lab_name} (Admin: ${lab.parent_admin_name || 'N/A'})`}>
                                                                    <Building2 size={12} />
                                                                    <span>Central Lab: <strong>{lab.parent_lab_name}</strong></span>
                                                                </div>
                                                            )}
                                                            {(lab.catalog_profile || lab.lab?.catalog_profile) && (lab.catalog_profile || lab.lab?.catalog_profile) !== 'FULL_CATALOG' && (
                                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4, padding: '2px 7px', borderRadius: 6, background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', fontSize: 10.5, fontWeight: 700 }}>
                                                                    <SlidersHorizontal size={10} />
                                                                    <span>{String(lab.catalog_profile || lab.lab?.catalog_profile).replace(/_/g, ' ')}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="info-stack">
                                                        <div className="info-item">
                                                            <Mail size={13} color="#64748b" />
                                                            <span style={{ maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={lab.email}>{lab.email}</span>
                                                        </div>
                                                        <div className="info-item">
                                                            <Phone size={13} color="#64748b" />
                                                            <span>{lab.phone || 'N/A'}</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    {getPlanBadge(lab)}
                                                </td>

                                                <td>
                                                    <span className={`badge ${isSuspended ? 'badge-suspended' : (lab.status === 'expired' ? 'badge-expired' : 'badge-active')}`}>
                                                        {isSuspended ? 'SUSPENDED' : (lab.status === 'expired' ? 'EXPIRED' : 'ACTIVE')}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="date-cell">
                                                        <Calendar size={13} color="#64748b" />
                                                        <span>{formatDate(lab.created_at)}</span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="action-buttons-cell">
                                                        <button
                                                            className="btn-action btn-plan"
                                                            onClick={() => handleOpenSubModal(lab)}
                                                            title="Manage Subscription / Adjust Expiry"
                                                        >
                                                            <Crown size={13} color="#d97706" />
                                                            <span>Plan</span>
                                                        </button>

                                                        <button
                                                            className="btn-action btn-catalog"
                                                            onClick={() => setCatalogModalLab(lab)}
                                                            title="Configure Visible Test Departments (Pathology Only / Custom)"
                                                        >
                                                            <SlidersHorizontal size={13} color="#059669" />
                                                            <span>Tests</span>
                                                        </button>

                                                        <button
                                                            className="btn-action btn-view"
                                                            onClick={() => toggleExpand(lab.id)}
                                                            title={isExpanded ? "Collapse Details" : "View Details"}
                                                        >
                                                            {isExpanded ? <ChevronUp size={14} /> : <Eye size={14} />}
                                                        </button>

                                                        <button
                                                            className={`btn-action ${isSuspended ? 'btn-unsuspend' : 'btn-suspend'}`}
                                                            onClick={() => handleToggleSuspend(lab.id, lab.lab_name, lab.status)}
                                                            title={isSuspended ? "Reactivate Lab Access" : "Suspend Lab Access"}
                                                        >
                                                            {isSuspended ? <PlayCircle size={13} /> : <Ban size={13} />}
                                                            <span>{isSuspended ? 'Reactivate' : 'Suspend'}</span>
                                                        </button>

                                                        <button
                                                            className="btn-action btn-delete"
                                                            onClick={() => handleDelete(lab.id, lab.lab_name)}
                                                            title="Delete Lab"
                                                        >
                                                            <Trash2 size={13} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr className="expansion-row">
                                                    <td colSpan={6}>
                                                        <div className="expanded-card">
                                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                                                                <h4 className="expanded-title" style={{ margin: 0 }}>
                                                                    {activeTab === 'admin' ? 'Laboratory & Subscription Details' : (activeTab === 'b2b' ? 'B2B Partner & Central Lab Details' : 'Collection Center & Central Lab Details')}
                                                                </h4>
                                                                <button
                                                                    type="button"
                                                                    disabled={isResettingPassword === lab.id}
                                                                    onClick={() => handleResetPassword(lab)}
                                                                    style={{
                                                                        background: '#eff6ff',
                                                                        color: '#1e40af',
                                                                        border: '1px solid #bfdbfe',
                                                                        padding: '7px 15px',
                                                                        borderRadius: '8px',
                                                                        fontSize: '12px',
                                                                        fontWeight: 700,
                                                                        cursor: isResettingPassword === lab.id ? 'not-allowed' : 'pointer',
                                                                        display: 'inline-flex',
                                                                        alignItems: 'center',
                                                                        gap: '6px',
                                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                                                        transition: 'all 0.15s ease'
                                                                    }}
                                                                    title="Reset password to default 'onepathlab' and clear login attempt lockout"
                                                                >
                                                                    <KeyRound size={14} color="#2563eb" />
                                                                    <span>{isResettingPassword === lab.id ? 'Resetting...' : 'Reset Password (onepathlab)'}</span>
                                                                </button>
                                                            </div>
                                                            <div className="expanded-grid">
                                                                <div className="detail-box">
                                                                    <span className="detail-label">{activeTab === 'admin' ? 'Lab Name' : (activeTab === 'b2b' ? 'B2B Partner Name' : 'Collection Center Name')}</span>
                                                                    <span className="detail-value">{lab.lab_name || 'N/A'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Doctor / Contact Person</span>
                                                                    <span className="detail-value">{lab.name || 'N/A'}</span>
                                                                </div>
                                                                {lab.parent_lab_name && (
                                                                    <>
                                                                        <div className="detail-box parent-highlight">
                                                                            <span className="detail-label">Parent Central Lab</span>
                                                                            <span className="detail-value" style={{ fontWeight: 700, color: '#1e40af' }}>{lab.parent_lab_name}</span>
                                                                        </div>
                                                                        <div className="detail-box parent-highlight">
                                                                            <span className="detail-label">Parent Lab Admin Contact</span>
                                                                            <span className="detail-value">{lab.parent_admin_name || 'N/A'} {lab.parent_admin_phone ? `(${lab.parent_admin_phone})` : ''}</span>
                                                                        </div>
                                                                    </>
                                                                )}
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Email Address</span>
                                                                    <span className="detail-value">{lab.email}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Phone Number</span>
                                                                    <span className="detail-value">{lab.phone || 'N/A'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Current Plan</span>
                                                                    <span className="detail-value">{lab.lab?.plan_name || lab.lab?.planName || '7-Day Free Trial'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Expiry Date</span>
                                                                    <span className="detail-value" style={{ color: '#0f172a', fontWeight: 600 }}>
                                                                        {formatDate(lab.plan_expires_at || lab.planExpiresAt || lab.lab?.plan_expires_at || lab.lab?.planExpiresAt || lab.trial_ends_at || lab.trialEndsAt)}
                                                                    </span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Account Status</span>
                                                                    <span className="detail-value" style={{ color: isSuspended ? '#ef4444' : '#10b981', fontWeight: 700 }}>
                                                                        {isSuspended ? 'Suspended' : 'Active'}
                                                                    </span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Registered On</span>
                                                                    <span className="detail-value">{formatDate(lab.created_at)}</span>
                                                                </div>
                                                            </div>
                                                            <div style={{ marginTop: '16px', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
                                                                    <KeyRound size={15} color="#64748b" />
                                                                    <span>User forgot password or locked due to wrong attempt limits? Resetting will set the password to default <strong>onepathlab</strong> and unlock their access immediately.</span>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    disabled={isResettingPassword === lab.id}
                                                                    onClick={() => handleResetPassword(lab)}
                                                                    style={{
                                                                        background: '#2563eb',
                                                                        color: '#ffffff',
                                                                        border: 'none',
                                                                        padding: '6px 14px',
                                                                        borderRadius: '6px',
                                                                        fontSize: '11px',
                                                                        fontWeight: 700,
                                                                        cursor: isResettingPassword === lab.id ? 'not-allowed' : 'pointer',
                                                                        display: 'inline-flex',
                                                                        alignItems: 'center',
                                                                        gap: '6px',
                                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                                                                    }}
                                                                >
                                                                    <KeyRound size={13} color="#ffffff" />
                                                                    <span>{isResettingPassword === lab.id ? 'Resetting...' : 'Reset to onepathlab'}</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {filteredLabs.length > 0 && (
                    <div className="pagination-container">
                        <div className="pagination-info">
                            Showing <strong>{Math.min((currentPage - 1) * itemsPerPage + 1, filteredLabs.length)}</strong> to <strong>{Math.min(currentPage * itemsPerPage, filteredLabs.length)}</strong> of <strong>{filteredLabs.length}</strong> labs
                        </div>

                        <div className="pagination-controls">
                            <div className="pagination-size">
                                <span>Rows per page:</span>
                                <select
                                    value={itemsPerPage}
                                    onChange={(e) => {
                                        setItemsPerPage(Number(e.target.value))
                                        setCurrentPage(1)
                                    }}
                                    className="pagination-select"
                                >
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                </select>
                            </div>

                            <div className="pagination-buttons">
                                <button
                                    type="button"
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="btn-page"
                                >
                                    Previous
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .filter((page) => {
                                        if (totalPages <= 7) return true
                                        if (page === 1 || page === totalPages) return true
                                        return Math.abs(page - currentPage) <= 1
                                    })
                                    .map((page, index, array) => {
                                        const prev = array[index - 1]
                                        const showEllipsis = prev && page - prev > 1

                                        return (
                                            <React.Fragment key={page}>
                                                {showEllipsis && <span className="pagination-ellipsis">...</span>}
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentPage(page)}
                                                    className={`btn-page-number ${currentPage === page ? 'active' : ''}`}
                                                >
                                                    {page}
                                                </button>
                                            </React.Fragment>
                                        )
                                    })}

                                <button
                                    type="button"
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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

            {/* Advanced Subscription & Date Adjustment Modal */}
            {subModalLab && (
                <div className="sub-modal-backdrop">
                    <div className="sub-modal-dialog animate-scale-in">
                        {/* Header */}
                        <div className="sub-modal-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                                    <Crown size={22} color="#fbbf24" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '18px', fontWeight: 800, fontFamily: "'Syne', sans-serif", margin: 0 }}>
                                        Manage Subscription
                                    </h3>
                                    <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0, marginTop: '2px' }}>
                                        {subModalLab.lab_name} ({subModalLab.email})
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSubModalLab(null)}
                                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '6px', borderRadius: '8px' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Current Status Overview Card */}
                        <div style={{ padding: '16px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                                <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: '#64748b' }}>Current Plan & Expiry</span>
                                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                                    <span>{subModalLab.lab?.plan_name || '7-Day Free Trial'}</span>
                                    <span style={{ color: '#94a3b8' }}>•</span>
                                    <span style={{ color: '#2563eb' }}>{formatDate(subModalLab.lab?.plan_expires_at || subModalLab.trial_ends_at)}</span>
                                </div>
                            </div>

                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Clock size={14} color="#2563eb" />
                                <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e40af' }}>
                                    New Expiry: {getPreviewNewExpiry()}
                                </span>
                            </div>
                        </div>

                        {/* Tab Selector */}
                        <div className="modal-tab-container">
                            <button
                                type="button"
                                className={`modal-tab-btn ${subTab === 'presets' ? 'active' : ''}`}
                                onClick={() => setSubTab('presets')}
                            >
                                <Crown size={15} />
                                <span>Preset Plans</span>
                            </button>
                            <button
                                type="button"
                                className={`modal-tab-btn ${subTab === 'exact_date' ? 'active' : ''}`}
                                onClick={() => setSubTab('exact_date')}
                            >
                                <CalendarDays size={15} />
                                <span>Set Exact Expiry Date</span>
                            </button>
                            <button
                                type="button"
                                className={`modal-tab-btn ${subTab === 'quick_adjust' ? 'active' : ''}`}
                                onClick={() => setSubTab('quick_adjust')}
                            >
                                <SlidersHorizontal size={15} />
                                <span>Quick +/- Days Adjust</span>
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSaveSubscription} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            
                            {/* TAB 1: PRESET PLANS */}
                            {subTab === 'presets' && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                                        Choose Plan Package
                                    </label>
                                    <div className="plans-grid">
                                        {/* 1 Year Plan */}
                                        <div
                                            onClick={() => { setPlanType('1year'); setCustomPrice(5999); }}
                                            className={`plan-card ${planType === '1year' ? 'selected' : ''}`}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>1 Year Enterprise</div>
                                                <span className="mini-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>Best Value</span>
                                            </div>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#2563eb', marginTop: '6px' }}>₹5,999</div>
                                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>+365 Days Access</div>
                                        </div>

                                        {/* 6 Months Plan */}
                                        <div
                                            onClick={() => { setPlanType('6month'); setCustomPrice(3999); }}
                                            className={`plan-card ${planType === '6month' ? 'selected' : ''}`}
                                        >
                                            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>6 Months Standard</div>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#2563eb', marginTop: '6px' }}>₹3,999</div>
                                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>+180 Days Access</div>
                                        </div>

                                        {/* Extend Trial */}
                                        <div
                                            onClick={() => { setPlanType('trial_7'); setCustomPrice(0); }}
                                            className={`plan-card ${planType === 'trial_7' ? 'selected green' : ''}`}
                                        >
                                            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>Extend Trial (7 Days)</div>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#059669', marginTop: '6px' }}>Free (₹0)</div>
                                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>+7 Days Full Trial</div>
                                        </div>

                                        {/* Custom Duration */}
                                        <div
                                            onClick={() => setPlanType('custom')}
                                            className={`plan-card ${planType === 'custom' ? 'selected purple' : ''}`}
                                        >
                                            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>Custom Days</div>
                                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#7c3aed', marginTop: '6px' }}>Manual</div>
                                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Custom days & fee</div>
                                        </div>
                                    </div>

                                    {planType === 'custom' && (
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px' }}>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                                    Duration (Days)
                                                </label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={customDays}
                                                    onChange={(e) => setCustomDays(parseInt(e.target.value) || 1)}
                                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                                                />
                                            </div>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                                    Custom Fee (₹)
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={customPrice}
                                                    onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* TAB 2: EXACT DATE PICKER */}
                            {subTab === 'exact_date' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                                            Choose Exact Expiry Date
                                        </label>
                                        <input
                                            type="date"
                                            value={exactExpiryDate}
                                            onChange={(e) => setExactExpiryDate(e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '12px 14px',
                                                borderRadius: '10px',
                                                border: '1.5px solid #3b82f6',
                                                fontSize: '15px',
                                                fontWeight: 600,
                                                color: '#0f172a',
                                                outline: 'none',
                                                background: '#f8fafc'
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748b', marginBottom: '8px' }}>
                                            Quick Shortcuts:
                                        </label>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {[
                                                { label: '+1 Month', days: 30 },
                                                { label: '+3 Months', days: 90 },
                                                { label: '+6 Months', days: 180 },
                                                { label: '+1 Year', days: 365 },
                                                { label: 'End of Year', eoy: true },
                                            ].map((btn, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => {
                                                        const d = new Date()
                                                        if (btn.eoy) {
                                                            d.setMonth(11, 31)
                                                        } else {
                                                            d.setDate(d.getDate() + (btn.days || 30))
                                                        }
                                                        setExactExpiryDate(d.toISOString().split('T')[0])
                                                    }}
                                                    className="shortcut-pill"
                                                >
                                                    {btn.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                            Subscription Amount / Fee Recorded (₹)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={customPrice}
                                            onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                                            placeholder="e.g. 0 for free trial adjustment or 5999"
                                            style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* TAB 3: QUICK +/- DAYS ADJUSTMENT */}
                            {subTab === 'quick_adjust' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                                            Quick Extend or Shorten Access
                                        </label>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '8px' }}>
                                            {[
                                                { label: '+7 Days', val: 7, isPos: true },
                                                { label: '+15 Days', val: 15, isPos: true },
                                                { label: '+30 Days', val: 30, isPos: true },
                                                { label: '+90 Days', val: 90, isPos: true },
                                                { label: '+365 Days', val: 365, isPos: true },
                                                { label: '-7 Days', val: -7, isPos: false },
                                                { label: '-15 Days', val: -15, isPos: false },
                                                { label: '-30 Days', val: -30, isPos: false },
                                            ].map((btn, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setDeltaDays(btn.val)}
                                                    className={`adjust-chip ${deltaDays === btn.val ? 'active' : ''} ${btn.isPos ? 'pos' : 'neg'}`}
                                                >
                                                    {btn.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                                Custom Delta (+ / - Days)
                                            </label>
                                            <input
                                                type="number"
                                                value={deltaDays}
                                                onChange={(e) => setDeltaDays(parseInt(e.target.value) || 0)}
                                                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                                Fee / Price (₹)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={customPrice}
                                                onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                                                placeholder="0.00"
                                                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Common Payment Reference / UTR Number */}
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                    Payment Reference / UTR Number (Optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. UPI Ref: 428919283742 or Cash / Cheque No."
                                    value={paymentRef}
                                    onChange={(e) => setPaymentRef(e.target.value)}
                                    style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                                />
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setSubModalLab(null)}
                                    style={{ padding: '10px 18px', borderRadius: '10px', background: '#f1f5f9', color: '#475569', border: 'none', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingSub}
                                    style={{
                                        padding: '11px 24px',
                                        borderRadius: '10px',
                                        background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        fontWeight: 700,
                                        fontSize: '14px',
                                        cursor: isSavingSub ? 'not-allowed' : 'pointer',
                                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {isSavingSub ? 'Saving Changes...' : (
                                        <>
                                            <CheckCircle2 size={16} />
                                            <span>Save & Update Plan</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <LabCatalogModal
                lab={catalogModalLab}
                onClose={() => setCatalogModalLab(null)}
                onSaved={(updated) => {
                    setLabs((prev) =>
                        prev.map((l) => {
                            const matchLab = String(l.lab_id || l.lab?.id || '') === String(updated.lab_id)
                            return matchLab
                                ? {
                                      ...l,
                                      catalog_profile: updated.catalog_profile,
                                      allowed_test_categories: updated.allowed_test_categories,
                                      lab: l.lab
                                          ? {
                                                ...l.lab,
                                                catalog_profile: updated.catalog_profile,
                                                allowed_test_categories: updated.allowed_test_categories,
                                            }
                                          : l.lab,
                                  }
                                : l
                        })
                    )
                }}
            />

            <style dangerouslySetInnerHTML={{
                __html: `
        .approved-container { display: flex; flex-direction: column; gap: 20px; width: 100%; max-width: 100%; overflow-x: hidden; }
        .page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .header-actions { display: flex; align-items: center; gap: 12px; }
        .local-search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #cbd5e1; padding: 10px 16px; border-radius: 12px; width: 300px; }
        .local-search input { border: none; outline: none; width: 100%; font-size: 14px; color: #1e293b; }
        
        .portal-tabs-bar {
            display: flex;
            align-items: center;
            gap: 8px;
            background: #ffffff;
            padding: 6px;
            border-radius: 14px;
            border: 1px solid #e2e8f0;
            width: fit-content;
            max-width: 100%;
            overflow-x: auto;
        }
        .portal-tab-btn {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 16px;
            border-radius: 10px;
            border: none;
            background: transparent;
            color: #64748b;
            font-size: 13.5px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            white-space: nowrap;
        }
        .portal-tab-btn:hover {
            color: #1e293b;
            background: #f8fafc;
        }
        .portal-tab-btn.active {
            background: #eff6ff;
            color: #2563eb;
            font-weight: 700;
            box-shadow: 0 1px 3px rgba(37, 99, 235, 0.12);
        }
        .tab-count-pill {
            padding: 2px 7px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 700;
            background: #f1f5f9;
            color: #475569;
        }
        .portal-tab-btn.active .tab-count-pill {
            background: #2563eb;
            color: #ffffff;
        }
        .parent-lab-pill {
            margin-top: 4px;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            background: #f1f5f9;
            color: #475569;
            padding: 2px 8px;
            border-radius: 6px;
            font-size: 11.5px;
            border: 1px solid #e2e8f0;
        }
        .parent-highlight {
            background: #eff6ff !important;
            border-color: #bfdbfe !important;
        }

        .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); overflow: hidden; width: 100%; }
        .table-responsive { width: 100%; overflow-x: hidden; }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; table-layout: auto; }
        .custom-table th { background: #f8fafc; padding: 12px 14px; font-size: 11.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #e2e8f0; }
        .custom-table td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        
        .lab-cell { display: flex; align-items: center; gap: 10px; }
        .lab-avatar-square { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .lab-name-text { font-weight: 700; color: #0f172a; font-size: 13.5px; line-height: 1.3; }
        .lab-contact-name { font-size: 12px; color: #64748b; margin-top: 2px; }
        
        .info-stack { display: flex; flex-direction: column; gap: 3px; }
        .info-item { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #334155; }
        
        .badge { padding: 3px 8px; border-radius: 20px; font-size: 11px; font-weight: 700; display: inline-block; white-space: nowrap; }
        .badge-active { background: #ecfdf5; color: #059669; }
        .badge-suspended { background: #fef2f2; color: #dc2626; }
        .badge-expired { background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; }
        
        .date-cell { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #64748b; white-space: nowrap; }
        
        .action-buttons-cell { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
        .btn-action { display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 6px 9px; border-radius: 8px; font-size: 12px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s ease; white-space: nowrap; }
        .btn-plan { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
        .btn-plan:hover { background: #fde68a; }
        .btn-catalog { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
        .btn-catalog:hover { background: #d1fae5; }
        .btn-view { background: #f1f5f9; color: #475569; }
        .btn-view:hover { background: #e2e8f0; color: #0f172a; }
        .btn-suspend { background: #fff1f2; color: #e11d48; border: 1px solid #ffe4e6; }
        .btn-suspend:hover { background: #f43f5e; color: #fff; }
        .btn-unsuspend { background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7; }
        .btn-unsuspend:hover { background: #16a34a; color: #fff; }
        .btn-delete { background: #f8fafc; color: #94a3b8; border: 1px solid #e2e8f0; }
        .btn-delete:hover { background: #ef4444; color: #fff; border-color: #ef4444; }

        .skeleton-shimmer {
            background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
        
        .row-expanded { background: #f8fafc; }
        .expansion-row td { padding: 0 !important; background: #f8fafc; }
        .expanded-card { padding: 24px; border-bottom: 1px solid #e2e8f0; }
        .expanded-title { font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.05em; }
        .expanded-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
        .detail-box { background: #fff; padding: 12px 16px; border-radius: 10px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 4px; }
        .detail-label { font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; }
        .detail-value { font-size: 14px; font-weight: 600; color: #0f172a; word-break: break-all; }

        /* Pagination Styles */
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
        .pagination-info strong { color: #0f172a; }
        .pagination-controls { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .pagination-size { display: flex; align-items: center; gap: 8px; }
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
        .pagination-buttons { display: flex; align-items: center; gap: 4px; }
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
            background: #2563eb;
            color: #ffffff;
            font-weight: 700;
            box-shadow: 0 1px 3px rgba(37, 99, 235, 0.3);
        }
        .pagination-ellipsis {
            padding: 0 4px;
            color: #94a3b8;
            font-size: 14px;
        }

        /* Modal Styles */
        .sub-modal-backdrop {
            position: fixed;
            inset: 0;
            z-index: 9999;
            background: rgba(15, 23, 42, 0.75);
            backdrop-filter: blur(6px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }
        .sub-modal-dialog {
            background: #ffffff;
            border-radius: 24px;
            width: 100%;
            max-width: 580px;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
            border: 1px solid #e2e8f0;
        }
        .sub-modal-header {
            padding: 20px 24px;
            background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .modal-tab-container {
            display: flex;
            background: #f1f5f9;
            padding: 6px;
            gap: 6px;
            border-bottom: 1px solid #e2e8f0;
        }
        .modal-tab-btn {
            flex: 1;
            padding: 10px 8px;
            font-size: 12.5px;
            font-weight: 700;
            border: none;
            border-radius: 8px;
            background: transparent;
            color: #64748b;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            transition: all 0.2s;
        }
        .modal-tab-btn.active {
            background: #ffffff;
            color: #2563eb;
            box-shadow: 0 2px 6px rgba(0,0,0,0.06);
        }
        .plans-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        .plan-card {
            border: 1.5px solid #e2e8f0;
            background: #ffffff;
            border-radius: 12px;
            padding: 14px;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        .plan-card:hover {
            border-color: #cbd5e1;
        }
        .plan-card.selected {
            border: 2px solid #2563eb;
            background: #eff6ff;
        }
        .plan-card.selected.green {
            border-color: #10b981;
            background: #ecfdf5;
        }
        .plan-card.selected.purple {
            border-color: #7c3aed;
            background: #f5f3ff;
        }
        .mini-badge {
            font-size: 10px;
            font-weight: 700;
            padding: 2px 6px;
            border-radius: 4px;
            text-transform: uppercase;
        }
        .shortcut-pill {
            padding: 6px 12px;
            border-radius: 8px;
            border: 1px solid #cbd5e1;
            background: #ffffff;
            font-size: 12px;
            font-weight: 600;
            color: #334155;
            cursor: pointer;
            transition: all 0.15s;
        }
        .shortcut-pill:hover {
            border-color: #2563eb;
            color: #2563eb;
            background: #eff6ff;
        }
        .adjust-chip {
            padding: 10px 8px;
            border-radius: 10px;
            font-size: 12.5px;
            font-weight: 700;
            border: 1.5px solid #e2e8f0;
            cursor: pointer;
            background: #ffffff;
            color: #334155;
            transition: all 0.15s;
        }
        .adjust-chip.pos:hover, .adjust-chip.pos.active {
            border-color: #10b981;
            background: #ecfdf5;
            color: #059669;
        }
        .adjust-chip.neg:hover, .adjust-chip.neg.active {
            border-color: #ef4444;
            background: #fef2f2;
            color: #dc2626;
        }

        /* Mobile & Tablet Responsiveness */
        @media (max-width: 768px) {
            .page-header {
                flex-direction: column;
                align-items: stretch;
            }
            .header-actions {
                width: 100%;
            }
            .local-search {
                width: 100%;
            }
            .plans-grid {
                grid-template-columns: 1fr;
            }
            .modal-tab-container {
                flex-direction: column;
            }
            .custom-table th, .custom-table td {
                padding: 12px 10px;
            }
            .action-buttons-cell {
                flex-wrap: wrap;
                justify-content: flex-start;
            }
            .expanded-grid {
                grid-template-columns: 1fr;
            }
        }
      `}} />
        </div>
    )
}