'use client'
import React, { useEffect, useState } from 'react'
import { Building, Hourglass, CheckCircle, TrendingUp } from 'lucide-react'
import { getAdminApiBaseUrl } from '@/app/lib/api'

export default function DashboardOverview() {
    const [stats, setStats] = useState({
        totalLabs: 0,
        pending: 0,
        active: 0,
    })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('admin_token')
                const baseUrl = getAdminApiBaseUrl()

                const [pendingRes, approvedRes] = await Promise.all([
                    fetch(`${baseUrl}/api/admin/pending-users`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }),
                    fetch(`${baseUrl}/api/admin/approved-users`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }),
                ])

                if (pendingRes.status === 401 || approvedRes.status === 401) {
                    localStorage.removeItem('admin_token')
                    document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;"
                    console.error("401 Error: Token is invalid or expired. Redirecting to login.")
                    return
                }

                const pendingData = await pendingRes.json()
                const approvedData = await approvedRes.json()

                const activeCount = approvedData.filter((lab: any) => lab.status === 'active').length

                setStats({
                    totalLabs: pendingData.length + approvedData.length,
                    pending: pendingData.length,
                    active: activeCount,
                })
            } catch (err) {
                setError('Failed to load dashboard stats.')
            } finally {
                setLoading(false)
            }
        }

        fetchStats()
    }, [])

    const statCards = [
        { label: 'Total Registered Labs', value: loading ? '—' : stats.totalLabs, icon: <Building size={24} color="#3b82f6" />, bg: '#eff6ff' },
        { label: 'Pending Approvals', value: loading ? '—' : stats.pending, icon: <Hourglass size={24} color="#f59e0b" />, bg: '#fef3c7' },
        { label: 'Active Subscriptions', value: loading ? '—' : stats.active, icon: <CheckCircle size={24} color="#10b981" />, bg: '#d1fae5' },
    ]

    return (
        <div className="overview-container animate-fade-in">
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em' }}>
                    System Overview
                </h1>
                <p style={{ color: '#64748b', fontSize: 15 }}>Welcome back! Here is what's happening across OnePath Lab today.</p>
            </div>

            {error && (
                <p style={{ color: '#ef4444', fontSize: 14, marginBottom: 16 }}>{error}</p>
            )}

            <div className="stats-grid">
                {statCards.map((stat, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon-wrap" style={{ background: stat.bg }}>
                            {stat.icon}
                        </div>
                        <div className="stat-info">
                            <span className="stat-label">{stat.label}</span>
                            <span className="stat-value">{stat.value}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="quick-actions-box">
                <TrendingUp size={32} color="#94a3b8" style={{ marginBottom: 16 }} />
                <h3 style={{ fontSize: 18, color: '#334155', marginBottom: 8, fontWeight: '700' }}>Ready to manage labs?</h3>
                <p style={{ color: '#64748b', fontSize: 14 }}>Navigate to "Pending Approvals" from the sidebar to start reviewing new lab requests.</p>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .overview-container { display: flex; flex-direction: column; gap: 20px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 32px; }
        .stat-card { background: #fff; border: 1px solid #e2e8f0; padding: 24px; border-radius: 16px; display: flex; align-items: center; gap: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); transition: transform 0.2s ease; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); }
        .stat-icon-wrap { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stat-info { display: flex; flex-direction: column; gap: 4px; }
        .stat-label { font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .stat-value { font-size: 28px; font-weight: 800; color: #0f172a; font-family: 'Inter', sans-serif; line-height: 1; letter-spacing: -0.02em; }
        .quick-actions-box { background: #fff; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 60px 20px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        `
            }} />
        </div>
    )
}