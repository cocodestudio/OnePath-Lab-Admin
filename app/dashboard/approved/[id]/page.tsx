'use client'
import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import ArrowLeft from '@icons-d2/react/icons/arrow-left-linear'
import Building from '@icons-d2/react/icons/buildings-linear'
import Building2 from '@icons-d2/react/icons/buildings-2-linear'
import Users from '@icons-d2/react/icons/users-group-rounded-linear'
import Mail from '@icons-d2/react/icons/letter-linear'
import Phone from '@icons-d2/react/icons/phone-linear'
import Calendar from '@icons-d2/react/icons/calendar-linear'
import Crown from '@icons-d2/react/icons/crown-linear'
import Clock from '@icons-d2/react/icons/clock-circle-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import SlidersHorizontal from '@icons-d2/react/icons/tuning-2-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import Upload from '@icons-d2/react/icons/upload-linear'
import KeyRound from '@icons-d2/react/icons/key-minimalistic-linear'
import Ban from '@icons-d2/react/icons/forbidden-circle-linear'
import PlayCircle from '@icons-d2/react/icons/play-circle-linear'
import Trash2 from '@icons-d2/react/icons/trash-bin-trash-linear'
import CalendarDays from '@icons-d2/react/icons/calendar-date-linear'
import Search from '@icons-d2/react/icons/magnifier-linear'
import Shield from '@icons-d2/react/icons/shield-check-linear'
import { getAdminApiBaseUrl } from '@/app/lib/api'
import { ConfirmDialog } from '@/app/components/confirm-dialog'
import {
  formatLabDate,
  getLabPlanSummary,
  getApprovedLabsMemoryCache,
  setApprovedLabsMemoryCache,
  getSelectedLabFromStorage,
  saveSelectedLabInStorage,
  normalizeApprovedLabRow,
} from '@/app/lib/approved-labs-utils'

interface CategoryInfo {
  name: string
  count: number
  group: string
}

interface PresetInfo {
  key: string
  label: string
  description: string
  categories: string[] | null
}

