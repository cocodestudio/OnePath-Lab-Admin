let memoryApprovedLabsCache: any[] | null = null

export function getApprovedLabsMemoryCache(): any[] | null {
  return memoryApprovedLabsCache
}

export function setApprovedLabsMemoryCache(list: any[] | null): void {
  memoryApprovedLabsCache = list
}

export function normalizeApprovedLabRow(lab: any): any {
  return {
    ...lab,
    lab_name:
      lab.lab_name ||
      lab.labName ||
      lab.lab?.name ||
      lab.lab?.centre_name ||
      lab.lab?.centreName ||
      'Diagnostic Laboratory',
    labName:
      lab.lab_name ||
      lab.labName ||
      lab.lab?.name ||
      lab.lab?.centre_name ||
      lab.lab?.centreName ||
      'Diagnostic Laboratory',
    created_at: lab.created_at || lab.createdAt || lab.lab?.created_at || lab.lab?.createdAt || '',
    createdAt: lab.created_at || lab.createdAt || lab.lab?.created_at || lab.lab?.createdAt || '',
    status: lab.status || 'active',
  }
}

export function getSelectedLabFromStorage(id: string | number): any | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(`admin_selected_lab_${id}`)
    if (raw) return JSON.parse(raw)
  } catch {}
  if (memoryApprovedLabsCache) {
    return memoryApprovedLabsCache.find((l) => String(l.id) === String(id)) || null
  }
  return null
}

export function saveSelectedLabInStorage(lab: any): void {
  if (typeof window === 'undefined' || !lab?.id) return
  try {
    sessionStorage.setItem(`admin_selected_lab_${lab.id}`, JSON.stringify(lab))
  } catch {}
}

export function formatLabDate(dateString?: any): string {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  if (isNaN(date.getTime()) || date.getFullYear() <= 1970) return 'N/A'
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export interface LabPlanSummary {
  planName: string
  expiresAt: string | null
  isExpired: boolean
  isSuspended: boolean
  daysLeft: number
  badgeBg: string
  badgeColor: string
}

export function getLabPlanSummary(lab: any): LabPlanSummary {
  const labObj = lab?.lab || {}
  const planName =
    labObj.plan_name ||
    labObj.planName ||
    (lab?.plan_type ? `${String(lab.plan_type).toUpperCase()} Plan` : '7-Day Free Trial')
  const expiresAt =
    lab?.plan_expires_at ||
    lab?.planExpiresAt ||
    labObj.plan_expires_at ||
    labObj.planExpiresAt ||
    lab?.trial_ends_at ||
    lab?.trialEndsAt ||
    null

  const userStatus = String(lab?.status || '').toLowerCase()
  const labStatus = String(labObj.plan_status || '').toLowerCase()
  const isSuspended = userStatus === 'suspended' || labStatus === 'suspended'

  let isExpired = labStatus === 'expired' || userStatus === 'expired'
  let daysLeft = 0

  if (expiresAt) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const expDate = new Date(expiresAt)
    expDate.setHours(0, 0, 0, 0)
    if (!isNaN(expDate.getTime())) {
      if (expDate.getTime() <= today.getTime()) {
        isExpired = true
        daysLeft = 0
      } else {
        daysLeft = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      }
    }
  }

  const badgeBg = isExpired
    ? '#fef2f2'
    : planName.includes('Year')
      ? '#eff6ff'
      : planName.includes('6')
        ? '#f5f3ff'
        : '#ecfdf5'

  const badgeColor = isExpired
    ? '#dc2626'
    : planName.includes('Year')
      ? '#2563eb'
      : planName.includes('6')
        ? '#7c3aed'
        : '#059669'

  return {
    planName,
    expiresAt,
    isExpired,
    isSuspended,
    daysLeft,
    badgeBg,
    badgeColor,
  }
}
