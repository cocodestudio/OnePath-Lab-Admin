'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import LayoutDashboard from '@icons-d2/react/icons/widget-2-linear'
import Hourglass from '@icons-d2/react/icons/hourglass-linear'
import CheckCircle from '@icons-d2/react/icons/check-circle-linear'
import LifeBuoy from '@icons-d2/react/icons/headphones-round-linear'
import LogOut from '@icons-d2/react/icons/logout-2-linear'
import Menu from '@icons-d2/react/icons/hamburger-menu-linear'
import X from '@icons-d2/react/icons/close-circle-linear'
import ShieldAlert from '@icons-d2/react/icons/shield-keyhole-linear'
import Bell from '@icons-d2/react/icons/bell-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import FileText from '@icons-d2/react/icons/file-text-linear'
import Receipt from '@icons-d2/react/icons/bill-list-linear'
import Sliders from '@icons-d2/react/icons/tuning-2-linear'
import FlaskConical from '@icons-d2/react/vadivam/icons/flask-conical'

import { AdminScroller } from '../components/admin-scroller'

const sidebarLinks = [
    { name: 'Overview', href: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Pending Approvals', href: '/dashboard/pending', icon: <Hourglass size={18} /> },
    { name: 'Approved Labs', href: '/dashboard/approved', icon: <CheckCircle size={18} /> },
    { name: 'Test Catalog', href: '/dashboard/test-catalog', icon: <FlaskConical size={18} /> },
    { name: 'GST Invoices', href: '/dashboard/invoices', icon: <Receipt size={18} /> },
    { name: 'Manage Blogs', href: '/dashboard/blogs', icon: <FileText size={18} /> },
    { name: 'Support Tickets', href: '/dashboard/support', icon: <LifeBuoy size={18} /> },
    { name: 'Broadcast Notifications', href: '/dashboard/notifications', icon: <Bell size={18} /> },
    { name: 'API Integration', href: '/dashboard/api-integration', icon: <Sliders size={18} /> },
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
                    <span className="brand-badge">
                        <ShieldAlert size={20} color="#ffffff" />
                    </span>
                    <span className="brand-text">OnePath <span style={{ color: '#185e48' }}>Admin</span></span>
                    <button className="close-btn" onClick={() => setIsSidebarOpen(false)} aria-label="Close navigation menu">
                        <X size={22} color="#52635d" />
                    </button>
                </div>

                <nav className="sidebar-nav" aria-label="Admin navigation">
                    <div className="nav-section">MAIN MENU</div>
                    {sidebarLinks.map((link) => {
                        const isActive = link.href === '/dashboard' 
                            ? pathname === '/dashboard' 
                            : (pathname === link.href || pathname.startsWith(link.href + '/'))
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                title={link.name}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                                onClick={() => setIsSidebarOpen(false)}
                            >
                                <span className="nav-icon">{link.icon}</span>
                                <span className="nav-label">{link.name}</span>
                                {isActive && <div className="active-indicator"></div>}
                            </Link>
                        )
                    })}
                </nav>

                <div className="sidebar-footer">
                    <button onClick={handleLogout} className="logout-btn" title="Logout">
                        <LogOut size={18} /> <span className="logout-label">Logout</span>
                    </button>
                </div>
            </aside>

            <div className="main-content">
                <header className="top-header">
                    <div className="header-left">
                        <button className="menu-btn" onClick={() => setIsSidebarOpen(true)} aria-label="Open navigation menu">
                            <Menu size={22} color="#101f1a" />
                        </button>
                        <div className="search-bar">
                            <Search size={17} color="#52635d" />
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
                                    aria-label="Clear search"
                                >
                                    <X size={14} color="#52635d" />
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
        .admin-layout { display: flex; height: 100vh; width: 100%; max-width: 100%; background: #fbfbfa !important; overflow: hidden; font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; }
        .sidebar { width: 256px; background: #ffffff; border-right: 1px solid #e5e8e6; display: flex; flex-direction: column; transition: transform 0.25s ease, width 0.2s ease; z-index: 50; flex-shrink: 0; }
        .sidebar-header { height: 64px; display: flex; align-items: center; padding: 0 20px; gap: 10px; border-bottom: 1px solid #e5e8e6; }
        .brand-badge { width: 32px; height: 32px; border-radius: 6px; background: #185e48; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .brand-text { color: #101f1a; font-family: 'IBM Plex Sans', sans-serif; font-weight: 700; font-size: 17px; letter-spacing: -0.02em; white-space: nowrap; }
        .sidebar-nav { flex: 1; padding: 16px 12px; overflow-y: auto; }
        .nav-section { font-size: 11px; font-weight: 700; color: #52635d; letter-spacing: 0.06em; margin-bottom: 10px; padding-left: 10px; }
        .nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; color: #52635d; text-decoration: none; border-radius: 6px; font-size: 13.5px; font-weight: 600; transition: all 0.15s ease; position: relative; margin-bottom: 3px; white-space: nowrap; }
        .nav-item:hover { background: #f4f6f5; color: #101f1a; }
        .nav-item.active { background: #ecfdf5; color: #185e48; font-weight: 700; }
        .nav-icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .active-indicator { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 3px; height: 18px; background: #185e48; border-radius: 0 3px 3px 0; }
        .sidebar-footer { padding: 14px 12px; border-top: 1px solid #e5e8e6; }
        .logout-btn { width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: transparent; border: none; color: #dc2626; font-size: 13.5px; font-weight: 600; cursor: pointer; border-radius: 6px; transition: all 0.15s; }
        .logout-btn:hover { background: #fef2f2; }
        .close-btn { display: none; background: none; border: none; cursor: pointer; margin-left: auto; }
        .main-content { flex: 1; display: flex; flex-direction: column; min-width: 0; max-width: 100%; background: #fbfbfa; overflow-x: hidden; }
        .top-header { height: 64px; background: #ffffff; border-bottom: 1px solid #e5e8e6; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; gap: 12px; flex-shrink: 0; }
        .header-left, .header-right { display: flex; align-items: center; gap: 14px; min-width: 0; }
        .header-left { flex: 1; }
        .menu-btn { display: none; background: none; border: 1px solid #e5e8e6; border-radius: 6px; cursor: pointer; padding: 6px; flex-shrink: 0; }
        .search-bar { display: flex; align-items: center; gap: 10px; background: #f4f6f5; padding: 8px 14px; border-radius: 6px; width: 100%; max-width: 360px; border: 1px solid #e5e8e6; transition: all 0.15s; }
        .search-bar:focus-within { background: #ffffff; border-color: #185e48; box-shadow: 0 0 0 2px rgba(24, 94, 72, 0.12); }
        .search-bar input { border: none; background: transparent; outline: none; width: 100%; min-width: 0; font-size: 13.5px; color: #101f1a; }
        .avatar { width: 36px; height: 36px; border-radius: 6px; background: #185e48; color: #ffffff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0; }
        .admin-profile { display: flex; align-items: center; gap: 10px; padding: 4px; border-radius: 6px; }
        .admin-info { display: flex; flex-direction: column; }
        .admin-name { font-size: 13px; font-weight: 700; color: #101f1a; white-space: nowrap; }
        .admin-role { font-size: 11px; color: #52635d; font-weight: 500; }
        .page-wrapper { flex: 1; padding: 24px 28px; overflow-y: auto; overflow-x: hidden; max-width: 100%; width: 100%; background: #fbfbfa; }
        .mobile-overlay { position: fixed; inset: 0; background: rgba(16, 31, 26, 0.4); backdrop-filter: blur(2px); z-index: 40; }
        @media (min-width: 768px) and (max-width: 1023px) {
          .sidebar { width: 68px; }
          .sidebar-header { justify-content: center; padding: 0; }
          .brand-text, .nav-section, .nav-label, .logout-label { display: none; }
          .nav-item { justify-content: center; padding: 11px; }
          .logout-btn { justify-content: center; padding: 11px; }
          .top-header { padding: 0 20px; }
          .page-wrapper { padding: 20px; }
        }
        @media (max-width: 767px) {
          .sidebar { position: fixed; top: 0; bottom: 0; left: 0; width: 260px; transform: translateX(-100%); visibility: hidden; pointer-events: none; }
          .sidebar.open { transform: translateX(0); visibility: visible; pointer-events: auto; }
          .close-btn, .menu-btn { display: inline-flex; align-items: center; justify-content: center; }
          .top-header { padding: 0 14px; }
          .page-wrapper { padding: 16px 14px; }
          .admin-info { display: none; }
          .search-bar { padding: 6px 10px; }
          .search-bar input { font-size: 16px; }
        }
        `
            }} />
        </div>
    )
}