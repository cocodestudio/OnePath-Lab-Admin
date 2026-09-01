'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Plus, Save, X, Image as ImageIcon, Loader2, Trash2 } from 'lucide-react'

export default function ManageBlogs() {
    const [isCreating, setIsCreating] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [blogs, setBlogs] = useState<any[]>([])
    const router = useRouter()
    const [formData, setFormData] = useState({
        title: '',
        category: 'AI & Tech',
        readTime: '',
        excerpt: '',
        content: '',
        featured: false,
    })

    const fetchBlogs = async () => {
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

            const response = await fetch(`${baseUrl}/api/admin/blogs`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.status === 401) {
                console.error("401 Error: Token is invalid or expired. Redirecting to login.")
                alert("Session expired. Please log in again.");
                localStorage.removeItem('admin_token');
                document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;";
                router.push('/')
                return
            }

            if (response.ok) {
                const resData = await response.json()
                setBlogs(resData.data || [])
            }
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        fetchBlogs()
    }, [])

    const handleSave = async () => {
        if (!formData.title || !formData.content || !formData.readTime || !formData.excerpt) {
            alert('All operational fields are required!')
            return
        }

        setIsLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

            const response = await fetch(`${baseUrl}/api/admin/blogs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (response.status === 401) {
                alert("Session expired. Please log in again.");
                router.push('/');
                return;
            }

            const result = await response.json()

            if (response.ok) {
                alert('Blog post published successfully!')
                setIsCreating(false)
                setFormData({
                    title: '',
                    category: 'AI & Tech',
                    readTime: '',
                    excerpt: '',
                    content: '',
                    featured: false,
                })
                fetchBlogs()
            } else {
                alert('Failed to save configuration: ' + (result.message || 'Validation mismatch'))
            }
        } catch (error) {
            console.error(error)
            alert('Network communication runtime exception failed')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you absolute certain to terminate this record?')) return
        try {
            const token = localStorage.getItem('admin_token')
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.onepathlab.com'

            const response = await fetch(`${baseUrl}/api/admin/blogs/${id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.status === 401) {
                alert("Session expired. Please log in again.");
                router.push('/');
                return;
            }

            if (response.ok) {
                fetchBlogs()
            } else {
                alert('Unauthorized system request mutation sequence error')
            }
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className="blog-container animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', fontFamily: "'Syne', sans-serif" }}>
                        {isCreating ? 'Create New Post' : 'Blog Management'}
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>
                        {isCreating ? 'Draft and publish articles to your landing page.' : 'Manage all your published articles and announcements.'}
                    </p>
                </div>

                {!isCreating && (
                    <button onClick={() => setIsCreating(true)} className="btn-primary">
                        <Plus size={18} /> New Blog Post
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="form-card">
                    <div className="form-grid">
                        <div className="input-group full-width">
                            <label>Post Title</label>
                            <input
                                type="text"
                                placeholder="e.g. How AI is Transforming Pathology Labs..."
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        <div className="input-group">
                            <label>Category</label>
                            <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} disabled={isLoading}>
                                <option value="AI & Tech">AI & Tech</option>
                                <option value="Operations">Operations</option>
                                <option value="Compliance">Compliance</option>
                                <option value="Technology">Technology</option>
                                <option value="Patient Care">Patient Care</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label>Estimated Read Time</label>
                            <input
                                type="text"
                                placeholder="e.g. 5 min read"
                                value={formData.readTime}
                                onChange={e => setFormData({ ...formData, readTime: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        <div className="input-group full-width">
                            <label>Short Excerpt (Shows on cards)</label>
                            <textarea
                                rows={2}
                                placeholder="A brief summary of the article..."
                                value={formData.excerpt}
                                onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        <div className="input-group full-width">
                            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Main Content (Supports Markdown/HTML)</span>
                                <button className="add-media-btn" disabled={isLoading}><ImageIcon size={14} /> Add Media</button>
                            </label>
                            <textarea
                                rows={12}
                                placeholder="Start writing your blog post here..."
                                value={formData.content}
                                onChange={e => setFormData({ ...formData, content: e.target.value })}
                                style={{ fontFamily: 'monospace', fontSize: 14 }}
                                disabled={isLoading}
                            />
                        </div>

                        <div className="input-group full-width" style={{ display: 'flex', alignItems: 'center', gap: 10, flexDirection: 'row' }}>
                            <input
                                type="checkbox"
                                id="featured"
                                checked={formData.featured}
                                onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                                style={{ width: 18, height: 18, cursor: 'pointer' }}
                                disabled={isLoading}
                            />
                            <label htmlFor="featured" style={{ margin: 0, cursor: 'pointer' }}>Mark as Featured Post (Shows at the top)</label>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button onClick={() => setIsCreating(false)} className="btn-secondary" disabled={isLoading}>
                            <X size={18} /> Cancel
                        </button>
                        <button onClick={handleSave} className="btn-primary" style={{ minWidth: 140, justifyContent: 'center' }} disabled={isLoading}>
                            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <><Save size={18} /> Publish Post</>}
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {blogs.length > 0 ? (
                        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <th style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#475569' }}>TITLE</th>
                                        <th style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#475569' }}>CATEGORY</th>
                                        <th style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#475569' }}>READ TIME</th>
                                        <th style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#475569' }}>FEATURED</th>
                                        <th style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#475569', textAlign: 'right' }}>ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {blogs.map((blog) => (
                                        <tr key={blog.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '16px 24px', fontSize: 15, fontWeight: 600, color: '#0f172a' }}>{blog.title}</td>
                                            <td style={{ padding: '16px 24px', fontSize: 14, color: '#64748b' }}><span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{blog.category}</span></td>
                                            <td style={{ padding: '16px 24px', fontSize: 14, color: '#64748b' }}>{blog.read_time}</td>
                                            <td style={{ padding: '16px 24px', fontSize: 14, color: '#64748b' }}>{blog.featured ? '✅ Yes' : '❌ No'}</td>
                                            <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                                <button onClick={() => handleDelete(blog.id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4 }}>
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <FileText size={48} color="#cbd5e1" style={{ marginBottom: 16 }} />
                            <h3 style={{ fontSize: 18, color: '#334155', marginBottom: 8, fontWeight: '700' }}>No blogs published yet</h3>
                            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24, maxWidth: 300, margin: '0 auto 24px' }}>
                                Start writing your first article to engage with lab owners and boost your SEO.
                            </p>
                            <button onClick={() => setIsCreating(true)} className="btn-primary">
                                <Plus size={18} /> Create First Post
                            </button>
                        </div>
                    )}
                </>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
        .blog-container { display: flex; flex-direction: column; }
        .form-card { background: #fff; border: 1px solid #e2e8f0; padding: 32px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .input-group { display: flex; flex-direction: column; gap: 8px; }
        .full-width { grid-column: 1 / -1; }
        .input-group label { font-size: 13px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.03em; }
        .input-group input[type="text"], .input-group select, .input-group textarea { width: 100%; padding: 12px 16px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; font-size: 15px; color: #0f172a; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .input-group input:focus, .input-group select:focus, .input-group textarea:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        .input-group textarea { resize: vertical; }
        
        .add-media-btn { background: #f1f5f9; border: 1px solid #e2e8f0; color: #475569; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
        .add-media-btn:hover { background: #e2e8f0; color: #0f172a; }

        .form-actions { display: flex; justify-content: flex-end; gap: 16px; margin-top: 32px; padding-top: 24px; border-top: 1px solid #f1f5f9; }
        
        .btn-primary { display: inline-flex; align-items: center; gap: 8px; background: #2563eb; color: #fff; padding: 10px 20px; border-radius: 10px; font-size: 14.5px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s; box-shadow: 0 4px 12px rgba(37,99,235,0.2); }
        .btn-primary:hover { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 6px 16px rgba(37,99,235,0.3); }
        
        .btn-secondary { display: inline-flex; align-items: center; gap: 8px; background: #fff; color: #64748b; padding: 10px 20px; border-radius: 10px; font-size: 14.5px; font-weight: 600; cursor: pointer; border: 1px solid #cbd5e1; transition: all 0.2s; }
        .btn-secondary:hover { background: #f8fafc; color: #0f172a; border-color: #94a3b8; }

        .empty-state { background: #fff; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 80px 20px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }

        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        @media (max-width: 768px) {
            .form-grid { grid-template-columns: 1fr; }
        }
        `
            }} />
        </div>
    )
}