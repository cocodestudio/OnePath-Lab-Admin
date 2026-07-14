'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Lock, ArrowRight, ShieldAlert } from 'lucide-react'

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
      // Direct hit to Laravel - No CSRF cookie mess needed now
      const response = await fetch('http://127.0.0.1:8000/api/admin/login', {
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

      // Perfect Condition Mapping according to your Laravel Controller
      if (response.ok && data.status === 'success') {
        // 1. Client-side token management
        localStorage.setItem('admin_token', data.token)

        // 2. Cookie inject for Middleware route checking
        document.cookie = `admin_token=authenticated_true; path=/; max-age=86400; SameSite=Lax;`

        // 3. Move to dashboard instantly
        router.push('/dashboard')
        router.refresh()
      } else {
        // Real Error Handling from Laravel Backend
        throw new Error(data.message || 'Access Denied: Invalid Credentials.')
      }

    } catch (err: any) {
      console.error("Login Error:", err)
      setError(err.message || 'Server connection failed.')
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
              <div style={{ background: '#fff', padding: 8, borderRadius: 12 }}>
                <ShieldAlert size={32} color="#2563eb" />
              </div>
              <span style={{ fontSize: 26, fontWeight: 800, color: '#fff', fontFamily: "'Syne', sans-serif", letterSpacing: '-0.03em' }}>
                OnePath <span style={{ color: '#60a5fa' }}>Admin</span>
              </span>
            </div>
            <h1 style={{ fontSize: 'clamp(28px, 3vw, 36px)', fontWeight: 700, color: '#fff', fontFamily: "'Syne', sans-serif", lineHeight: 1.2, marginBottom: 16 }}>
              Command Center
            </h1>
            <p style={{ color: '#94a3b8', fontSize: 16, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>
              Secure access strictly restricted to authorized OnePath Lab administrators. Monitor, approve, and manage the entire ecosystem from here.
            </p>
          </div>
        </div>

        <div className="form-section">
          <div style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif", marginBottom: 8 }}>
                Secure Login
              </h2>
              <p style={{ color: '#64748b', fontSize: 15, fontFamily: "'DM Sans', sans-serif" }}>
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
        .admin-login-wrapper { min-height: 100vh; background: #f1f5f9; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .login-container { display: flex; width: 100%; max-width: 1000px; background: #ffffff; border-radius: 24px; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.1); overflow: hidden; min-height: 600px; }
        .branding-section { flex: 1; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 60px; display: flex; flex-direction: column; justify-content: center; position: relative; overflow: hidden; }
        .glow-orb { position: absolute; top: -50%; left: -50%; width: 100%; height: 100%; background: radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(15,23,42,0) 70%); pointer-events: none; }
        .form-section { flex: 1; padding: 60px 40px; display: flex; align-items: center; justify-content: center; }
        .input-label { display: block; font-size: 14px; font-weight: 700; color: #334155; margin-bottom: 8px; font-family: 'DM Sans', sans-serif; }
        .input-group { position: relative; display: flex; align-items: center; }
        .input-icon { position: absolute; left: 16px; z-index: 1; }
        .custom-input { width: 100%; padding: 14px 16px 14px 44px; border-radius: 12px; border: 1px solid #cbd5e1; font-size: 15px; outline: none; background: #f8fafc; color: #0f172a; transition: all 0.3s ease; }
        .custom-input:focus { background: #ffffff; border-color: #2563eb; box-shadow: 0 0 0 4px rgba(37,99,235,0.1); }
        .login-btn { width: 100%; padding: 16px; border-radius: 12px; background: #0f172a; color: #ffffff; font-size: 16px; font-weight: 700; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 10px; transition: all 0.3s ease; box-shadow: 0 10px 20px -5px rgba(15,23,42,0.3); }
        .login-btn:hover:not(:disabled) { background: #1e293b; transform: translateY(-2px); box-shadow: 0 15px 25px -5px rgba(15,23,42,0.4); }
        .login-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .spinner { width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 1s linear infinite; }
        @media (max-width: 850px) { .login-container { flex-direction: column; min-height: auto; } .branding-section { padding: 40px 30px; } .form-section { padding: 40px 20px; } }
        `
      }} />
    </main>
  )
}