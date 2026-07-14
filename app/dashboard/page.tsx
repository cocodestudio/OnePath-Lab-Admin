'use client'
import React from 'react'
import { Building, Hourglass, CheckCircle, TrendingUp, Users } from 'lucide-react'

export default function DashboardOverview() {
    return (
        <div className="overview-container animate-fade-in">
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif" }}>
                    System Overview
                </h1>
                <p style={{ color: '#64748b', fontSize: 15 }}>Welcome back! Here is what's happening across OnePath Lab today.</p>
            </div>

            <div className="stats-grid">
                {[
                    { label: 'Total Registered Labs', value: '142', icon: <Building size={24} color="#3b82f6" />, bg: '#eff6ff' },
                    { label: 'Pending Approvals', value: '12', icon: <Hourglass size={24} color="#f59e0b" />, bg: '#fef3c7' },
                    { label: 'Active Subscriptions', value: '108', icon: <CheckCircle size={24} color="#10b981" />, bg: '#d1fae5' },
                    { label: 'Total Patients Managed', value: '12.4k', icon: <Users size={24} color="#8b5cf6" />, bg: '#ede9fe' },
                ].map((stat, i) => (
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
        .stat-value { font-size: 28px; font-weight: 800; color: #0f172a; font-family: 'Syne', sans-serif; line-height: 1; }
        .quick-actions-box { background: #fff; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 60px 20px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        `
            }} />
        </div>
    )
}