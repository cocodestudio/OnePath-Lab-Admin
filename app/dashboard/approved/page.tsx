'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import CheckCircle from '@icons-d2/react/icons/check-circle-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import Building from '@icons-d2/react/icons/buildings-linear'
import Building2 from '@icons-d2/react/icons/buildings-2-linear'
import Users from '@icons-d2/react/icons/users-group-rounded-linear'
import Mail from '@icons-d2/react/icons/letter-linear'
import Phone from '@icons-d2/react/icons/phone-linear'
import Calendar from '@icons-d2/react/icons/calendar-linear'
import SlidersHorizontal from '@icons-d2/react/icons/tuning-2-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import Settings from '@icons-d2/react/icons/settings-linear'
import ArrowRight from '@icons-d2/react/icons/arrow-right-linear'
import { getAdminApiBaseUrl } from '@/app/lib/api'
import {
  formatLabDate,
  getLabPlanSummary,
  getApprovedLabsMemoryCache,
  setApprovedLabsMemoryCache,
  normalizeApprovedLabRow,
  saveSelectedLabInStorage,
} from '@/app/lib/approved-labs-utils'

export default function ApprovedLabs() {
  const [labs, setLabs] = useState<any[]>(() => getApprovedLabsMemoryCache() || [])
  const [activeTab, setActiveTab] = useState<'admin' | 'b2b' | 'cc'>('admin')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState<boolean>(() => !getApprovedLabsMemoryCache())
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [itemsPerPage, setItemsPerPage] = useState<number>(10)
  const router = useRouter()

  const fetchApprovedLabs = async (silent = false) => {
    if (!silent && !getApprovedLabsMemoryCache()) {
      setIsLoading(true)
    }
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()

      const response = await fetch(`${baseUrl}/api/admin/approved-users`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.status === 401) {
        alert('Session expired. Please log in again.')
        localStorage.removeItem('admin_token')
        document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;'
        setIsLoading(false)
        router.push('/')
        return
      }

      const data = await response.json()
      const labsList = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.users)
            ? data.users
            : []
      if (response.ok && Array.isArray(labsList)) {
        const formattedData = labsList.map(normalizeApprovedLabRow)
        setApprovedLabsMemoryCache(formattedData)
        setLabs(formattedData)
      }
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchApprovedLabs(!!getApprovedLabsMemoryCache())

    const handleGlobalSearch = (e: any) => {
      setSearchTerm(e.detail || '')
    }
    window.addEventListener('admin-global-search', handleGlobalSearch)

    if (typeof window !== 'undefined') {
      const initialQ = new URLSearchParams(window.location.search).get('q')
      if (initialQ) setSearchTerm(initialQ)
    }

    return () => {
      window.removeEventListener('admin-global-search', handleGlobalSearch)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, activeTab])

  const adminLabs = labs.filter((l) => !l.role || l.role === 'ADMIN')
  const b2bLabs = labs.filter((l) => l.role === 'B2B')
  const ccLabs = labs.filter((l) => l.role === 'COLLECTION_CENTER')
  const currentTabLabs = activeTab === 'admin' ? adminLabs : activeTab === 'b2b' ? b2bLabs : ccLabs

  const query = searchTerm.toLowerCase().trim()
  const filteredLabs = currentTabLabs.filter((lab) => {
    if (!query) return true
    return (
      (lab.lab_name || '').toLowerCase().includes(query) ||
      (lab.name || '').toLowerCase().includes(query) ||
      (lab.email || '').toLowerCase().includes(query) ||
      (lab.phone || '').toLowerCase().includes(query) ||
      (lab.parent_lab_name || '').toLowerCase().includes(query) ||
      (lab.parent_admin_name || '').toLowerCase().includes(query) ||
      (lab.parent_admin_phone || '').toLowerCase().includes(query)
    )
  })

  const totalPages = Math.max(1, Math.ceil(filteredLabs.length / itemsPerPage))
  const paginatedLabs = filteredLabs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const renderRoleAvatar = (isSuspended: boolean) => {
    const bg = isSuspended ? '#fef2f2' : activeTab === 'b2b' ? '#f5f3ff' : activeTab === 'cc' ? '#ecfdf5' : '#ecfdf5'
    return (
      <div className="lab-avatar-square" style={{ background: bg }}>
        {activeTab === 'b2b' ? (
          <Building2 size={18} color={isSuspended ? '#dc2626' : '#6d28d9'} />
        ) : activeTab === 'cc' ? (
          <Users size={18} color={isSuspended ? '#dc2626' : '#0f766e'} />
        ) : (
          <Building size={18} color={isSuspended ? '#dc2626' : '#185e48'} />
        )}
      </div>
    )
  }

  const renderPlanBlock = (lab: any) => {
    const summary = getLabPlanSummary(lab)
    if (summary.isExpired) {
      return (
        <div className="plan-stack">
          <span className="badge" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
            Expired ({formatLabDate(summary.expiresAt)})
          </span>
          <span className="plan-subtext danger">Needs Renewal</span>
        </div>
      )
    }
    return (
      <div className="plan-stack">
        <span
          className="badge"
          style={{
            background: summary.badgeBg,
            color: summary.badgeColor,
            border: '1px solid rgba(0,0,0,0.05)',
          }}
        >
          {summary.planName}
        </span>
        <span className="plan-subtext">
          Expires: {formatLabDate(summary.expiresAt)} ({summary.daysLeft > 0 ? `${summary.daysLeft}d left` : 'Today'})
        </span>
      </div>
    )
  }

  return (
    <div className="approved-container animate-fade-in">
      <div className="page-header">
        <div className="header-title-wrap">
          <h1 className="page-title">
            <CheckCircle size={26} color="#10b981" className="shrink-0" />
            <span>Approved Labs & Subscriptions</span>
          </h1>
          <p className="page-subtitle">
            Select a laboratory or partner and open <strong>View Setting</strong> to manage plans, departments, branding, and access.
          </p>
        </div>

        <div className="header-actions">
          <div className="local-search">
            <Search size={18} color="#94a3b8" className="shrink-0" />
            <input
              type="text"
              placeholder="Search by lab name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 3 Portal Categories Tabs */}
      <div className="portal-tabs-bar">
        <button
          type="button"
          className={`portal-tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
          onClick={() => setActiveTab('admin')}
        >
          <Building size={16} />
          <span>Lab Admins</span>
          <span className="tab-count-pill">{adminLabs.length}</span>
        </button>

        <button
          type="button"
          className={`portal-tab-btn ${activeTab === 'b2b' ? 'active' : ''}`}
          onClick={() => setActiveTab('b2b')}
        >
          <Building2 size={16} />
          <span>B2B Partners</span>
          <span className="tab-count-pill">{b2bLabs.length}</span>
        </button>

        <button
          type="button"
          className={`portal-tab-btn ${activeTab === 'cc' ? 'active' : ''}`}
          onClick={() => setActiveTab('cc')}
        >
          <Users size={16} />
          <span>Collection Centers (CC)</span>
          <span className="tab-count-pill">{ccLabs.length}</span>
        </button>
      </div>

      <div className="table-card">
        {/* Desktop Table View (>= 960px) */}
        <div className="desktop-table-wrap">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '30%' }}>
                  {activeTab === 'admin' ? 'Lab Details' : activeTab === 'b2b' ? 'B2B Partner Details' : 'Collection Center Details'}
                </th>
                <th style={{ width: '23%' }}>Contact Info</th>
                <th style={{ width: '20%' }}>Subscription Plan</th>
                <th style={{ width: '10%' }}>Status</th>
                <th style={{ width: '11%' }}>Registered</th>
                <th style={{ width: '140px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && labs.length === 0 ? (
                [...Array(5)].map((_, idx) => (
                  <tr key={idx}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="skeleton-shimmer" style={{ width: 36, height: 36, borderRadius: 10 }} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div className="skeleton-shimmer" style={{ width: 140, height: 14, borderRadius: 4 }} />
                          <div className="skeleton-shimmer" style={{ width: 90, height: 10, borderRadius: 4 }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <div className="skeleton-shimmer" style={{ width: 130, height: 12, borderRadius: 4 }} />
                        <div className="skeleton-shimmer" style={{ width: 85, height: 10, borderRadius: 4 }} />
                      </div>
                    </td>
                    <td><div className="skeleton-shimmer" style={{ width: 100, height: 22, borderRadius: 12 }} /></td>
                    <td><div className="skeleton-shimmer" style={{ width: 55, height: 20, borderRadius: 10 }} /></td>
                    <td><div className="skeleton-shimmer" style={{ width: 75, height: 12, borderRadius: 4 }} /></td>
                    <td style={{ textAlign: 'right' }}><div className="skeleton-shimmer" style={{ width: 108, height: 34, borderRadius: 10, marginLeft: 'auto' }} /></td>
                  </tr>
                ))
              ) : filteredLabs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                    <Building size={32} color="#94a3b8" style={{ marginBottom: 12 }} />
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', marginBottom: 4 }}>No laboratories found</h3>
                    <p style={{ fontSize: 14, margin: 0 }}>Try adjusting your search criteria.</p>
                  </td>
                </tr>
              ) : (
                paginatedLabs.map((lab) => {
                  const isSuspended = lab.status === 'suspended'
                  const catalogProfile = lab.catalog_profile || lab.lab?.catalog_profile
                  const isWhiteLabel = Boolean(lab.white_label_active || lab.white_label_enabled || lab.lab?.white_label_enabled)
                  return (
                    <tr key={lab.id} className="hover-row">
                      <td>
                        <div className="lab-cell">
                          {renderRoleAvatar(isSuspended)}
                          <div style={{ minWidth: 0 }}>
                            <div className="lab-name-text">{lab.lab_name || 'Unnamed Lab'}</div>
                            <div className="lab-contact-name">Contact: {lab.name || 'N/A'}</div>
                            {lab.parent_lab_name && (
                              <div className="parent-lab-pill">
                                <Building2 size={12} />
                                <span>Central Lab: <strong>{lab.parent_lab_name}</strong></span>
                              </div>
                            )}
                            <div className="meta-badges-row">
                              {catalogProfile && catalogProfile !== 'FULL_CATALOG' && (
                                <span className="mini-tag green">
                                  <SlidersHorizontal size={10} />
                                  <span>{String(catalogProfile).replace(/_/g, ' ')}</span>
                                </span>
                              )}
                              {isWhiteLabel && (
                                <span className="mini-tag indigo">
                                  <Sparkles size={10} />
                                  <span>WL: {lab.brand_name || lab.lab?.brand_name || 'Active'}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="info-stack">
                          <div className="info-item">
                            <Mail size={13} color="#64748b" />
                            <span className="ellipsis-email" title={lab.email}>{lab.email}</span>
                          </div>
                          <div className="info-item">
                            <Phone size={13} color="#64748b" />
                            <span>{lab.phone || 'N/A'}</span>
                          </div>
                        </div>
                      </td>

                      <td>{renderPlanBlock(lab)}</td>

                      <td>
                        <span className={`badge ${isSuspended ? 'badge-suspended' : lab.status === 'expired' ? 'badge-expired' : 'badge-active'}`}>
                          {isSuspended ? 'SUSPENDED' : lab.status === 'expired' ? 'EXPIRED' : 'ACTIVE'}
                        </span>
                      </td>

                      <td>
                        <div className="date-cell">
                          <Calendar size={13} color="#64748b" />
                          <span>{formatLabDate(lab.created_at)}</span>
                        </div>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <Link
                          href={`/dashboard/approved/${lab.id}`}
                          onClick={() => saveSelectedLabInStorage(lab)}
                          className="btn-view-setting"
                        >
                          <Settings size={14} />
                          <span>View Setting</span>
                        </Link>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Responsive Mobile / Tablet Cards (< 960px) */}
        <div className="mobile-cards-wrap">
          {isLoading && labs.length === 0 ? (
            [...Array(3)].map((_, idx) => (
              <div key={idx} className="mobile-lab-card">
                <div className="skeleton-shimmer" style={{ width: '65%', height: 18, borderRadius: 6 }} />
                <div className="skeleton-shimmer" style={{ width: '90%', height: 14, borderRadius: 6 }} />
                <div className="skeleton-shimmer" style={{ width: '100%', height: 38, borderRadius: 10 }} />
              </div>
            ))
          ) : filteredLabs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
              <Building size={28} color="#94a3b8" style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 700, color: '#334155' }}>No laboratories found</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Try adjusting your search criteria.</div>
            </div>
          ) : (
            paginatedLabs.map((lab) => {
              const isSuspended = lab.status === 'suspended'
              const isWhiteLabel = Boolean(lab.white_label_active || lab.white_label_enabled || lab.lab?.white_label_enabled)
              return (
                <div key={lab.id} className="mobile-lab-card">
                  <div className="mobile-card-top">
                    <div className="lab-cell" style={{ minWidth: 0, flex: 1 }}>
                      {renderRoleAvatar(isSuspended)}
                      <div style={{ minWidth: 0 }}>
                        <div className="lab-name-text">{lab.lab_name || 'Unnamed Lab'}</div>
                        <div className="lab-contact-name">Contact: {lab.name || 'N/A'}</div>
                      </div>
                    </div>
                    <span className={`badge ${isSuspended ? 'badge-suspended' : lab.status === 'expired' ? 'badge-expired' : 'badge-active'}`}>
                      {isSuspended ? 'SUSPENDED' : lab.status === 'expired' ? 'EXPIRED' : 'ACTIVE'}
                    </span>
                  </div>

                  <div className="mobile-card-details">
                    <div className="info-item">
                      <Mail size={13} color="#64748b" />
                      <span style={{ wordBreak: 'break-all' }}>{lab.email}</span>
                    </div>
                    <div className="info-item">
                      <Phone size={13} color="#64748b" />
                      <span>{lab.phone || 'N/A'}</span>
                      <span style={{ color: '#cbd5e1' }}>•</span>
                      <Calendar size={13} color="#64748b" />
                      <span>{formatLabDate(lab.created_at)}</span>
                    </div>
                    {isWhiteLabel && (
                      <div className="meta-badges-row">
                        <span className="mini-tag indigo">
                          <Sparkles size={10} />
                          <span>WL: {lab.brand_name || lab.lab?.brand_name || 'Active'}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mobile-card-footer">
                    {renderPlanBlock(lab)}
                    <Link
                      href={`/dashboard/approved/${lab.id}`}
                      onClick={() => saveSelectedLabInStorage(lab)}
                      className="btn-view-setting"
                    >
                      <Settings size={14} />
                      <span>View Setting</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Pagination Controls */}
        {filteredLabs.length > 0 && (
          <div className="pagination-container">
            <div className="pagination-info">
              Showing <strong>{Math.min((currentPage - 1) * itemsPerPage + 1, filteredLabs.length)}</strong> to{' '}
              <strong>{Math.min(currentPage * itemsPerPage, filteredLabs.length)}</strong> of{' '}
              <strong>{filteredLabs.length}</strong> labs
            </div>

            <div className="pagination-controls">
              <div className="pagination-size">
                <span>Rows:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value))
                    setCurrentPage(1)
                  }}
                  className="pagination-select"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className="pagination-buttons">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn-page"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((page) => totalPages <= 5 || page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                  .map((page, index, array) => {
                    const prev = array[index - 1]
                    const showEllipsis = prev && page - prev > 1
                    return (
                      <React.Fragment key={page}>
                        {showEllipsis && <span className="pagination-ellipsis">...</span>}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          className={`btn-page-number ${currentPage === page ? 'active' : ''}`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    )
                  })}

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn-page"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .approved-container { display: flex; flex-direction: column; gap: 18px; width: 100%; max-width: 100%; }
        .page-header { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 14px; }
        .header-title-wrap { min-width: 0; flex: 1 1 320px; }
        .page-title { margin: 0; font-size: clamp(20px, 2.6vw, 28px); font-weight: 800; color: #0f172a; display: flex; align-items: center; gap: 10px; line-height: 1.2; }
        .page-subtitle { margin: 5px 0 0; color: #64748b; font-size: 14px; line-height: 1.45; }
        .header-actions { display: flex; align-items: center; flex: 0 1 320px; width: 100%; max-width: 340px; }
        .local-search { display: flex; align-items: center; gap: 8px; background: #fff; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 12px; width: 100%; box-sizing: border-box; }
        .local-search input { border: none; outline: none; width: 100%; font-size: 14px; color: #1e293b; background: transparent; }

        .portal-tabs-bar { display: flex; align-items: center; gap: 6px; background: #ffffff; padding: 6px; border-radius: 8px; border: 1px solid #e5e8e6; width: fit-content; max-width: 100%; overflow-x: auto; }
        .portal-tab-btn { display: flex; align-items: center; gap: 7px; padding: 8px 12px; border-radius: 6px; border: none; background: transparent; color: #52635d; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.15s ease; white-space: nowrap; }
        .portal-tab-btn:hover { color: #101f1a; background: #f4f6f5; }
        .portal-tab-btn.active { background: #ecfdf5; color: #185e48; font-weight: 700; }
        .tab-count-pill { padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 700; background: #f4f6f5; color: #52635d; font-variant-numeric: tabular-nums; }
        .portal-tab-btn.active .tab-count-pill { background: #185e48; color: #ffffff; }

        .table-card { background: #ffffff; border: 1px solid #e5e8e6; border-radius: 8px; overflow: hidden; width: 100%; }
        .desktop-table-wrap { width: 100%; overflow-x: auto; }
        .custom-table { width: 100%; border-collapse: collapse; text-align: left; }
        .custom-table th { background: #fbfbfa; padding: 12px 16px; font-size: 11.5px; font-weight: 700; color: #52635d; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #e5e8e6; white-space: nowrap; }
        .custom-table td { padding: 13px 16px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        .hover-row:hover { background: #fbfbfa; }

        .lab-cell { display: flex; align-items: center; gap: 11px; }
        .lab-avatar-square { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .lab-name-text { font-weight: 700; color: #0f172a; font-size: 13.5px; line-height: 1.3; word-break: break-word; }
        .lab-contact-name { font-size: 12px; color: #64748b; margin-top: 2px; }
        .parent-lab-pill { margin-top: 4px; display: inline-flex; align-items: center; gap: 5px; background: #f1f5f9; color: #475569; padding: 2px 8px; border-radius: 6px; font-size: 11.5px; border: 1px solid #e2e8f0; }

        .meta-badges-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
        .mini-tag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 6px; font-size: 10.5px; font-weight: 700; }
        .mini-tag.green { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
        .mini-tag.indigo { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; }

        .info-stack { display: flex; flex-direction: column; gap: 4px; }
        .info-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #334155; }
        .ellipsis-email { max-width: 195px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        .plan-stack { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
        .plan-subtext { font-size: 11px; color: #64748b; }
        .plan-subtext.danger { color: #ef4444; font-weight: 600; }

        .badge { padding: 3px 9px; border-radius: 20px; font-size: 11px; font-weight: 700; display: inline-block; white-space: nowrap; }
        .badge-active { background: #ecfdf5; color: #059669; }
        .badge-suspended { background: #fef2f2; color: #dc2626; }
        .badge-expired { background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; }

        .date-cell { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #64748b; white-space: nowrap; }

        .btn-view-setting {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 6px;
          background: #ecfdf5;
          color: #185e48;
          border: 1px solid #a7f3d0;
          font-size: 12.5px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .btn-view-setting:hover {
          background: #185e48;
          color: #ffffff;
          border-color: #185e48;
        }

        .mobile-cards-wrap { display: none; padding: 12px; flex-direction: column; gap: 12px; }
        .mobile-lab-card { border: 1px solid #e5e8e6; border-radius: 8px; padding: 14px; background: #fff; display: flex; flex-direction: column; gap: 12px; }
        .mobile-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
        .mobile-card-details { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 6px; background: #fbfbfa; border: 1px solid #e5e8e6; }
        .mobile-card-footer { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding-top: 2px; }

        .skeleton-shimmer { background: #eef1ef; }

        .pagination-container { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-top: 1px solid #e5e8e6; background: #fbfbfa; flex-wrap: wrap; gap: 12px; font-size: 13px; color: #52635d; }
        .pagination-info strong { color: #101f1a; }
        .pagination-controls { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .pagination-size { display: flex; align-items: center; gap: 8px; }
        .pagination-select { padding: 4px 8px; border-radius: 6px; border: 1px solid #dce2df; background: #fff; color: #101f1a; font-size: 13px; font-weight: 600; outline: none; cursor: pointer; }
        .pagination-buttons { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
        .btn-page { padding: 6px 12px; border-radius: 6px; border: 1px solid #e5e8e6; background: #fff; color: #101f1a; font-size: 12.5px; font-weight: 600; cursor: pointer; }
        .btn-page:disabled { opacity: 0.45; cursor: not-allowed; }
        .btn-page-number { min-width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 6px; border: 1px solid transparent; background: transparent; color: #52635d; font-size: 13px; font-weight: 600; cursor: pointer; }
        .btn-page-number.active { background: #185e48; color: #ffffff; font-weight: 700; }
        .pagination-ellipsis { padding: 0 4px; color: #94a3b8; }

        @media (max-width: 960px) {
          .desktop-table-wrap { display: none; }
          .mobile-cards-wrap { display: flex; }
          .header-actions { max-width: 100%; flex: 1 1 100%; }
          .portal-tabs-bar { width: 100%; }
        }
      `
      }} />
    </div>
  )
}
