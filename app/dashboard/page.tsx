'use client'
import React, { useEffect, useState } from 'react'
import { Building, Hourglass, CheckCircle, TrendingUp } from 'lucide-react'
import { getAdminApiBaseUrl } from '@/app/lib/api'

// Module-level in-memory cache for 0ms transitions
let memoryDashboardStats: { totalLabs: number; pending: number; active: number } | null = null

export default function DashboardOverview() {
    const [stats, setStats] = useState(() => memoryDashboardStats || {
        totalLabs: 0,
        pending: 0,
        active: 0,
    })
    const [loading, setLoading] = useState<boolean>(() => !memoryDashboardStats)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('admin_token')
                const baseUrl = getAdminApiBaseUrl()

                const headers: Record<string, string> = {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`
                }

                const [pendingRes, approvedRes] = await Promise.all([
                    fetch(`${baseUrl}/api/admin/pending-users`, { headers }),
                    fetch(`${baseUrl}/api/admin/approved-users`, { headers }),
                ])

                if (pendingRes.status === 401 || approvedRes.status === 401) {
                    localStorage.removeItem('admin_token')
                    document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;"
                    console.error("401 Error: Token is invalid or expired. Redirecting to login.")
                    return
                }

                const pendingRaw = pendingRes.ok ? await pendingRes.json() : []
                const approvedRaw = approvedRes.ok ? await approvedRes.json() : []

                const pendingData = Array.isArray(pendingRaw) ? pendingRaw : (Array.isArray(pendingRaw?.data) ? pendingRaw.data : [])
                const approvedData = Array.isArray(approvedRaw) ? approvedRaw : (Array.isArray(approvedRaw?.data) ? approvedRaw.data : [])

                // Strictly filter ONLY primary Admin Labs (Exclude B2B, Collection Center, and Staff sub-accounts)
                const isAdminLabUser = (u: any) => {
                    if (!u) return false
                    const role = String(u.role || '').toUpperCase()
                    return (role === 'ADMIN' || role === 'SUPER_ADMIN' || !role) && 
                           role !== 'B2B' && 
                           role !== 'COLLECTION_CENTER' && 
                           role !== 'STAFF'
                }

                const adminApproved = approvedData.filter(isAdminLabUser)
                const adminPending = pendingData.filter(isAdminLabUser)

                const activeCount = adminApproved.filter((lab: any) => lab && (lab.status === 'active' || lab.status === 'Active')).length

                const newStats = {
                    totalLabs: adminPending.length + adminApproved.length,
                    pending: adminPending.length,
                    active: activeCount,
                }
                setStats(newStats)
                memoryDashboardStats = newStats
                setError('')
            } catch (err) {
                console.error("Dashboard Stats Fetch Error:", err)
                if (!memoryDashboardStats) {
                    setError('Failed to load dashboard stats.')
                }
            } finally {
                setLoading(false)
            }
        }

        fetchStats()
    }, [])

    const statCards = [
        { label: 'Total Registered Labs', value: stats.totalLabs, icon: <Building size={24} color="#3b82f6" />, bg: '#eff6ff' },
        { label: 'Pending Approvals', value: stats.pending, icon: <Hourglass size={24} color="#f59e0b" />, bg: '#fef3c7' },
        { label: 'Active Subscriptions', value: stats.active, icon: <CheckCircle size={24} color="#10b981" />, bg: '#d1fae5' },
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
                {loading && !memoryDashboardStats ? (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="stat-card">
                            <div className="skeleton-shimmer" style={{ width: 56, height: 56, borderRadius: 14, flexShrink: 0 }}></div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                                <div className="skeleton-shimmer" style={{ width: '65%', height: 13, borderRadius: 4 }}></div>
                                <div className="skeleton-shimmer" style={{ width: '40%', height: 28, borderRadius: 6 }}></div>
                            </div>
                        </div>
                    ))
                ) : (
                    statCards.map((stat, i) => (
                        <div key={i} className="stat-card">
                            <div className="stat-icon-wrap" style={{ background: stat.bg }}>
                                {stat.icon}
                            </div>
                            <div className="stat-info">
                                <span className="stat-label">{stat.label}</span>
                                <span className="stat-value">{stat.value}</span>
                            </div>
                        </div>
                    ))
                )}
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
        .skeleton-shimmer {
            background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        `
            }} />
        </div>
    )
}