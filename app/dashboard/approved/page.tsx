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
    Sparkles 
} from 'lucide-react'

export default function ApprovedLabs() {
    const [labs, setLabs] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [expandedLabId, setExpandedLabId] = useState<number | null>(null)
    
    // Subscription Modal State
    const [subModalLab, setSubModalLab] = useState<any | null>(null)
    const [planType, setPlanType] = useState<'6month' | '1year' | 'trial_7' | 'custom'>('1year')
    const [customDays, setCustomDays] = useState<number>(30)
    const [customPrice, setCustomPrice] = useState<number>(0)
    const [paymentRef, setPaymentRef] = useState<string>('')
    const [isSavingSub, setIsSavingSub] = useState<boolean>(false)

    const router = useRouter()

    const fetchApprovedLabs = async () => {
        setIsLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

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
            if (response.ok) {
                const formattedData = data.map((lab: any) => ({
                    ...lab,
                    status: lab.status || 'active'
                }))
                setLabs(formattedData)
            }
        } catch (error) {
            console.error("Fetch Error:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchApprovedLabs()
    }, [])

    const toggleExpand = (id: number) => {
        setExpandedLabId(expandedLabId === id ? null : id)
    }

    const handleOpenSubModal = (lab: any) => {
        setSubModalLab(lab)
        setPlanType('1year')
        setPaymentRef('')
        setCustomDays(30)
        setCustomPrice(4999)
    }

    const handleSaveSubscription = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!subModalLab) return

        setIsSavingSub(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

            let price = 4999
            let durationDays = 365

            if (planType === '6month') {
                price = 2999
                durationDays = 180
            } else if (planType === 'trial_7') {
                price = 0
                durationDays = 7
            } else if (planType === 'custom') {
                price = customPrice
                durationDays = customDays
            }

            const res = await fetch(`${baseUrl}/api/admin/update-subscription`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    user_id: subModalLab.id,
                    plan_type: planType,
                    duration_days: durationDays,
                    price: price,
                    payment_ref: paymentRef,
                })
            })

            const data = await res.json()

            if (res.ok) {
                alert(data.message || 'Subscription updated successfully!')
                setLabs(labs.map(l => l.id === subModalLab.id ? {
                    ...l,
                    trial_ends_at: data.user?.trial_ends_at || l.trial_ends_at,
                    lab: data.user?.lab || l.lab,
                    status: 'active'
                } : l))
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

    const handleToggleSuspend = async (id: number, labName: string, currentStatus: string) => {
        const isSuspending = currentStatus !== 'suspended';
        const actionText = isSuspending ? 'SUSPEND' : 'UNSUSPEND';

        if (confirm(`Are you sure you want to ${actionText} access for ${labName}?`)) {
            try {
                const token = localStorage.getItem('admin_token');
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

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
                    setLabs(labs.map(lab => lab.id === id ? { ...lab, status: isSuspending ? 'suspended' : 'active' } : lab));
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
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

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
                    setLabs(labs.filter(lab => lab.id !== id));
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

    const filteredLabs = labs.filter(lab =>
        (lab.lab_name && lab.lab_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (lab.email && lab.email.toLowerCase().includes(searchTerm.toLowerCase()))
    )

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A'
        const date = new Date(dateString)
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    }

    const getPlanBadge = (lab: any) => {
        const labObj = lab.lab || {}
        const planName = labObj.plan_name || labObj.planName || (lab.plan_type ? `${lab.plan_type.toUpperCase()} Plan` : '7-Day Free Trial')
        const expiresAt = labObj.plan_expires_at || labObj.planExpiresAt || lab.trial_ends_at

        let isExpired = false
        let daysLeft = 0

        if (expiresAt) {
            const expMs = new Date(expiresAt).getTime()
            const nowMs = Date.now()
            daysLeft = Math.ceil((expMs - nowMs) / (1000 * 60 * 60 * 24))
            if (daysLeft <= 0) isExpired = true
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
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CheckCircle size={28} color="#10b981" /> Approved Labs & Subscriptions
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>
                        Manage active laboratories, verify payments, and extend subscriptions.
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

            <div className="table-card">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Lab Details</th>
                                <th>Contact Info</th>
                                <th>Subscription Plan</th>
                                <th>Status</th>
                                <th>Registered</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                        <div className="spinner" style={{ margin: '0 auto', borderColor: '#3b82f6', borderRightColor: 'transparent' }}></div>
                                        <div style={{ marginTop: 10 }}>Loading approved laboratories...</div>
                                    </td>
                                </tr>
                            ) : filteredLabs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                                        <Building size={32} color="#94a3b8" style={{ marginBottom: 12 }} />
                                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', marginBottom: 4 }}>No laboratories found</h3>
                                        <p style={{ fontSize: 14, margin: 0 }}>Try adjusting your search criteria.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredLabs.map((lab) => {
                                    const isExpanded = expandedLabId === lab.id
                                    const isSuspended = lab.status === 'suspended'
                                    return (
                                        <React.Fragment key={lab.id}>
                                            <tr className={isExpanded ? 'row-expanded' : ''}>
                                                <td>
                                                    <div className="lab-cell">
                                                        <div className="lab-avatar-square" style={{ background: isSuspended ? '#fef2f2' : '#eff6ff' }}>
                                                            <Building size={20} color={isSuspended ? '#ef4444' : '#3b82f6'} />
                                                        </div>
                                                        <div>
                                                            <div className="lab-name-text">{lab.lab_name || 'Unnamed Lab'}</div>
                                                            <div className="lab-contact-name">Contact: {lab.name || 'N/A'}</div>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="info-stack">
                                                        <div className="info-item">
                                                            <Mail size={14} color="#64748b" />
                                                            <span>{lab.email}</span>
                                                        </div>
                                                        <div className="info-item">
                                                            <Phone size={14} color="#64748b" />
                                                            <span>{lab.phone || 'N/A'}</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    {getPlanBadge(lab)}
                                                </td>

                                                <td>
                                                    <span className={`badge ${isSuspended ? 'badge-suspended' : 'badge-active'}`}>
                                                        {isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="date-cell">
                                                        <Calendar size={14} color="#64748b" />
                                                        <span>{formatDate(lab.created_at)}</span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="action-buttons-cell">
                                                        <button
                                                            className="btn-action"
                                                            style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}
                                                            onClick={() => handleOpenSubModal(lab)}
                                                            title="Activate / Upgrade Subscription"
                                                        >
                                                            <Crown size={15} color="#d97706" />
                                                            <span>Manage Plan</span>
                                                        </button>

                                                        <button
                                                            className="btn-action btn-view"
                                                            onClick={() => toggleExpand(lab.id)}
                                                            title="View Details"
                                                        >
                                                            {isExpanded ? <ChevronUp size={16} /> : <Eye size={16} />}
                                                        </button>

                                                        <button
                                                            className={`btn-action ${isSuspended ? 'btn-unsuspend' : 'btn-suspend'}`}
                                                            onClick={() => handleToggleSuspend(lab.id, lab.lab_name, lab.status)}
                                                            title={isSuspended ? "Reactivate Lab Access" : "Suspend Lab Access"}
                                                        >
                                                            {isSuspended ? <PlayCircle size={15} /> : <Ban size={15} />}
                                                            <span>{isSuspended ? 'Reactivate' : 'Suspend'}</span>
                                                        </button>

                                                        <button
                                                            className="btn-action btn-delete"
                                                            onClick={() => handleDelete(lab.id, lab.lab_name)}
                                                            title="Delete Lab"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr className="expansion-row">
                                                    <td colSpan={6}>
                                                        <div className="expanded-card">
                                                            <h4 className="expanded-title">Laboratory & Subscription Details</h4>
                                                            <div className="expanded-grid">
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Lab Name</span>
                                                                    <span className="detail-value">{lab.lab_name || 'N/A'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Doctor / Lab Owner</span>
                                                                    <span className="detail-value">{lab.name || 'N/A'}</span>
                                                                </div>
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
                                                                    <span className="detail-value">{lab.lab?.plan_name || '7-Day Free Trial'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Expiry Date</span>
                                                                    <span className="detail-value">{formatDate(lab.lab?.plan_expires_at || lab.trial_ends_at)}</span>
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
            </div>

            {/* Subscription Management Modal */}
            {subModalLab && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 9999,
                    background: 'rgba(15, 23, 42, 0.75)',
                    backdropFilter: 'blur(6px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px'
                }}>
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '24px',
                        width: '100%',
                        maxWidth: '540px',
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                        overflow: 'hidden',
                        border: '1px solid #e2e8f0'
                    }}>
                        {/* Header */}
                        <div style={{
                            padding: '20px 24px',
                            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Crown size={20} color="#fbbf24" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '17px', fontWeight: 800, fontFamily: "'Syne', sans-serif", margin: 0 }}>
                                        Manage Subscription
                                    </h3>
                                    <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0, marginTop: '2px' }}>
                                        {subModalLab.lab_name} ({subModalLab.email})
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSubModalLab(null)}
                                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSaveSubscription} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                                    Select Plan / Duration
                                </label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    
                                    {/* 1 Year Plan */}
                                    <div
                                        onClick={() => setPlanType('1year')}
                                        style={{
                                            border: planType === '1year' ? '2px solid #2563eb' : '1.5px solid #e2e8f0',
                                            background: planType === '1year' ? '#eff6ff' : '#ffffff',
                                            borderRadius: '12px',
                                            padding: '12px',
                                            cursor: 'pointer',
                                            position: 'relative'
                                        }}
                                    >
                                        <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>1 Year Enterprise</div>
                                        <div style={{ fontSize: '16px', fontWeight: 900, color: '#2563eb', marginTop: '4px' }}>₹4,999</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>+365 Days Access</div>
                                    </div>

                                    {/* 6 Months Plan */}
                                    <div
                                        onClick={() => setPlanType('6month')}
                                        style={{
                                            border: planType === '6month' ? '2px solid #2563eb' : '1.5px solid #e2e8f0',
                                            background: planType === '6month' ? '#eff6ff' : '#ffffff',
                                            borderRadius: '12px',
                                            padding: '12px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>6 Months Standard</div>
                                        <div style={{ fontSize: '16px', fontWeight: 900, color: '#2563eb', marginTop: '4px' }}>₹2,999</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>+180 Days Access</div>
                                    </div>

                                    {/* Extend Trial */}
                                    <div
                                        onClick={() => setPlanType('trial_7')}
                                        style={{
                                            border: planType === 'trial_7' ? '2px solid #10b981' : '1.5px solid #e2e8f0',
                                            background: planType === 'trial_7' ? '#ecfdf5' : '#ffffff',
                                            borderRadius: '12px',
                                            padding: '12px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>Extend 7-Day Trial</div>
                                        <div style={{ fontSize: '16px', fontWeight: 900, color: '#059669', marginTop: '4px' }}>Free</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>+7 Days Access</div>
                                    </div>

                                    {/* Custom Duration */}
                                    <div
                                        onClick={() => setPlanType('custom')}
                                        style={{
                                            border: planType === 'custom' ? '2px solid #7c3aed' : '1.5px solid #e2e8f0',
                                            background: planType === 'custom' ? '#f5f3ff' : '#ffffff',
                                            borderRadius: '12px',
                                            padding: '12px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a' }}>Custom Period</div>
                                        <div style={{ fontSize: '16px', fontWeight: 900, color: '#7c3aed', marginTop: '4px' }}>Manual</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>Custom Days & Fee</div>
                                    </div>

                                </div>
                            </div>

                            {planType === 'custom' && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                                            Price (₹)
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

                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                    Payment Reference / UTR Number (Optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. UPI Ref / Bank Ref: 428919283742"
                                    value={paymentRef}
                                    onChange={(e) => setPaymentRef(e.target.value)}
                                    style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                                />
                            </div>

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
                                        padding: '10px 22px',
                                        borderRadius: '10px',
                                        background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        fontWeight: 700,
                                        fontSize: '14px',
                                        cursor: isSavingSub ? 'not-allowed' : 'pointer',
                                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                                    }}
                                >
                                    {isSavingSub ? 'Activating...' : '✓ Activate Subscription'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
        .approved-container { display: flex; flex-direction: column; gap: 24px; }
        .page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .header-actions { display: flex; align-items: center; gap: 12px; }
        .local-search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #cbd5e1; padding: 10px 16px; border-radius: 12px; width: 300px; }
        .local-search input { border: none; outline: none; width: 100%; font-size: 14px; color: #1e293b; }
        
        .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); overflow: hidden; }
        .table-responsive { overflow-x: auto; }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table th { background: #f8fafc; padding: 16px 20px; font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
        .custom-table td { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        
        .lab-cell { display: flex; align-items: center; gap: 12px; }
        .lab-avatar-square { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .lab-name-text { font-weight: 700; color: #0f172a; font-size: 15px; }
        .lab-contact-name { font-size: 13px; color: #64748b; margin-top: 2px; }
        
        .info-stack { display: flex; flex-direction: column; gap: 4px; }
        .info-item { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #334155; }
        
        .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; display: inline-block; }
        .badge-active { background: #ecfdf5; color: #059669; }
        .badge-suspended { background: #fef2f2; color: #dc2626; }
        
        .date-cell { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #64748b; }
        
        .action-buttons-cell { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
        .btn-action { display: flex; align-items: center; gap: 5px; padding: 8px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s ease; }
        .btn-view { background: #f1f5f9; color: #475569; }
        .btn-view:hover { background: #e2e8f0; color: #0f172a; }
        .btn-suspend { background: #fff1f2; color: #e11d48; border: 1px solid #ffe4e6; }
        .btn-suspend:hover { background: #f43f5e; color: #fff; }
        .btn-unsuspend { background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7; }
        .btn-unsuspend:hover { background: #16a34a; color: #fff; }
        .btn-delete { background: #f8fafc; color: #94a3b8; border: 1px solid #e2e8f0; }
        .btn-delete:hover { background: #ef4444; color: #fff; border-color: #ef4444; }
        
        .row-expanded { background: #f8fafc; }
        .expansion-row td { padding: 0 !important; background: #f8fafc; }
        .expanded-card { padding: 24px; border-bottom: 1px solid #e2e8f0; }
        .expanded-title { font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.05em; }
        .expanded-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
        .detail-box { background: #fff; padding: 12px 16px; border-radius: 10px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 4px; }
        .detail-label { font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; }
        .detail-value { font-size: 14px; font-weight: 600; color: #0f172a; word-break: break-all; }
      `}} />
        </div>
    )
}