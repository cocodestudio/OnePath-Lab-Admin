'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Hourglass, CheckCircle, MessageSquare, LifeBuoy, LogOut, Menu, X, ShieldAlert, Bell, Search, FileText, Receipt, Building2, Sliders } from 'lucide-react'

import { AdminScroller } from '../components/admin-scroller'

const sidebarLinks = [
    { name: 'Overview', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Pending Approvals', href: '/dashboard/pending', icon: <Hourglass size={20} /> },
    { name: 'Approved Labs', href: '/dashboard/approved', icon: <CheckCircle size={20} /> },
    { name: 'GST Invoices', href: '/dashboard/invoices', icon: <Receipt size={20} /> },
    { name: 'Manage Blogs', href: '/dashboard/blogs', icon: <FileText size={20} /> },
    { name: 'Support Tickets', href: '/dashboard/support', icon: <LifeBuoy size={20} /> },
    { name: 'Broadcast Notifications', href: '/dashboard/notifications', icon: <Bell size={20} /> },
    { name: 'API Integration', href: '/dashboard/api-integration', icon: <Sliders size={20} /> },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [globalSearch, setGlobalSearch] = useState('')
    const pathname = usePathname()
    const router = useRouter()

    useEffect(() => { 
        setMounted(true)
        if (typeof window !== 'undefined') {
            const initialQ = new URLSearchParams(window.location.search).get('q') || ''
            setGlobalSearch(initialQ)
        }
    }, [])

    const handleSearchChange = (val: string) => {
        setGlobalSearch(val)
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('admin-global-search', { detail: val }))
            const url = new URL(window.location.href)
            if (val.trim()) {
                url.searchParams.set('q', val)
            } else {
                url.searchParams.delete('q')
            }
            window.history.replaceState({}, '', url.toString())
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('admin_token')
        document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0;"
        if (typeof window !== 'undefined') {
            window.location.href = '/'
        } else {
            router.push('/')
        }
    }

    if (!mounted) return null

    return (
        <div className="admin-layout">
            {isSidebarOpen && <div className="mobile-overlay" onClick={() => setIsSidebarOpen(false)}></div>}

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <ShieldAlert size={28} color="#60a5fa" />
                    <span className="brand-text">OnePath <span style={{ color: '#94a3b8' }}>Admin</span></span>
                    <button className="close-btn" onClick={() => setIsSidebarOpen(false)}>
                        <X size={24} color="#94a3b8" />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">MAIN MENU</div>
                    {sidebarLinks.map((link) => {
                        const isActive = link.href === '/dashboard' 
                            ? pathname === '/dashboard' 
                            : (pathname === link.href || pathname.startsWith(link.href + '/'))
                        return (
                            <Link key={link.name} href={link.href} className={`nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsSidebarOpen(false)}>
                                <span className="nav-icon">{link.icon}</span>
                                {link.name}
                                {isActive && <div className="active-indicator"></div>}
                            </Link>
                        )
                    })}
                </nav>

                <div className="sidebar-footer">
                    <button onClick={handleLogout} className="logout-btn">
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </aside>

            <div className="main-content">
                <header className="top-header">
                    <div className="header-left">
                        <button className="menu-btn" onClick={() => setIsSidebarOpen(true)}>
                            <Menu size={24} color="#0f172a" />
                        </button>
                        <div className="search-bar">
                            <Search size={18} color="#94a3b8" />
                            <input 
                                type="text" 
                                value={globalSearch}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                placeholder="Search by name, phone, lab or email..." 
                            />
                            {globalSearch && (
                                <button 
                                    onClick={() => handleSearchChange('')}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                                    title="Clear search"
                                >
                                    <X size={14} color="#94a3b8" />
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="header-right">
                        <div className="admin-profile">
                            <div className="avatar">M</div>
                            <div className="admin-info">
                                <span className="admin-name">Moh Abuzar</span>
                                <span className="admin-role">System Admin</span>
                            </div>
                        </div>
                    </div>
                </header>

                <AdminScroller>
                    {children}
                </AdminScroller>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .admin-layout { display: flex; height: 100vh; width: 100vw; max-width: 100vw; background: #f8fafc !important; overflow: hidden; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        .sidebar { width: 280px; background: #0f172a; display: flex; flex-direction: column; transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); z-index: 50; flex-shrink: 0; }
        .sidebar-header { height: 72px; display: flex; align-items: center; padding: 0 24px; gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .brand-text { color: #fff; font-family: 'Inter', sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.02em; }
        .sidebar-nav { flex: 1; padding: 24px 16px; overflow-y: auto; }
        .nav-section { font-size: 11px; font-weight: 700; color: #64748b; letter-spacing: 0.05em; margin-bottom: 12px; padding-left: 12px; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px; color: #94a3b8; text-decoration: none; border-radius: 12px; font-size: 14.5px; font-weight: 600; transition: all 0.2s ease; position: relative; margin-bottom: 4px; }
        .nav-item:hover { background: rgba(255,255,255,0.05); color: #fff; }
        .nav-item.active { background: #2563eb; color: #fff; }
        .nav-icon { display: flex; align-items: center; justify-content: center; }
        .active-indicator { position: absolute; left: -16px; top: 50%; transform: translateY(-50%); width: 4px; height: 20px; background: #fff; border-radius: 0 4px 4px 0; }
        .sidebar-footer { padding: 20px 16px; border-top: 1px solid rgba(255,255,255,0.05); }
        .logout-btn { width: 100%; display: flex; align-items: center; gap: 12px; padding: 12px; background: transparent; border: none; color: #ef4444; font-size: 14.5px; font-weight: 600; cursor: pointer; border-radius: 12px; transition: all 0.2s; }
        .logout-btn:hover { background: rgba(239, 68, 68, 0.1); }
        .close-btn { display: none; background: none; border: none; cursor: pointer; margin-left: auto; }
        .main-content { flex: 1; display: flex; flex-direction: column; min-width: 0; max-width: 100%; background: #f8fafc; overflow-x: hidden; }
        .top-header { height: 72px; background: #fff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; flex-shrink: 0; }
        .header-left, .header-right { display: flex; align-items: center; gap: 20px; }
        .menu-btn { display: none; background: none; border: none; cursor: pointer; padding: 0; }
        .search-bar { display: flex; align-items: center; gap: 10px; background: #f1f5f9; padding: 10px 16px; border-radius: 100px; width: 340px; border: 1px solid transparent; transition: all 0.2s; }
        .search-bar:focus-within { background: #fff; border-color: #cbd5e1; box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
        .search-bar input { border: none; background: transparent; outline: none; width: 100%; font-size: 13.5px; color: #0f172a; }
        .avatar { width: 40px; height: 40px; border-radius: 50%; background: #2563eb; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; }
        .admin-profile { display: flex; align-items: center; gap: 12px; cursor: pointer; padding: 6px; border-radius: 100px; transition: background 0.2s; }
        .admin-info { display: flex; flex-direction: column; }
        .admin-name { font-size: 14px; font-weight: 700; color: #0f172a; }
        .admin-role { font-size: 12px; color: #64748b; font-weight: 500; }
        .page-wrapper { flex: 1; padding: 32px; overflow-y: auto; overflow-x: hidden; max-width: 100%; width: 100%; background: #f8fafc; }
        .mobile-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.4); backdrop-filter: blur(2px); z-index: 40; }
        @media (max-width: 1024px) {
          .sidebar { position: fixed; top: 0; bottom: 0; left: 0; transform: translateX(-100%); }
          .sidebar.open { transform: translateX(0); }
          .close-btn, .menu-btn { display: block; }
          .top-header { padding: 0 20px; }
          .page-wrapper { padding: 20px; }
          .search-bar { display: none; }
        }
        `
            }} />
        </div>
    )
}