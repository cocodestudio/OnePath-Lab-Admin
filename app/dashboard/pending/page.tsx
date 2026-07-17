'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, CheckCircle2, XCircle, Search, Building, Eye, ChevronUp, Mail, Phone, Users, Calendar } from 'lucide-react'

export default function PendingApprovals() {
    const [labs, setLabs] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [expandedLabId, setExpandedLabId] = useState<number | null>(null)
    const router = useRouter()

    const fetchPendingLabs = async () => {
        setIsLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

            const response = await fetch(`${baseUrl}/api/admin/pending-users`, {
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
                setLabs(data)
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

    const toggleExpand = (id: number) => {
        setExpandedLabId(expandedLabId === id ? null : id)
    }

    const handleApprove = async (id: number, labName: string) => {
        if (confirm(`Are you sure you want to APPROVE ${labName}?`)) {
            try {
                const token = localStorage.getItem('admin_token')
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

                const response = await fetch(`${baseUrl}/api/admin/approve-user`, {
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
                    alert(`${labName} has been approved successfully!`)
                } else {
                    alert('Approval failed. Status: ' + response.status)
                }
            } catch (error) {
                alert('Something went wrong during approval.')
            }
        }
    }

    const handleReject = async (id: number, labName: string) => {
        if (confirm(`Are you sure you want to REJECT and DELETE ${labName}? This action cannot be undone.`)) {
            try {
                const token = localStorage.getItem('admin_token')
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

                const response = await fetch(`${baseUrl}/api/admin/reject-user`, {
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
                    alert(`${labName} has been rejected and deleted.`)
                } else {
                    alert('Rejection failed. Status: ' + response.status)
                }
            } catch (error) {
                alert('Something went wrong during rejection.')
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

    return (
        <div className="pending-container animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Clock size={28} color="#f59e0b" /> Pending Approvals
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>Review and approve new lab registration requests.</p>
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
                                <th>Plan & Patients</th>
                                <th>Registration Date</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                        <div className="spinner" style={{ margin: '0 auto', borderColor: '#3b82f6', borderRightColor: 'transparent' }}></div>
                                        <div style={{ marginTop: 10 }}>Loading requests...</div>
                                    </td>
                                </tr>
                            ) : filteredLabs.length > 0 ? (
                                filteredLabs.map((lab) => (
                                    <React.Fragment key={lab.id}>
                                        <tr className={expandedLabId === lab.id ? 'active-row' : ''}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <div className="lab-avatar"><Building size={18} /></div>
                                                    <div>
                                                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{lab.lab_name}</div>
                                                        <div style={{ fontSize: 13, color: '#64748b' }}>{lab.name}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 500, color: '#334155' }}>{lab.email}</div>
                                                <div style={{ fontSize: 13, color: '#64748b' }}>{lab.phone}</div>
                                            </td>
                                            <td>
                                                <span className={`plan-badge ${lab.plan_type ? lab.plan_type.toLowerCase() : 'basic'}`}>
                                                    {lab.plan_type || 'Basic'} Plan
                                                </span>
                                                <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                                                    Vol: {lab.patient_count || 'N/A'} /day
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ color: '#334155', fontWeight: 500 }}>{formatDate(lab.created_at)}</div>
                                                <div style={{ color: '#f59e0b', fontSize: 12, fontWeight: 700, marginTop: 4 }}>Awaiting Review</div>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                                    <button onClick={() => toggleExpand(lab.id)} className="action-btn view-btn" title="View Profile">
                                                        {expandedLabId === lab.id ? <><ChevronUp size={18} /> Close</> : <><Eye size={18} /> View</>}
                                                    </button>
                                                    <button onClick={() => handleApprove(lab.id, lab.lab_name)} className="action-btn approve-btn" title="Approve">
                                                        <CheckCircle2 size={18} /> Approve
                                                    </button>
                                                    <button onClick={() => handleReject(lab.id, lab.lab_name)} className="action-btn reject-btn" title="Reject & Delete">
                                                        <XCircle size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {expandedLabId === lab.id && (
                                            <tr className="expanded-row animate-slide-down">
                                                <td colSpan={5} style={{ padding: 0, borderBottom: '1px solid #e2e8f0' }}>
                                                    <div className="expanded-content">
                                                        <h4 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 16, fontFamily: "'Syne', sans-serif" }}>
                                                            Verification Document Details
                                                        </h4>
                                                        <div className="details-grid">
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Building size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Lab Registry Name</div>
                                                                    <div className="detail-value">{lab.lab_name}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Users size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Requesting Doctor</div>
                                                                    <div className="detail-value">{lab.name}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Mail size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Primary Email</div>
                                                                    <div className="detail-value">{lab.email}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Phone size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Mobile Contact</div>
                                                                    <div className="detail-value">{lab.phone}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Users size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Expected Daily Volume</div>
                                                                    <div className="detail-value">{lab.patient_count || 'N/A'} patients/day</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Calendar size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Application Date</div>
                                                                    <div className="detail-value">{formatDate(lab.created_at)}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                        No pending approvals found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .pending-container { display: flex; flex-direction: column; gap: 24px; }
                .page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; flex-wrap: wrap; gap: 16px; }
                .local-search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #e2e8f0; padding: 10px 16px; border-radius: 12px; width: 300px; transition: all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
                .local-search:focus-within { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
                .local-search input { border: none; outline: none; width: 100%; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #0f172a; }
                .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); overflow: hidden; }
                .table-responsive { width: 100%; overflow-x: auto; }
                .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
                .custom-table th { background: #f8fafc; padding: 16px 24px; font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
                .custom-table td { padding: 20px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; transition: background 0.2s; }
                .custom-table tbody tr:hover td { background: #f8fafc; }
                .custom-table tbody tr.active-row td { background: #f8fafc; border-bottom: none; }
                .custom-table tbody tr.expanded-row:hover td { background: transparent; }
                .lab-avatar { width: 40px; height: 40px; border-radius: 10px; background: #eff6ff; color: #3b82f6; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .plan-badge { padding: 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; letter-spacing: 0.02em; text-transform: capitalize; display: inline-block; }
                .plan-badge.pro { background: #ede9fe; color: #7c3aed; }
                .plan-badge.basic { background: #e0f2fe; color: #0284c7; }
                .action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; border: none; }
                .view-btn { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; width: 90px; justify-content: center; }
                .view-btn:hover { background: #e2e8f0; color: #0f172a; }
                .approve-btn { background: #10b981; color: white; }
                .approve-btn:hover { background: #059669; transform: translateY(-1px); box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2); }
                .reject-btn { background: #fee2e2; color: #ef4444; padding: 8px; }
                .reject-btn:hover { background: #fecaca; }
                .expanded-content { padding: 24px 32px; background: #f8fafc; border-radius: 0 0 16px 16px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); }
                .details-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 24px; }
                .detail-item { display: flex; align-items: flex-start; gap: 12px; }
                .detail-icon { background: #ffffff; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #3b82f6; border: 1px solid #e2e8f0; flex-shrink: 0; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
                .detail-label { font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
                .detail-value { font-size: 15px; font-weight: 600; color: #0f172a; word-break: break-word; }
                .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
                .animate-slide-down { animation: slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .spinner { width: 24px; height: 24px; border: 3px solid #e2e8f0; border-radius: 50%; animation: spin 1s linear infinite; }
                `
            }} />
        </div>
    )
}