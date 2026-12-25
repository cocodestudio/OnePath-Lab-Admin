'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Mail from '@icons-d2/react/icons/letter-linear'
import Lock from '@icons-d2/react/icons/lock-linear'
import ArrowRight from '@icons-d2/react/icons/arrow-right-linear'
import ShieldAlert from '@icons-d2/react/icons/shield-keyhole-linear'
import { fetchAdminApi } from './lib/api'

export default function AdminLogin() {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value })
    setError('')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await fetchAdminApi('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password
        })
      })

      const data = await response.json()

      if (response.ok && data.status === 'success') {
        localStorage.setItem('admin_token', data.token)
        const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
        document.cookie = `admin_token=${data.token}; path=/; max-age=86400; SameSite=Lax; ${isHttps ? 'Secure;' : ''}`
        router.push('/dashboard')
        router.refresh()
      } else {
        throw new Error(data.message || data.errors?.email?.[0] || 'Access Denied: Invalid Credentials.')
      }

    } catch (err: any) {
      console.error("Login Error:", err)
      setError(err.message || 'Server connection failed. Please check your network.')
      setIsLoading(false)
    }
  }

  return (
    <main className="admin-login-wrapper">
      <div className="login-container">
        <div className="branding-section">
          <div className="glow-orb"></div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
              <div style={{ background: '#185e48', padding: 8, borderRadius: 8 }}>
                <ShieldAlert size={30} color="#ffffff" />
              </div>
              <span style={{ fontSize: 26, fontWeight: 700, color: '#fff', fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: '-0.03em' }}>
                OnePath <span style={{ color: '#6ee7b7' }}>Admin</span>
              </span>
            </div>
            <h1 style={{ fontSize: 'clamp(28px, 3vw, 36px)', fontWeight: 700, color: '#fff', fontFamily: "'IBM Plex Sans', sans-serif", lineHeight: 1.2, marginBottom: 16, letterSpacing: '-0.02em' }}>
              Command Center
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 15, fontFamily: "'IBM Plex Sans', sans-serif", lineHeight: 1.6 }}>
              Secure access strictly restricted to authorized OnePath Lab administrators. Monitor, approve, and manage the entire ecosystem from here.
            </p>
          </div>
        </div>

        <div className="form-section">
          <div style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', fontFamily: "'IBM Plex Sans', sans-serif", marginBottom: 8, letterSpacing: '-0.02em' }}>
                Secure Login
              </h2>
              <p style={{ color: '#64748b', fontSize: 14, fontFamily: "'IBM Plex Sans', sans-serif" }}>
                Enter your admin credentials to continue.
              </p>
            </div>

            {error && (
              <div style={{ padding: '12px 16px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '12px', marginBottom: '24px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldAlert size={16} /> {error}
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label className="input-label">Admin Email</label>
                <div className="input-group">
                  <Mail size={18} color="#94a3b8" className="input-icon" />
                  <input type="email" name="email" required placeholder="admin@onepath.in" value={credentials.email} onChange={handleChange} className="custom-input" />
                </div>
              </div>
              <div>
                <label className="input-label">Password</label>
                <div className="input-group">
                  <Lock size={18} color="#94a3b8" className="input-icon" />
                  <input type="password" name="password" required placeholder="••••••••" value={credentials.password} onChange={handleChange} className="custom-input" />
                </div>
              </div>
              <button type="submit" disabled={isLoading} className="login-btn">
                {isLoading ? <span className="spinner" /> : <>Authorize Access <ArrowRight size={18} /></>}
              </button>
            </form>

            <div style={{ marginTop: 32, textAlign: 'center', fontSize: 13, color: '#94a3b8', borderTop: '1px solid #e2e8f0', paddingTop: 20 }}>
              Protected by OnePath Security Protocol v1.0
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .admin-login-wrapper { min-height: 100vh; background: #fbfbfa; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .login-container { display: flex; width: 100%; max-width: 1000px; background: #ffffff; border: 1px solid #e5e8e6; border-radius: 8px; box-shadow: 0 12px 32px -12px rgba(16,31,26,0.12); overflow: hidden; min-height: 580px; }
        .branding-section { flex: 1; background: #101f1a; padding: 56px; display: flex; flex-direction: column; justify-content: center; position: relative; overflow: hidden; }
        .glow-orb { position: absolute; top: -50%; left: -50%; width: 100%; height: 100%; background: radial-gradient(circle, rgba(24,94,72,0.22) 0%, rgba(16,31,26,0) 70%); pointer-events: none; }
        .form-section { flex: 1; padding: 56px 40px; display: flex; align-items: center; justify-content: center; }
        .input-label { display: block; font-size: 13px; font-weight: 700; color: #101f1a; margin-bottom: 8px; font-family: 'IBM Plex Sans', sans-serif; }
        .input-group { position: relative; display: flex; align-items: center; }
        .input-icon { position: absolute; left: 14px; z-index: 1; }
        .custom-input { width: 100%; padding: 12px 14px 12px 42px; border-radius: 6px; border: 1px solid #dce2df; font-size: 16px; outline: none; background: #fbfbfa; color: #101f1a; transition: all 0.2s ease; }
        .custom-input:focus { background: #ffffff; border-color: #185e48; box-shadow: 0 0 0 3px rgba(24,94,72,0.12); }
        .login-btn { width: 100%; padding: 14px; border-radius: 6px; background: #185e48; color: #ffffff; font-size: 15px; font-weight: 700; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 10px; transition: all 0.2s ease; }
        .login-btn:hover:not(:disabled) { background: #134e3b; }
        .login-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .spinner { width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 1s linear infinite; }
        @media (max-width: 850px) { .login-container { flex-direction: column; min-height: auto; } .branding-section { padding: 40px 30px; } .form-section { padding: 40px 20px; } }
        `
      }} />
    </main>
  )
}