export default function ApprovedLabSettingsPage() {
  const params = useParams()
  const router = useRouter()
  const userIdParam = String(params?.id || '')

  const [lab, setLab] = useState<any | null>(() => getSelectedLabFromStorage(userIdParam))
  const [loadingLab, setLoadingLab] = useState<boolean>(() => !getSelectedLabFromStorage(userIdParam))
  const [notFound, setNotFound] = useState(false)

  // Subscription section state
  const [subTab, setSubTab] = useState<'presets' | 'exact_date' | 'quick_adjust'>('presets')
  const [planType, setPlanType] = useState<'6month' | '1year' | 'trial_7' | 'custom'>('1year')
  const [customDays, setCustomDays] = useState<number>(30)
  const [customPrice, setCustomPrice] = useState<number>(29000)
  const [exactExpiryDate, setExactExpiryDate] = useState<string>('')
  const [deltaDays, setDeltaDays] = useState<number>(7)
  const [paymentRef, setPaymentRef] = useState<string>('')
  const [isSavingSub, setIsSavingSub] = useState(false)

  // Catalog Scope section state
  const [presets, setPresets] = useState<Record<string, PresetInfo>>({})
  const [categories, setCategories] = useState<CategoryInfo[]>([])
  const [totalTests, setTotalTests] = useState<number>(2603)
  const [selectedProfile, setSelectedProfile] = useState<string>('FULL_CATALOG')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [catSearch, setCatSearch] = useState('')
  const [loadingCatalogMeta, setLoadingCatalogMeta] = useState(false)
  const [savingCatalog, setSavingCatalog] = useState(false)

  // White Labelling section state
  const [wlEnabled, setWlEnabled] = useState(false)
  const [brandName, setBrandName] = useState('')
  const [brandLogoUrl, setBrandLogoUrl] = useState('')
  const [wlExpiresAt, setWlExpiresAt] = useState('')
  const [wlPrice, setWlPrice] = useState('0')
  const [wlError, setWlError] = useState<string | null>(null)
  const [savingWl, setSavingWl] = useState(false)

  // Security actions state
  const [isResettingPw, setIsResettingPw] = useState(false)
  const [isTogglingSuspend, setIsTogglingSuspend] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [confirmSecurityAction, setConfirmSecurityAction] = useState<'reset_password' | 'toggle_suspend' | 'delete' | null>(null)

  const syncFormStateFromLab = (targetLab: any) => {
    if (!targetLab) return
    const inner = targetLab.lab || {}
    const currentExp =
      targetLab.plan_expires_at ||
      targetLab.planExpiresAt ||
      inner.plan_expires_at ||
      inner.planExpiresAt ||
      targetLab.trial_ends_at ||
      targetLab.trialEndsAt
    if (currentExp) {
      const d = new Date(currentExp)
      if (!isNaN(d.getTime())) {
        setExactExpiryDate(d.toISOString().split('T')[0])
      }
    }

    const prof = String(targetLab.catalog_profile || inner.catalog_profile || 'FULL_CATALOG').toUpperCase()
    const cats = targetLab.allowed_test_categories || inner.allowed_test_categories || []
    setSelectedProfile(prof)
    setSelectedCategories(Array.isArray(cats) ? cats : [])

    setWlEnabled(Boolean(targetLab.white_label_enabled ?? inner.white_label_enabled))
    setBrandName(targetLab.brand_name || inner.brand_name || targetLab.lab_name || inner.name || '')
    setBrandLogoUrl(targetLab.brand_logo_url || inner.brand_logo_url || '')
    setWlExpiresAt(targetLab.white_label_expires_at || inner.white_label_expires_at || '')
    setWlPrice(String(targetLab.white_label_price ?? inner.white_label_price ?? 0))
  }

  useEffect(() => {
    if (lab) {
      syncFormStateFromLab(lab)
    }
  }, [lab?.id])

  useEffect(() => {
    if (!userIdParam) return
    const loadData = async () => {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()

      try {
        const res = await fetch(`${baseUrl}/api/admin/approved-users`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        })
        if (res.status === 401) {
          localStorage.removeItem('admin_token')
          router.push('/')
          return
        }
        if (res.ok) {
          const data = await res.json()
          const rawList = Array.isArray(data) ? data : data?.data || data?.users || []
          const formatted = rawList.map(normalizeApprovedLabRow)
          setApprovedLabsMemoryCache(formatted)
          const found = formatted.find((item: any) => String(item.id) === userIdParam)
          if (found) {
            setLab(found)
            saveSelectedLabInStorage(found)
            syncFormStateFromLab(found)
            setNotFound(false)
          } else if (!lab) {
            setNotFound(true)
          }
        }
      } catch (err) {
        console.error('Error loading lab settings:', err)
      } finally {
        setLoadingLab(false)
      }

      setLoadingCatalogMeta(true)
      try {
        const presetRes = await fetch(`${baseUrl}/api/admin/catalog-presets`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        })
        if (presetRes.ok) {
          const pData = await presetRes.json()
          if (pData?.presets) setPresets(pData.presets)
          if (pData?.summary?.categories) setCategories(pData.summary.categories)
          if (pData?.summary?.total_tests) setTotalTests(pData.summary.total_tests)
        }
      } catch (err) {
        console.error('Error loading catalog presets:', err)
      } finally {
        setLoadingCatalogMeta(false)
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userIdParam])

  const patchCachedLab = (patchFn: (prev: any) => any) => {
    setLab((prev: any) => {
      if (!prev) return prev
      const updated = patchFn(prev)
      saveSelectedLabInStorage(updated)
      const cache = getApprovedLabsMemoryCache()
      if (cache) {
        setApprovedLabsMemoryCache(
          cache.map((item) => {
            if (String(item.id) === String(updated.id)) return updated
            const sameParentLab =
              updated.lab_id &&
              String(item.lab_id || item.lab?.id || '') === String(updated.lab_id)
            if (sameParentLab) {
              return {
                ...item,
                catalog_profile: updated.catalog_profile,
                allowed_test_categories: updated.allowed_test_categories,
                white_label_enabled: updated.white_label_enabled,
                white_label_active: updated.white_label_active,
                brand_name: updated.brand_name,
                brand_logo_url: updated.brand_logo_url,
                white_label_expires_at: updated.white_label_expires_at,
                white_label_price: updated.white_label_price,
              }
            }
            return item
          })
        )
      }
      return updated
    })
  }

  const getPreviewNewExpiry = () => {
    if (!lab) return 'N/A'
    const currentExpStr =
      lab.plan_expires_at ||
      lab.planExpiresAt ||
      lab.lab?.plan_expires_at ||
      lab.lab?.planExpiresAt ||
      lab.trial_ends_at ||
      lab.trialEndsAt
    let baseDate = currentExpStr ? new Date(currentExpStr) : new Date()
    if (isNaN(baseDate.getTime()) || baseDate.getTime() < Date.now()) {
      baseDate = new Date()
    }
    if (subTab === 'exact_date') {
      return exactExpiryDate ? formatLabDate(exactExpiryDate) : 'Select date'
    }
    if (subTab === 'quick_adjust') {
      return formatLabDate(new Date(baseDate.getTime() + deltaDays * 86400000).toISOString())
    }
    let daysToAdd = 365
    if (planType === '6month') daysToAdd = 180
    else if (planType === 'trial_7') daysToAdd = 7
    else if (planType === 'custom') daysToAdd = customDays || 30
    return formatLabDate(new Date(baseDate.getTime() + daysToAdd * 86400000).toISOString())
  }

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lab) return
    setIsSavingSub(true)
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()
      const payload: any = { user_id: lab.id, payment_ref: paymentRef }

      if (subTab === 'exact_date') {
        if (!exactExpiryDate) {
          alert('Please select an expiry date.')
          return
        }
        payload.exact_expiry_date = exactExpiryDate
        payload.price = customPrice || 0
      } else if (subTab === 'quick_adjust') {
        if (!deltaDays || deltaDays === 0) {
          alert('Please specify days to adjust.')
          return
        }
        payload.delta_days = deltaDays
        payload.price = customPrice || 0
      } else {
        let price = 29000
        let durationDays = 365
        if (planType === '6month') {
          price = 17099
          durationDays = 180
        } else if (planType === 'trial_7') {
          price = 0
          durationDays = 7
        } else if (planType === 'custom') {
          price = customPrice
          durationDays = customDays
        }
        payload.plan_type = planType
        payload.duration_days = durationDays
        payload.price = price
      }

      const res = await fetch(`${baseUrl}/api/admin/update-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        alert('Failed to update subscription: ' + (data.message || res.status))
        return
      }
      const newPlanExpiresAt =
        data.user?.lab?.plan_expires_at || data.user?.plan_expires_at || data.user?.trial_ends_at
      patchCachedLab((prev) => ({
        ...prev,
        trial_ends_at: data.user?.trial_ends_at || prev.trial_ends_at,
        trialEndsAt: data.user?.trial_ends_at || prev.trialEndsAt,
        lab: data.user?.lab || prev.lab,
        plan_expires_at: newPlanExpiresAt || prev.plan_expires_at,
        planExpiresAt: newPlanExpiresAt || prev.planExpiresAt,
        status: data.user?.status || (data.user?.lab?.plan_status === 'Expired' ? 'expired' : 'active'),
      }))
      alert(data.message || 'Subscription updated successfully!')
    } catch {
      alert('Error updating subscription.')
    } finally {
      setIsSavingSub(false)
    }
  }

  const handleSelectProfile = (profileKey: string) => {
    setSelectedProfile(profileKey)
    if (profileKey === 'FULL_CATALOG') {
      setSelectedCategories([])
    } else if (presets[profileKey]?.categories) {
      setSelectedCategories(presets[profileKey].categories || [])
    }
  }

  const toggleCategory = (catName: string) => {
    setSelectedProfile('CUSTOM')
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    )
  }

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase()
    if (!q) return categories
    return categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    )
  }, [categories, catSearch])

  const selectedTestsCount = useMemo(() => {
    if (selectedProfile === 'FULL_CATALOG') return totalTests
    const set = new Set(selectedCategories)
    return categories.reduce((sum, c) => (set.has(c.name) ? sum + c.count : sum), 0)
  }, [selectedProfile, selectedCategories, categories, totalTests])

  const handleSaveCatalog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lab) return
    if (selectedProfile === 'CUSTOM' && selectedCategories.length === 0) {
      alert('Please select at least one test department for Custom Catalog scope.')
      return
    }
    setSavingCatalog(true)
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()
      const res = await fetch(`${baseUrl}/api/admin/update-lab-catalog`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lab_id: lab.lab_id || lab.lab?.id || undefined,
          user_id: lab.id,
          catalog_profile: selectedProfile,
          allowed_test_categories: selectedProfile === 'FULL_CATALOG' ? null : selectedCategories,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(data.message || 'Failed to update catalog configuration.')
        return
      }
      patchCachedLab((prev) => ({
        ...prev,
        catalog_profile: data.catalog_profile,
        allowed_test_categories: data.allowed_test_categories,
        lab: prev.lab
          ? {
              ...prev.lab,
              catalog_profile: data.catalog_profile,
              allowed_test_categories: data.allowed_test_categories,
            }
          : prev.lab,
      }))
      const syncedInfo = Number(data.synced_count || 0) > 0
        ? ` (${data.synced_count} missing tests auto-synced to lab catalog)`
        : ' (Catalog auto-synced)'
      alert(`Visible test departments updated successfully!${syncedInfo}`)
    } catch {
      alert('Network error updating catalog scope.')
    } finally {
      setSavingCatalog(false)
    }
  }

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1500 * 1024) {
      setWlError('Logo file must be under 1.5 MB.')
      return
    }
    setWlError(null)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBrandLogoUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveWhiteLabel = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lab) return
    setWlError(null)
    if (wlEnabled && !brandName.trim()) {
      setWlError('Brand Name (e.g., Oxford Hospital) is required when White Labelling is active.')
      return
    }
    setSavingWl(true)
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()
      const res = await fetch(`${baseUrl}/api/admin/update-lab-white-label`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lab_id: lab.lab_id || lab.lab?.id || undefined,
          user_id: lab.id,
          white_label_enabled: wlEnabled,
          brand_name: brandName.trim() || null,
          brand_logo_url: brandLogoUrl.trim() || null,
          white_label_expires_at: wlExpiresAt.trim() || null,
          white_label_price: Number(wlPrice) || 0,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setWlError(data.message || 'Failed to save White Label configuration.')
        return
      }
      patchCachedLab((prev) => ({
        ...prev,
        white_label_enabled: Boolean(data.white_label_enabled),
        white_label_active: Boolean(data.white_label_active),
        brand_name: data.brand_name || null,
        brand_logo_url: data.brand_logo_url || null,
        white_label_expires_at: data.white_label_expires_at || null,
        white_label_price: Number(data.white_label_price || 0),
        lab: prev.lab
          ? {
              ...prev.lab,
              white_label_enabled: Boolean(data.white_label_enabled),
              white_label_active: Boolean(data.white_label_active),
              brand_name: data.brand_name || null,
              brand_logo_url: data.brand_logo_url || null,
              white_label_expires_at: data.white_label_expires_at || null,
              white_label_price: Number(data.white_label_price || 0),
            }
          : prev.lab,
      }))
      alert(data.message || 'White Label settings saved!')
    } catch (err: any) {
      setWlError(err?.message || 'Network error saving white label settings.')
    } finally {
      setSavingWl(false)
    }
  }

  const handleResetPassword = () => {
    if (!lab) return
    setConfirmSecurityAction('reset_password')
  }

  const handleToggleSuspend = () => {
    if (!lab) return
    setConfirmSecurityAction('toggle_suspend')
  }

  const handleDelete = () => {
    if (!lab) return
    setConfirmSecurityAction('delete')
  }

  const executeSecurityAction = async () => {
    if (!lab || !confirmSecurityAction) return

    if (confirmSecurityAction === 'reset_password') {
      setIsResettingPw(true)
      try {
        const token = localStorage.getItem('admin_token')
        const baseUrl = getAdminApiBaseUrl()
        const res = await fetch(`${baseUrl}/api/admin/reset-user-password`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ user_id: lab.id }),
        })
        const data = await res.json()
        if (res.ok && data.status === 'success') {
          alert(`Password reset to 'onepathlab' for ${lab.email}.`)
        } else {
          alert(data.message || 'Failed to reset password.')
        }
      } catch {
        alert('Network error resetting password.')
      } finally {
        setIsResettingPw(false)
        setConfirmSecurityAction(null)
      }
      return
    }

    if (confirmSecurityAction === 'toggle_suspend') {
      const isSuspending = lab.status !== 'suspended'
      setIsTogglingSuspend(true)
      try {
        const token = localStorage.getItem('admin_token')
        const baseUrl = getAdminApiBaseUrl()
        const res = await fetch(`${baseUrl}/api/admin/suspend-user`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: lab.id }),
        })
        if (res.ok) {
          patchCachedLab((prev) => ({
            ...prev,
            status: isSuspending ? 'suspended' : 'active',
            lab: prev.lab ? { ...prev.lab, plan_status: isSuspending ? 'Suspended' : 'Active' } : prev.lab,
          }))
          alert(`${lab.lab_name} status updated.`)
        } else {
          alert('Action failed: ' + res.status)
        }
      } catch {
        alert('Network error updating account status.')
      } finally {
        setIsTogglingSuspend(false)
        setConfirmSecurityAction(null)
      }
      return
    }

    setIsDeleting(true)
    try {
      const token = localStorage.getItem('admin_token')
      const baseUrl = getAdminApiBaseUrl()
      const res = await fetch(`${baseUrl}/api/admin/reject-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: lab.id }),
      })
      if (res.ok) {
        const cache = getApprovedLabsMemoryCache()
        if (cache) {
          setApprovedLabsMemoryCache(cache.filter((item) => String(item.id) !== String(lab.id)))
        }
        alert(`${lab.lab_name} deleted successfully.`)
        router.push('/dashboard/approved')
      } else {
        alert('Delete failed: ' + res.status)
      }
    } catch {
      alert('Network error deleting account.')
    } finally {
      setIsDeleting(false)
      setConfirmSecurityAction(null)
    }
  }

  if (loadingLab && !lab) {
    return (
      <div className="lab-settings-shell">
        <Link href="/dashboard/approved" className="back-pill">
          <ArrowLeft size={16} />
          <span>Back to Approved Labs</span>
        </Link>
        <div className="settings-card" style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
          Loading laboratory configuration...
        </div>
      </div>
    )
  }

  if (notFound || !lab) {
    return (
      <div className="lab-settings-shell">
        <Link href="/dashboard/approved" className="back-pill">
          <ArrowLeft size={16} />
          <span>Back to Approved Labs</span>
        </Link>
        <div className="settings-card" style={{ padding: '48px', textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', color: '#0f172a' }}>Account Not Found</h2>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            This laboratory record could not be loaded or has been removed.
          </p>
        </div>
      </div>
    )
  }

  const planSummary = getLabPlanSummary(lab)
  const roleUpper = String(lab.role || 'ADMIN').toUpperCase()
  const roleLabel =
    roleUpper === 'B2B' ? 'B2B Partner' : roleUpper.includes('COLLECTION') ? 'Collection Center' : 'Lab Admin'

  return (
    <div className="lab-settings-shell animate-fade-in">
      {/* Top Breadcrumb + Back Button */}
      <div className="top-bar">
        <Link href="/dashboard/approved" className="back-pill">
          <ArrowLeft size={16} />
          <span>Back to Approved Labs</span>
        </Link>

        <div className="hero-badges">
          <span className="pill-badge role">{roleLabel}</span>
          <span className={`pill-badge ${planSummary.isSuspended ? 'danger' : planSummary.isExpired ? 'warn' : 'ok'}`}>
            {planSummary.isSuspended ? 'SUSPENDED' : planSummary.isExpired ? 'EXPIRED' : 'ACTIVE'}
          </span>
          {(lab.white_label_active || lab.white_label_enabled || lab.lab?.white_label_enabled) && (
            <span className="pill-badge wl">
              <Sparkles size={12} />
              <span>WL: {lab.brand_name || lab.lab?.brand_name || 'Active'}</span>
            </span>
          )}
        </div>
      </div>

      {/* Hero Summary Card */}
      <div className="hero-card">
        <div className="hero-left">
          <div className="hero-avatar">
            {roleUpper === 'B2B' ? (
              <Building2 size={24} color="#7c3aed" />
            ) : roleUpper.includes('COLLECTION') ? (
              <Users size={24} color="#059669" />
            ) : (
              <Building size={24} color="#185e48" />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 className="hero-title">{lab.lab_name}</h1>
            <div className="hero-meta">
              <span>Contact: <strong>{lab.name || 'N/A'}</strong></span>
              <span>•</span>
              <span><Mail size={13} style={{ verticalAlign: 'text-bottom' }} /> {lab.email}</span>
              <span>•</span>
              <span><Phone size={13} style={{ verticalAlign: 'text-bottom' }} /> {lab.phone || 'N/A'}</span>
              <span>•</span>
              <span><Calendar size={13} style={{ verticalAlign: 'text-bottom' }} /> Joined {formatLabDate(lab.created_at)}</span>
            </div>
            {lab.parent_lab_name && (
              <div style={{ marginTop: 8, fontSize: 12.5, color: '#1e40af', fontWeight: 600 }}>
                Central Lab: <strong>{lab.parent_lab_name}</strong>
                {lab.parent_admin_name ? ` (${lab.parent_admin_name}${lab.parent_admin_phone ? ` · ${lab.parent_admin_phone}` : ''})` : ''}
              </div>
            )}
          </div>
        </div>

        <div className="hero-plan-box">
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Current Subscription</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: planSummary.badgeColor, marginTop: 2 }}>{planSummary.planName}</div>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
            {planSummary.isExpired
              ? `Expired (${formatLabDate(planSummary.expiresAt)})`
              : `Expires ${formatLabDate(planSummary.expiresAt)} (${planSummary.daysLeft}d left)`}
          </div>
        </div>
      </div>

      {/* Main Responsive Settings Grid */}
      <div className="settings-grid">
        {/* 1. Subscription & Expiry Management */}
        <section className="settings-card">
          <div className="card-head">
            <div className="card-head-title">
              <Crown size={18} color="#d97706" />
              <div>
                <h2>Subscription Plan & Expiry</h2>
                <p>Assign preset plans, set an exact expiry date, or adjust +/- days</p>
              </div>
            </div>
            <div className="preview-chip">
              <Clock size={13} />
              <span>Preview: {getPreviewNewExpiry()}</span>
            </div>
          </div>

          <div className="seg-tabs">
            <button type="button" className={`seg-btn ${subTab === 'presets' ? 'active' : ''}`} onClick={() => setSubTab('presets')}>
              Preset Plans
            </button>
            <button type="button" className={`seg-btn ${subTab === 'exact_date' ? 'active' : ''}`} onClick={() => setSubTab('exact_date')}>
              Exact Expiry
            </button>
            <button type="button" className={`seg-btn ${subTab === 'quick_adjust' ? 'active' : ''}`} onClick={() => setSubTab('quick_adjust')}>
              +/- Days
            </button>
          </div>

          <form onSubmit={handleSaveSubscription} className="card-body">
            {subTab === 'presets' && (
              <>
                <div className="plans-grid">
                  <div onClick={() => { setPlanType('1year'); setCustomPrice(29000) }} className={`plan-tile ${planType === '1year' ? 'active' : ''}`}>
                    <div className="tile-top">1 Year Pro</div>
                    <div className="tile-price">₹29,000</div>
                    <div className="tile-sub">+365 Days</div>
                  </div>
                  <div onClick={() => { setPlanType('6month'); setCustomPrice(17099) }} className={`plan-tile ${planType === '6month' ? 'active' : ''}`}>
                    <div className="tile-top">6 Months Growth</div>
                    <div className="tile-price">₹17,099</div>
                    <div className="tile-sub">+180 Days</div>
                  </div>
                  <div onClick={() => { setPlanType('trial_7'); setCustomPrice(0) }} className={`plan-tile ${planType === 'trial_7' ? 'active green' : ''}`}>
                    <div className="tile-top">Extend Trial</div>
                    <div className="tile-price" style={{ color: '#059669' }}>Free (₹0)</div>
                    <div className="tile-sub">+7 Days</div>
                  </div>
                  <div onClick={() => setPlanType('custom')} className={`plan-tile ${planType === 'custom' ? 'active purple' : ''}`}>
                    <div className="tile-top">Custom Days</div>
                    <div className="tile-price" style={{ color: '#7c3aed' }}>Manual</div>
                    <div className="tile-sub">Custom days & fee</div>
                  </div>
                </div>
                {planType === 'custom' && (
                  <div className="two-col">
                    <div className="field-group">
                      <label>Duration (Days)</label>
                      <input type="number" min="1" value={customDays} onChange={(e) => setCustomDays(parseInt(e.target.value) || 1)} />
                    </div>
                    <div className="field-group">
                      <label>Custom Fee (₹)</label>
                      <input type="number" min="0" value={customPrice} onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)} />
                    </div>
                  </div>
                )}
              </>
            )}

            {subTab === 'exact_date' && (
              <div className="stack-gap">
                <div className="field-group">
                  <label>Choose Exact Expiry Date</label>
                  <input type="date" value={exactExpiryDate} onChange={(e) => setExactExpiryDate(e.target.value)} />
                </div>
                <div className="shortcut-row">
                  {[
                    { label: '+1 Month', days: 30 },
                    { label: '+3 Months', days: 90 },
                    { label: '+6 Months', days: 180 },
                    { label: '+1 Year', days: 365 },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className="chip-btn"
                      onClick={() => {
                        const d = new Date()
                        d.setDate(d.getDate() + s.days)
                        setExactExpiryDate(d.toISOString().split('T')[0])
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="field-group">
                  <label>Fee Recorded (₹)</label>
                  <input type="number" min="0" value={customPrice} onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)} />
                </div>
              </div>
            )}

            {subTab === 'quick_adjust' && (
              <div className="stack-gap">
                <div className="shortcut-row">
                  {[7, 15, 30, 90, 365, -7, -15, -30].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`chip-btn ${deltaDays === v ? 'active' : ''}`}
                      onClick={() => setDeltaDays(v)}
                    >
                      {v > 0 ? `+${v}d` : `${v}d`}
                    </button>
                  ))}
                </div>
                <div className="two-col">
                  <div className="field-group">
                    <label>Custom Delta (+/- Days)</label>
                    <input type="number" value={deltaDays} onChange={(e) => setDeltaDays(parseInt(e.target.value) || 0)} />
                  </div>
                  <div className="field-group">
                    <label>Fee (₹)</label>
                    <input type="number" min="0" value={customPrice} onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)} />
                  </div>
                </div>
              </div>
            )}

            <div className="field-group">
              <label>Payment Reference / UTR (Optional)</label>
              <input
                type="text"
                placeholder="e.g. UPI Ref or Cash/Cheque No."
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
              />
            </div>

            <div className="card-actions">
              <button type="submit" disabled={isSavingSub} className="btn-primary blue">
                <CheckCircle2 size={15} />
                <span>{isSavingSub ? 'Updating...' : 'Save & Update Plan'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* 2. Paid White Labelling (Name & Logo Only) */}
        <section className="settings-card">
          <div className="card-head">
            <div className="card-head-title">
              <Sparkles size={18} color="#4f46e5" />
              <div>
                <h2>Paid White Labelling</h2>
                <p>Replace software Name & Logo cleanly across LIS, Doctor Portal, Bills & Reports</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveWhiteLabel} className="card-body">
            {wlError && <div className="error-banner">{wlError}</div>}

            <label className={`toggle-box ${wlEnabled ? 'on' : ''}`}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>Enable Paid White Labelling</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Replaces OnePath branding with client brand name & logo</div>
              </div>
              <input type="checkbox" checked={wlEnabled} onChange={(e) => setWlEnabled(e.target.checked)} style={{ width: 18, height: 18, accentColor: '#4f46e5' }} />
            </label>

            <div className="field-group">
              <label>Client Brand Name {wlEnabled && <span style={{ color: '#e11d48' }}>*</span>}</label>
              <input type="text" placeholder="e.g. Oxford Hospital" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
            </div>

            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Brand Logo (Image URL or Upload)</label>
                <label className="upload-link">
                  <Upload size={13} />
                  <span>Upload Logo</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogoFileChange} style={{ display: 'none' }} />
                </label>
              </div>
              <input type="text" placeholder="https://... or upload PNG/SVG logo" value={brandLogoUrl} onChange={(e) => setBrandLogoUrl(e.target.value)} />
            </div>

            <div className="two-col">
              <div className="field-group">
                <label>Add-On Charge (₹)</label>
                <input type="number" min="0" value={wlPrice} onChange={(e) => setWlPrice(e.target.value)} />
              </div>
              <div className="field-group">
                <label>Valid Until (Optional)</label>
                <input type="date" value={wlExpiresAt} onChange={(e) => setWlExpiresAt(e.target.value)} />
              </div>
            </div>

            <div className="wl-preview">
              {brandLogoUrl ? (
                <img src={brandLogoUrl} alt="Logo" style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 8, background: '#fff', border: '1px solid #e2e8f0', padding: 2 }} />
              ) : (
                <div style={{ width: 38, height: 38, borderRadius: 8, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  <Building2 size={18} />
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Live Portal Brand Preview</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {wlEnabled ? (brandName.trim() || 'Client Brand Name') : 'OnePath Lab (Default)'}
                </div>
              </div>
            </div>

            <div className="card-actions">
              <button type="submit" disabled={savingWl} className="btn-primary indigo">
                <CheckCircle2 size={15} />
                <span>{savingWl ? 'Saving...' : 'Save White Label'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* 3. Test Departments / Catalog Scope */}
        <section className="settings-card">
          <div className="card-head">
            <div className="card-head-title">
              <SlidersHorizontal size={18} color="#059669" />
              <div>
                <h2>Visible Test Departments</h2>
                <p>Restrict catalog to Pathology Only or specific departments ({selectedTestsCount} tests active)</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveCatalog} className="card-body">
            <div className="plans-grid">
              {[
                { key: 'FULL_CATALOG', title: 'Full Catalog', desc: `All ${totalTests} tests` },
                { key: 'PATHOLOGY_ONLY', title: 'Pathology Only', desc: 'Lab blood/urine tests' },
                { key: 'PATHOLOGY_RADIOLOGY', title: 'Pathology + Radiology', desc: 'Lab + Imaging' },
                { key: 'CUSTOM', title: 'Custom Departments', desc: `${selectedCategories.length} selected` },
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => handleSelectProfile(p.key)}
                  className={`plan-tile ${selectedProfile === p.key ? 'active green' : ''}`}
                  style={{ textAlign: 'left' }}
                >
                  <div className="tile-top">{p.title}</div>
                  <div className="tile-sub">{p.desc}</div>
                </button>
              ))}
            </div>

            <div className="cat-picker">
              <div className="cat-search-bar">
                <Search size={14} color="#64748b" />
                <input
                  type="text"
                  placeholder="Filter test categories..."
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                />
              </div>

              {loadingCatalogMeta ? (
                <div style={{ padding: 18, textAlign: 'center', fontSize: 12.5, color: '#64748b' }}>Loading departments...</div>
              ) : (
                <div className="cat-list">
                  {filteredCategories.map((cat) => {
                    const checked = selectedProfile === 'FULL_CATALOG' || selectedCategories.includes(cat.name)
                    return (
                      <label key={cat.name} className={`cat-item ${checked ? 'checked' : ''}`}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              if (selectedProfile === 'FULL_CATALOG') {
                                const allExcept = categories.filter((c) => c.name !== cat.name).map((c) => c.name)
                                setSelectedProfile('CUSTOM')
                                setSelectedCategories(allExcept)
                              } else {
                                toggleCategory(cat.name)
                              }
                            }}
                            style={{ accentColor: '#059669' }}
                          />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.name}</span>
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>{cat.count}</span>
                      </label>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="card-actions">
              <button type="submit" disabled={savingCatalog} className="btn-primary green">
                <CheckCircle2 size={15} />
                <span>{savingCatalog ? 'Saving...' : 'Save Catalog Scope'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* 4. Security & Account Controls */}
        <section className="settings-card">
          <div className="card-head">
            <div className="card-head-title">
              <Shield size={18} color="#185e48" />
              <div>
                <h2>Account Access & Security Controls</h2>
                <p>Reset password, suspend/reactivate access, or remove account</p>
              </div>
            </div>
          </div>

          <div className="card-body">
            <div className="control-row">
              <div>
                <div className="control-title">Reset Password to Default</div>
                <div className="control-sub">Sets login password to <strong>onepathlab</strong> and clears login attempt lockouts.</div>
              </div>
              <button type="button" disabled={isResettingPw} onClick={handleResetPassword} className="btn-ctrl blue">
                <KeyRound size={14} />
                <span>{isResettingPw ? 'Resetting...' : 'Reset Password'}</span>
              </button>
            </div>

            <div className="control-row">
              <div>
                <div className="control-title">{planSummary.isSuspended ? 'Reactivate Laboratory Access' : 'Suspend Laboratory Access'}</div>
                <div className="control-sub">
                  {planSummary.isSuspended
                    ? 'Account is currently suspended and cannot log into LIS.'
                    : 'Temporarily blocks login access without deleting historical bills or reports.'}
                </div>
              </div>
              <button
                type="button"
                disabled={isTogglingSuspend}
                onClick={handleToggleSuspend}
                className={`btn-ctrl ${planSummary.isSuspended ? 'green' : 'amber'}`}
              >
                {planSummary.isSuspended ? <PlayCircle size={14} /> : <Ban size={14} />}
                <span>{isTogglingSuspend ? 'Updating...' : (planSummary.isSuspended ? 'Reactivate' : 'Suspend')}</span>
              </button>
            </div>

            <div className="control-row danger-row">
              <div>
                <div className="control-title" style={{ color: '#b91c1c' }}>Delete Account Permanently</div>
                <div className="control-sub">Removes this laboratory user from Approved Labs permanently.</div>
              </div>
              <button type="button" disabled={isDeleting} onClick={handleDelete} className="btn-ctrl red">
                <Trash2 size={14} />
                <span>{isDeleting ? 'Deleting...' : 'Delete Lab'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(confirmSecurityAction)}
        title={
          confirmSecurityAction === 'reset_password'
            ? 'Reset Laboratory Password'
            : confirmSecurityAction === 'toggle_suspend'
              ? lab?.status !== 'suspended'
                ? 'Suspend Laboratory Account'
                : 'Reactivate Laboratory Account'
              : 'Permanently Delete Laboratory'
        }
        message={
          confirmSecurityAction === 'reset_password'
            ? `Reset password for "${lab?.lab_name}" (${lab?.email}) to default 'onepathlab' and clear login lockouts?`
            : confirmSecurityAction === 'toggle_suspend'
              ? `Are you sure you want to ${lab?.status !== 'suspended' ? 'SUSPEND' : 'REACTIVATE'} ${lab?.lab_name}?`
              : `WARNING: Permanently DELETE ${lab?.lab_name}? This action cannot be undone.`
        }
        confirmLabel={
          confirmSecurityAction === 'reset_password'
            ? 'Reset Password'
            : confirmSecurityAction === 'toggle_suspend'
              ? lab?.status !== 'suspended'
                ? 'Suspend Account'
                : 'Reactivate Account'
              : 'Delete Permanently'
        }
        variant={
          confirmSecurityAction === 'delete' || (confirmSecurityAction === 'toggle_suspend' && lab?.status !== 'suspended')
            ? 'danger'
            : 'primary'
        }
        isBusy={isResettingPw || isTogglingSuspend || isDeleting}
        onConfirm={executeSecurityAction}
        onCancel={() => !(isResettingPw || isTogglingSuspend || isDeleting) && setConfirmSecurityAction(null)}
      />

      <style dangerouslySetInnerHTML={{
        __html: `
        .lab-settings-shell { display: flex; flex-direction: column; gap: 20px; width: 100%; max-width: 1220px; margin: 0 auto; padding-bottom: 32px; }
        .top-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .back-pill { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border-radius: 6px; background: #fff; border: 1px solid #dce2df; color: #101f1a; font-size: 13px; font-weight: 700; text-decoration: none; }
        .back-pill:hover { background: #fbfbfa; border-color: #185e48; }
        .hero-badges { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .pill-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 4px; font-size: 11.5px; font-weight: 700; }
        .pill-badge.role { background: #f4f6f5; color: #101f1a; border: 1px solid #e5e8e6; }
        .pill-badge.ok { background: #ecfdf5; color: #185e48; border: 1px solid #a7f3d0; }
        .pill-badge.warn { background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; }
        .pill-badge.danger { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
        .pill-badge.wl { background: #ecfdf5; color: #0f766e; border: 1px solid #99f6e4; }

        .hero-card { background: #ffffff; border: 1px solid #e5e8e6; border-radius: 8px; padding: 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
        .hero-left { display: flex; align-items: flex-start; gap: 14px; min-width: 0; flex: 1; }
        .hero-avatar { width: 48px; height: 48px; border-radius: 6px; background: #ecfdf5; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .hero-title { margin: 0; font-size: 20px; font-weight: 800; color: #101f1a; line-height: 1.25; }
        .hero-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; font-size: 12.5px; color: #52635d; }
        .hero-plan-box { padding: 12px 16px; border-radius: 6px; background: #fbfbfa; border: 1px solid #e5e8e6; min-width: 210px; }

        .settings-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }
        .settings-card { background: #ffffff; border: 1px solid #e5e8e6; border-radius: 8px; overflow: hidden; }
        .card-head { padding: 16px 20px; border-bottom: 1px solid #e5e8e6; background: #fbfbfa; display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
        .card-head-title { display: flex; align-items: flex-start; gap: 10px; }
        .card-head-title h2 { margin: 0; font-size: 15px; font-weight: 800; color: #101f1a; }
        .card-head-title p { margin: 2px 0 0; font-size: 12px; color: #52635d; }
        .preview-chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 6px; background: #ecfdf5; color: #185e48; font-size: 11.5px; font-weight: 700; border: 1px solid #a7f3d0; }
        .card-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 14px; }

        .seg-tabs { display: flex; gap: 6px; padding: 8px 16px 0; border-bottom: 1px solid #e5e8e6; background: #fff; overflow-x: auto; }
        .seg-btn { padding: 8px 12px; border: none; background: transparent; font-size: 12.5px; font-weight: 700; color: #52635d; cursor: pointer; border-bottom: 2px solid transparent; white-space: nowrap; }
        .seg-btn.active { color: #185e48; border-bottom-color: #185e48; }

        .plans-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .plan-tile { border: 1.5px solid #e5e8e6; background: #fff; border-radius: 6px; padding: 12px; cursor: pointer; transition: all 0.15s; }
        .plan-tile.active { border-color: #185e48; background: #ecfdf5; }
        .plan-tile.active.green { border-color: #185e48; background: #ecfdf5; }
        .plan-tile.active.purple { border-color: #0f766e; background: #f0fdfa; }
        .tile-top { font-size: 13px; font-weight: 800; color: #101f1a; }
        .tile-price { font-size: 16px; font-weight: 900; color: #185e48; margin-top: 4px; font-variant-numeric: tabular-nums; }
        .tile-sub { font-size: 11.5px; color: #52635d; margin-top: 2px; }

        .two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .stack-gap { display: flex; flex-direction: column; gap: 12px; }
        .field-group { display: flex; flex-direction: column; gap: 5px; }
        .field-group label { font-size: 12px; font-weight: 700; color: #101f1a; }
        .field-group input { width: 100%; padding: 9px 12px; border-radius: 6px; border: 1px solid #dce2df; font-size: 13px; color: #101f1a; outline: none; box-sizing: border-box; }
        .field-group input:focus { border-color: #185e48; }

        .shortcut-row { display: flex; flex-wrap: wrap; gap: 8px; }
        .chip-btn { padding: 6px 11px; border-radius: 6px; border: 1px solid #dce2df; background: #fff; font-size: 12px; font-weight: 700; color: #101f1a; cursor: pointer; }
        .chip-btn.active { border-color: #185e48; background: #ecfdf5; color: #185e48; }

        .toggle-box { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 6px; background: #fbfbfa; border: 1px solid #e5e8e6; cursor: pointer; }
        .toggle-box.on { background: #ecfdf5; border-color: #185e48; }
        .upload-link { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; color: #185e48; cursor: pointer; }
        .wl-preview { padding: 12px; border-radius: 6px; background: #fbfbfa; border: 1px dashed #cbd5e1; display: flex; align-items: center; gap: 12px; }
        .error-banner { padding: 10px 12px; border-radius: 6px; background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; font-size: 12.5px; font-weight: 600; }

        .cat-picker { border: 1px solid #e5e8e6; border-radius: 6px; overflow: hidden; }
        .cat-search-bar { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid #e5e8e6; background: #fbfbfa; }
        .cat-search-bar input { border: none; outline: none; background: transparent; width: 100%; font-size: 12.5px; color: #101f1a; }
        .cat-list { max-height: 220px; overflow-y: auto; padding: 8px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
        .cat-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 7px 9px; border-radius: 6px; border: 1px solid #e5e8e6; font-size: 12px; cursor: pointer; background: #fbfbfa; }
        .cat-item.checked { background: #fff; font-weight: 700; border-color: #a7f3d0; }

        .control-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px; border-radius: 6px; border: 1px solid #e5e8e6; background: #fbfbfa; flex-wrap: wrap; }
        .control-row.danger-row { background: #fef2f2; border-color: #fecaca; }
        .control-title { font-size: 13.5px; font-weight: 700; color: #101f1a; }
        .control-sub { font-size: 12px; color: #52635d; margin-top: 2px; }

        .card-actions { display: flex; justify-content: flex-end; padding-top: 4px; }
        .btn-primary { display: inline-flex; align-items: center; gap: 7px; padding: 10px 18px; border-radius: 6px; border: none; color: #fff; font-size: 13px; font-weight: 700; cursor: pointer; }
        .btn-primary.blue { background: #185e48; }
        .btn-primary.blue:hover { background: #134e3b; }
        .btn-primary.indigo { background: #0f766e; }
        .btn-primary.green { background: #185e48; }
        .btn-ctrl { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 6px; font-size: 12.5px; font-weight: 700; cursor: pointer; border: 1px solid transparent; white-space: nowrap; }
        .btn-ctrl.blue { background: #ecfdf5; color: #185e48; border-color: #a7f3d0; }
        .btn-ctrl.amber { background: #fff7ed; color: #c2410c; border-color: #fed7aa; }
        .btn-ctrl.green { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
        .btn-ctrl.red { background: #dc2626; color: #fff; }

        @media (max-width: 960px) {
          .settings-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .plans-grid, .two-col, .cat-list { grid-template-columns: 1fr; }
          .hero-plan-box { width: 100%; min-width: 0; }
          .field-group input { font-size: 16px; }
        }
      `
      }} />
    </div>
  )
}
