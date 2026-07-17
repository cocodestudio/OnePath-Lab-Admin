'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Search, Building, Ban, Eye, Trash2, PlayCircle, ChevronDown, ChevronUp, Mail, Phone, Users, Calendar } from 'lucide-react'

export default function ApprovedLabs() {
    const [labs, setLabs] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [expandedLabId, setExpandedLabId] = useState<number | null>(null)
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

    return (
        <div className="approved-container animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CheckCircle size={28} color="#10b981" /> Approved Labs
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>Manage active and suspended laboratories.</p>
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
                                <th>Plan & Status</th>
                                <th>Joined Date</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                        <div className="spinner" style={{ margin: '0 auto', borderColor: '#10b981', borderRightColor: 'transparent' }}></div>
                                        <div style={{ marginTop: 10 }}>Loading labs...</div>
                                    </td>
                                </tr>
                            ) : filteredLabs.length > 0 ? (
                                filteredLabs.map((lab) => (
                                    <React.Fragment key={lab.id}>
                                        <tr className={expandedLabId === lab.id ? 'active-row' : ''}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <div className={`lab-avatar ${lab.status === 'suspended' ? 'suspended-avatar' : 'approved-avatar'}`}>
                                                        <Building size={18} />
                                                    </div>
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
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                                                    <span className={`plan-badge ${lab.plan_type ? lab.plan_type.toLowerCase() : 'basic'}`}>
                                                        {lab.plan_type || 'Basic'}
                                                    </span>
                                                    <span className={`status-badge ${lab.status === 'suspended' ? 'suspended' : 'active'}`}>
                                                        <span className="status-dot"></span> {lab.status === 'suspended' ? 'Suspended' : 'Active'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ color: '#334155', fontWeight: 500 }}>{formatDate(lab.created_at)}</div>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                                    <button onClick={() => toggleExpand(lab.id)} className="action-btn view-btn" title="View Details">
                                                        {expandedLabId === lab.id ? <><ChevronUp size={18} /> Close</> : <><Eye size={18} /> View</>}
                                                    </button>

                                                    {lab.status === 'suspended' ? (
                                                        <button onClick={() => handleToggleSuspend(lab.id, lab.lab_name, lab.status)} className="action-btn unsuspend-btn" title="Unsuspend Access">
                                                            <PlayCircle size={18} />
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => handleToggleSuspend(lab.id, lab.lab_name, lab.status)} className="action-btn suspend-btn" title="Suspend Access">
                                                            <Ban size={18} />
                                                        </button>
                                                    )}

                                                    <button onClick={() => handleDelete(lab.id, lab.lab_name)} className="action-btn delete-btn" title="Delete Lab">
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {expandedLabId === lab.id && (
                                            <tr className="expanded-row animate-slide-down">
                                                <td colSpan={5} style={{ padding: 0, borderBottom: '1px solid #e2e8f0' }}>
                                                    <div className="expanded-content">
                                                        <h4 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 16, fontFamily: "'Syne', sans-serif" }}>
                                                            Laboratory Complete Profile
                                                        </h4>
                                                        <div className="details-grid">
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Building size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Lab Name</div>
                                                                    <div className="detail-value">{lab.lab_name}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Users size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Owner Name</div>
                                                                    <div className="detail-value">{lab.name}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Mail size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Email Address</div>
                                                                    <div className="detail-value">{lab.email}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Phone size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Phone Number</div>
                                                                    <div className="detail-value">{lab.phone}</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Users size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Daily Patient Volume</div>
                                                                    <div className="detail-value">{lab.patient_count || 'N/A'} patients/day</div>
                                                                </div>
                                                            </div>
                                                            <div className="detail-item">
                                                                <span className="detail-icon"><Calendar size={16} /></span>
                                                                <div>
                                                                    <div className="detail-label">Registration Date</div>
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
                                        No labs found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .approved-container { display: flex; flex-direction: column; gap: 24px; }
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
                .lab-avatar { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .approved-avatar { background: #ecfdf5; color: #10b981; }
                .suspended-avatar { background: #fef2f2; color: #ef4444; }
                .plan-badge { padding: 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; letter-spacing: 0.02em; text-transform: capitalize; }
                .plan-badge.premium { background: #ffedd5; color: #ea580c; }
                .plan-badge.pro { background: #ede9fe; color: #7c3aed; }
                .plan-badge.basic { background: #e0f2fe; color: #0284c7; }
                .status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; }
                .status-badge.active { background: #d1fae5; color: #059669; border: 1px solid #a7f3d0; }
                .status-badge.suspended { background: #fee2e2; color: #ef4444; border: 1px solid #fecaca; }
                .status-badge.active .status-dot { background: #059669; }
                .status-badge.suspended .status-dot { background: #ef4444; }
                .status-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
                .action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; border: none; }
                .view-btn { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; width: 90px; justify-content: center; }
                .view-btn:hover { background: #e2e8f0; color: #0f172a; }
                .suspend-btn { background: #fff7ed; color: #f97316; padding: 8px; border: 1px solid #ffedd5; }
                .suspend-btn:hover { background: #ffedd5; }
                .unsuspend-btn { background: #ecfdf5; color: #10b981; padding: 8px; border: 1px solid #d1fae5; }
                .unsuspend-btn:hover { background: #d1fae5; }
                .delete-btn { background: #fef2f2; color: #ef4444; padding: 8px; border: 1px solid #fee2e2; }
                .delete-btn:hover { background: #fecaca; }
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