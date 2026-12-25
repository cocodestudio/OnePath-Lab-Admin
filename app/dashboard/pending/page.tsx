'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Clock from '@icons-d2/react/icons/clock-circle-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import XCircle from '@icons-d2/react/icons/close-circle-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import Building from '@icons-d2/react/icons/buildings-linear'
import Eye from '@icons-d2/react/icons/eye-linear'
import ChevronUp from '@icons-d2/react/icons/alt-arrow-up-linear'
import Mail from '@icons-d2/react/icons/letter-linear'
import Phone from '@icons-d2/react/icons/phone-linear'
import Users from '@icons-d2/react/icons/users-group-rounded-linear'
import Calendar from '@icons-d2/react/icons/calendar-linear'
import ShieldCheck from '@icons-d2/react/icons/shield-check-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import { getAdminApiBaseUrl } from '@/app/lib/api'
import { ConfirmDialog } from '@/app/components/confirm-dialog'

export default function PendingApprovals() {
    const [labs, setLabs] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [expandedLabId, setExpandedLabId] = useState<number | null>(null)
    const [autoApprove, setAutoApprove] = useState<boolean>(true)
    const [updatingSetting, setUpdatingSetting] = useState<boolean>(false)
    const [confirmAction, setConfirmAction] = useState<{
        type: 'approve' | 'reject'
        id: number
        labName: string
    } | null>(null)
    const [isConfirmBusy, setIsConfirmBusy] = useState(false)
    const router = useRouter()

    const fetchPendingLabs = async () => {
        setIsLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()

            const [pendingRes, settingsRes] = await Promise.all([
                fetch(`${baseUrl}/api/admin/pending-users`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                }),
                fetch(`${baseUrl}/api/admin/settings`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                })
            ])

            if (pendingRes.status === 401 || settingsRes.status === 401) {
                console.error("401 Error: Token is invalid or expired. Redirecting to login.")
                alert("Session expired. Please log in again.");
                localStorage.removeItem('admin_token');
                document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;";
                setIsLoading(false)
                router.push('/')
                return
            }

            const data = await pendingRes.json()
            if (pendingRes.ok) {
                setLabs(data)
            }

            if (settingsRes.ok) {
                const settingsData = await settingsRes.json()
                if (typeof settingsData.auto_approve_registrations === 'boolean') {
                    setAutoApprove(settingsData.auto_approve_registrations)
                }
            }
        } catch (error) {
            console.error("Fetch Error:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchPendingLabs()
    }, [])

    const handleToggleAutoApprove = async () => {
        const nextState = !autoApprove
        setUpdatingSetting(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()

            const res = await fetch(`${baseUrl}/api/admin/settings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ auto_approve_registrations: nextState })
            })

            if (res.ok) {
                setAutoApprove(nextState)
            } else {
                alert('Failed to update setting. Code: ' + res.status)
            }
        } catch (e) {
            alert('Error updating auto-approval setting.')
        } finally {
            setUpdatingSetting(false)
        }
    }

    const toggleExpand = (id: number) => {
        setExpandedLabId(expandedLabId === id ? null : id)
    }

    const handleApprove = (id: number, labName: string) => {
        setConfirmAction({ type: 'approve', id, labName })
    }

    const handleReject = (id: number, labName: string) => {
        setConfirmAction({ type: 'reject', id, labName })
    }

    const executeConfirmedAction = async () => {
        if (!confirmAction) return
        const { type, id, labName } = confirmAction
        setIsConfirmBusy(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = getAdminApiBaseUrl()
            const endpoint = type === 'approve' ? '/api/admin/approve-user' : '/api/admin/reject-user'

            const response = await fetch(`${baseUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ id })
            })

            if (response.status === 401) {
                alert("Session expired. Please log in again.");
                router.push('/');
                return;
            }

            if (response.ok) {
                setLabs(labs.filter(lab => lab.id !== id))
                if (expandedLabId === id) setExpandedLabId(null)
                alert(
                    type === 'approve'
                        ? `${labName} has been approved successfully!`
                        : `${labName} has been rejected and deleted.`
                )
            } else {
                alert(`${type === 'approve' ? 'Approval' : 'Rejection'} failed. Status: ${response.status}`)
            }
        } catch {
            alert(`Something went wrong during ${type === 'approve' ? 'approval' : 'rejection'}.`)
        } finally {
            setIsConfirmBusy(false)
            setConfirmAction(null)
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

    return (
        <div className="pending-container animate-fade-in">
            {/* Auto-Approval Mode Banner Toggle */}
            <div style={{
                background: autoApprove ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                border: autoApprove ? '1.5px solid #86efac' : '1.5px solid #fde68a',
                borderRadius: '16px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '20px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        background: autoApprove ? '#22c55e' : '#f59e0b',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                        {autoApprove ? <Sparkles size={20} /> : <Clock size={20} />}
                    </div>
                    <div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: autoApprove ? '#14532d' : '#78350f', fontFamily: "'IBM Plex Sans', sans-serif" }}>
                            Auto-Approve Signups: {autoApprove ? 'ON (Instant 7-Day Access)' : 'OFF (Manual Review Required)'}
                        </div>
                        <p style={{ fontSize: '13px', color: autoApprove ? '#166534' : '#92400e', margin: 0, marginTop: '2px' }}>
                            {autoApprove
                                ? 'New users are automatically approved with a 7-day free trial and can log in immediately.'
                                : 'New registrations will arrive here in "Pending Approvals" for your manual review and approval.'}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleToggleAutoApprove}
                    disabled={updatingSetting}
                    style={{
                        padding: '10px 20px',
                        borderRadius: '12px',
                        background: autoApprove ? '#16a34a' : '#d97706',
                        color: '#fff',
                        border: 'none',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        cursor: updatingSetting ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s ease'
                    }}
                >
                    {autoApprove ? <ShieldCheck size={18} /> : <Clock size={18} />}
                    <span>{updatingSetting ? 'Saving...' : (autoApprove ? 'Switch to Manual Mode' : 'Enable Instant Auto-Approval')}</span>
                </button>
            </div>

            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, color: '#101f1a', fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Clock size={24} color="#d97706" /> Pending Approvals
                    </h1>
                    <p style={{ color: '#52635d', fontSize: 14, marginTop: 4 }}>Review and approve new lab registration requests.</p>
                </div>

                <div className="header-actions">
                    <div className="local-search">
                        <Search size={17} color="#52635d" />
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
                                <th>Plan & Patients</th>
                                <th>Registration Date</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px 20px', color: '#52635d' }}>
                                        <div className="spinner" style={{ margin: '0 auto', borderColor: '#185e48', borderRightColor: 'transparent' }}></div>
                                        <div style={{ marginTop: 10 }}>Loading requests...</div>
                                    </td>
                                </tr>
                            ) : filteredLabs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                                        <div style={{ marginBottom: 12, display: 'inline-flex', padding: 16, background: '#f8fafc', borderRadius: '50%', color: '#94a3b8' }}>
                                            <CheckCircle2 size={32} color="#10b981" />
                                        </div>
                                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                                            {searchTerm ? 'No matching requests' : (autoApprove ? 'All Signups Auto-Approved!' : 'All Caught Up!')}
                                        </h3>
                                        <p style={{ fontSize: 14, margin: 0 }}>
                                            {searchTerm
                                                ? 'Try adjusting your search criteria.'
                                                : (autoApprove
                                                    ? 'Auto-Approval is enabled. New labs are directly added to the Approved Labs list.'
                                                    : 'There are no pending lab requests right now.')}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredLabs.map((lab) => {
                                    const isExpanded = expandedLabId === lab.id
                                    return (
                                        <React.Fragment key={lab.id}>
                                            <tr className={isExpanded ? 'row-expanded' : ''}>
                                                <td>
                                                    <div className="lab-cell">
                                                        <div className="lab-avatar-square">
                                                            <Building size={20} color="#f59e0b" />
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
                                                    <div className="info-stack">
                                                        <div>
                                                            <span className="badge badge-plan">
                                                                {lab.plan_type ? lab.plan_type.toUpperCase() : 'STANDARD'}
                                                            </span>
                                                        </div>
                                                        <div className="info-item" style={{ marginTop: 4 }}>
                                                            <Users size={14} color="#64748b" />
                                                            <span>{lab.patient_count || '0-50'} / day</span>
                                                        </div>
                                                    </div>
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
                                                            className="btn-action btn-view"
                                                            onClick={() => toggleExpand(lab.id)}
                                                            title="View Details"
                                                        >
                                                            {isExpanded ? <ChevronUp size={16} /> : <Eye size={16} />}
                                                        </button>

                                                        <button
                                                            className="btn-action btn-approve"
                                                            onClick={() => handleApprove(lab.id, lab.lab_name)}
                                                            title="Approve Request"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                            <span>Approve</span>
                                                        </button>

                                                        <button
                                                            className="btn-action btn-reject"
                                                            onClick={() => handleReject(lab.id, lab.lab_name)}
                                                            title="Reject and Delete"
                                                        >
                                                            <XCircle size={16} />
                                                            <span>Reject</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr className="expansion-row">
                                                    <td colSpan={5}>
                                                        <div className="expanded-card">
                                                            <h4 className="expanded-title">Full Laboratory Registration Details</h4>
                                                            <div className="expanded-grid">
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Lab Name</span>
                                                                    <span className="detail-value">{lab.lab_name || 'N/A'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Owner / Doctor Name</span>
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
                                                                    <span className="detail-label">Expected Daily Volume</span>
                                                                    <span className="detail-value">{lab.patient_count || '1-50'} patients</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Requested Plan</span>
                                                                    <span className="detail-value">{lab.plan_type || 'Trial'}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Registered On</span>
                                                                    <span className="detail-value">{formatDate(lab.created_at)}</span>
                                                                </div>
                                                                <div className="detail-box">
                                                                    <span className="detail-label">Application Status</span>
                                                                    <span className="detail-value" style={{ color: '#f59e0b', fontWeight: 700 }}>
                                                                        Pending Verification
                                                                    </span>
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

            <ConfirmDialog
                open={Boolean(confirmAction)}
                title={confirmAction?.type === 'approve' ? 'Approve Laboratory Account' : 'Reject & Delete Laboratory'}
                message={
                    confirmAction?.type === 'approve'
                        ? `Approve ${confirmAction.labName}? They will gain immediate portal access.`
                        : `Reject and permanently delete ${confirmAction?.labName}? This action cannot be undone.`
                }
                confirmLabel={confirmAction?.type === 'approve' ? 'Approve Lab' : 'Reject & Delete'}
                variant={confirmAction?.type === 'approve' ? 'primary' : 'danger'}
                isBusy={isConfirmBusy}
                onConfirm={executeConfirmedAction}
                onCancel={() => !isConfirmBusy && setConfirmAction(null)}
            />

            <style dangerouslySetInnerHTML={{
                __html: `
        .pending-container { display: flex; flex-direction: column; gap: 20px; width: 100%; max-width: 100%; }
        .page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .header-actions { display: flex; align-items: center; gap: 12px; width: 100%; max-width: 320px; }
        .local-search { display: flex; align-items: center; gap: 8px; background: #ffffff; border: 1px solid #dce2df; padding: 10px 14px; border-radius: 6px; width: 100%; }
        .local-search input { border: none; outline: none; width: 100%; font-size: 14px; color: #101f1a; background: transparent; }
        @media (max-width: 640px) { .header-actions { max-width: 100%; } .local-search input { font-size: 16px; } }
        
        .table-card { background: #ffffff; border: 1px solid #e5e8e6; border-radius: 8px; overflow: hidden; }
        .table-responsive { overflow-x: auto; }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table th { background: #fbfbfa; padding: 14px 18px; font-size: 11.5px; font-weight: 700; color: #52635d; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #e5e8e6; }
        .custom-table td { padding: 14px 18px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        
        .lab-cell { display: flex; align-items: center; gap: 12px; }
        .lab-avatar-square { width: 42px; height: 42px; border-radius: 6px; background: #fef3c7; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .lab-name-text { font-weight: 700; color: #101f1a; font-size: 14.5px; }
        .lab-contact-name { font-size: 12.5px; color: #52635d; margin-top: 2px; }
        
        .info-stack { display: flex; flex-direction: column; gap: 4px; }
        .info-item { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #334155; }
        
        .badge { padding: 4px 10px; border-radius: 4px; font-size: 11px; font-weight: 700; display: inline-block; }
        .badge-plan { background: #ecfdf5; color: #185e48; }
        
        .date-cell { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #52635d; }
        
        .action-buttons-cell { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
        .btn-action { display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; border: none; cursor: pointer; transition: all 0.15s ease; }
        .btn-view { background: #f4f6f5; color: #52635d; }
        .btn-view:hover { background: #e5e8e6; color: #101f1a; }
        .btn-approve { background: #ecfdf5; color: #185e48; border: 1px solid #a7f3d0; }
        .btn-approve:hover { background: #185e48; color: #fff; }
        .btn-reject { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
        .btn-reject:hover { background: #dc2626; color: #fff; }
        
        .row-expanded { background: #fbfbfa; }
        .expansion-row td { padding: 0 !important; background: #fbfbfa; }
        .expanded-card { padding: 20px; border-bottom: 1px solid #e5e8e6; }
        .expanded-title { font-size: 13px; font-weight: 700; color: #101f1a; margin-bottom: 14px; text-transform: uppercase; letter-spacing: 0.04em; }
        .expanded-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
        .detail-box { background: #ffffff; padding: 12px 14px; border-radius: 6px; border: 1px solid #e5e8e6; display: flex; flex-direction: column; gap: 4px; }
        .detail-label { font-size: 11px; font-weight: 600; color: #52635d; text-transform: uppercase; }
        .detail-value { font-size: 13.5px; font-weight: 600; color: #101f1a; word-break: break-all; }
      `}} />
        </div>
    )
}