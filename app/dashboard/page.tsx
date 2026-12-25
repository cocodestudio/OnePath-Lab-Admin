'use client'
import React, { useEffect, useState } from 'react'
import Building from '@icons-d2/react/icons/buildings-linear'
import Hourglass from '@icons-d2/react/icons/hourglass-linear'
import CheckCircle from '@icons-d2/react/icons/check-circle-linear'
import TrendingUp from '@icons-d2/react/icons/graph-up-linear'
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
        { label: 'Total Registered Labs', value: stats.totalLabs, icon: <Building size={22} color="#185e48" />, bg: '#ecfdf5' },
        { label: 'Pending Approvals', value: stats.pending, icon: <Hourglass size={22} color="#b45309" />, bg: '#fef3c7' },
        { label: 'Active Subscriptions', value: stats.active, icon: <CheckCircle size={22} color="#0f766e" />, bg: '#ccfbf1' },
    ]

    return (
        <div className="overview-container animate-fade-in">
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: '#101f1a', fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: '-0.02em' }}>
                    System Overview
                </h1>
                <p style={{ color: '#52635d', fontSize: 14 }}>Welcome back! Here is what's happening across OnePath Lab today.</p>
            </div>

            {error && (
                <p style={{ color: '#dc2626', fontSize: 14, marginBottom: 16 }}>{error}</p>
            )}

            <div className="stats-grid">
                {loading && !memoryDashboardStats ? (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="stat-card">
                            <div className="skeleton-box" style={{ width: 52, height: 52, borderRadius: 6, flexShrink: 0 }}></div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                                <div className="skeleton-box" style={{ width: '65%', height: 13, borderRadius: 4 }}></div>
                                <div className="skeleton-box" style={{ width: '40%', height: 28, borderRadius: 4 }}></div>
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
                <TrendingUp size={30} color="#52635d" style={{ marginBottom: 14 }} />
                <h3 style={{ fontSize: 17, color: '#101f1a', marginBottom: 8, fontWeight: 700 }}>Ready to manage labs?</h3>
                <p style={{ color: '#52635d', fontSize: 14 }}>Navigate to "Pending Approvals" from the sidebar to start reviewing new lab requests.</p>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .overview-container { display: flex; flex-direction: column; gap: 20px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .stat-card { background: #ffffff; border: 1px solid #e5e8e6; padding: 20px; border-radius: 8px; display: flex; align-items: center; gap: 16px; }
        .stat-icon-wrap { width: 52px; height: 52px; border-radius: 6px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stat-info { display: flex; flex-direction: column; gap: 4px; }
        .stat-label { font-size: 12px; font-weight: 700; color: #52635d; text-transform: uppercase; letter-spacing: 0.04em; }
        .stat-value { font-size: 28px; font-weight: 700; color: #101f1a; font-family: 'IBM Plex Sans', sans-serif; line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .quick-actions-box { background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 48px 20px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .animate-fade-in { animation: fadeIn 0.25s ease-out forwards; }
        .skeleton-box { background: #eef1ef; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        `
            }} />
        </div>
    )
}