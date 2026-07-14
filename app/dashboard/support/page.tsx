'use client'
import React, { useState } from 'react'
import { LifeBuoy, Search, AlertCircle, CheckCircle2, MessageCircle, Ticket } from 'lucide-react'

// Dummy Data for Support Tickets
const initialTickets = [
    { id: 'TKT-1042', subject: 'Barcode Printer Not Syncing', user: 'Dr. Sharma', labName: 'Apex Diagnostics', priority: 'High', status: 'Open', date: '15 Jun 2026' },
    { id: 'TKT-1041', subject: 'How to add a new lab technician?', user: 'Mr. Gupta', labName: 'Metro Diagnostics', priority: 'Low', status: 'In Progress', date: '14 Jun 2026' },
    { id: 'TKT-1040', subject: 'Billing module showing incorrect total', user: 'Mr. Khan', labName: 'CarePlus Labs', priority: 'High', status: 'Open', date: '14 Jun 2026' },
    { id: 'TKT-1039', subject: 'Need to change registered email', user: 'Dr. Anand', labName: 'HealthFirst Labs', priority: 'Medium', status: 'Resolved', date: '12 Jun 2026' },
]

export default function SupportTickets() {
    const [tickets, setTickets] = useState(initialTickets)
    const [searchTerm, setSearchTerm] = useState('')

    // Mark Ticket as Resolved
    const handleResolve = (id: string) => {
        if (confirm(`Mark ticket ${id} as resolved?`)) {
            setTickets(tickets.map(ticket =>
                ticket.id === id ? { ...ticket, status: 'Resolved' } : ticket
            ))
            alert(`Ticket ${id} marked as resolved!`)
        }
    }

    const filteredTickets = tickets.filter(ticket =>
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.labName.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Helper for Priority Badge
    const getPriorityBadgeClass = (priority: string) => {
        switch (priority) {
            case 'High': return 'priority-high';
            case 'Medium': return 'priority-medium';
            default: return 'priority-low';
        }
    }

    // Helper for Status Badge
    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case 'Resolved': return 'status-resolved';
            case 'In Progress': return 'status-progress';
            default: return 'status-open';
        }
    }

    return (
        <div className="support-container animate-fade-in">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                        <LifeBuoy size={28} color="#ef4444" /> Support Tickets
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>Manage and resolve technical queries from your lab partners.</p>
                </div>

                <div className="header-actions">
                    <div className="local-search">
                        <Search size={18} color="#94a3b8" />
                        <input
                            type="text"
                            placeholder="Search by ticket ID, lab or subject..."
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
                                <th>Ticket Info</th>
                                <th>User & Lab</th>
                                <th>Priority & Status</th>
                                <th>Created Date</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTickets.length > 0 ? (
                                filteredTickets.map((ticket) => (
                                    <tr key={ticket.id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                                <div className="ticket-icon"><Ticket size={18} /></div>
                                                <div>
                                                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 15 }}>{ticket.subject}</div>
                                                    <div style={{ fontSize: 13, color: '#64748b', marginTop: 2, fontFamily: 'monospace' }}>{ticket.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 500, color: '#334155' }}>{ticket.user}</div>
                                            <div style={{ fontSize: 13, color: '#64748b' }}>{ticket.labName}</div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                                <span className={`priority-badge ${getPriorityBadgeClass(ticket.priority)}`}>
                                                    {ticket.priority} Priority
                                                </span>
                                                <span className={`status-badge ${getStatusBadgeClass(ticket.status)}`}>
                                                    {ticket.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ color: '#334155', fontWeight: 500 }}>{ticket.date}</div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                                <button className="action-btn reply-btn" title="View & Reply">
                                                    <MessageCircle size={18} /> Reply
                                                </button>
                                                {ticket.status !== 'Resolved' && (
                                                    <button onClick={() => handleResolve(ticket.id)} className="action-btn resolve-btn" title="Mark as Resolved">
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                        No support tickets found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .support-container { display: flex; flex-direction: column; gap: 24px; }
                
                .page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; flex-wrap: wrap; gap: 16px; }
                
                .local-search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #e2e8f0; padding: 10px 16px; border-radius: 12px; width: 350px; transition: all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
                .local-search:focus-within { border-color: #ef4444; box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1); }
                .local-search input { border: none; outline: none; width: 100%; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #0f172a; }
                
                .table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); overflow: hidden; }
                .table-responsive { width: 100%; overflow-x: auto; }
                
                .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
                .custom-table th { background: #f8fafc; padding: 16px 24px; font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
                .custom-table td { padding: 20px 24px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
                .custom-table tbody tr:hover { background: #f8fafc; }
                .custom-table tbody tr:last-child td { border-bottom: none; }
                
                .ticket-icon { width: 40px; height: 40px; border-radius: 10px; background: #fef2f2; color: #ef4444; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                
                .priority-badge { padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }
                .priority-high { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
                .priority-medium { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
                .priority-low { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

                .status-badge { padding: 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; }
                .status-open { background: #fee2e2; color: #ef4444; }
                .status-progress { background: #e0f2fe; color: #0ea5e9; }
                .status-resolved { background: #d1fae5; color: #10b981; }
                
                .action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; border: none; }
                .reply-btn { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; }
                .reply-btn:hover { background: #e2e8f0; color: #0f172a; }
                .resolve-btn { background: #ecfdf5; color: #10b981; padding: 8px; border: 1px solid #a7f3d0; }
                .resolve-btn:hover { background: #d1fae5; }

                .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                `
            }} />
        </div>
    )
}