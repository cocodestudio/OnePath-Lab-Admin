'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import FileText from '@icons-d2/react/icons/file-text-linear'
import Plus from '@icons-d2/react/icons/add-circle-linear'
import Save from '@icons-d2/react/icons/diskette-linear'
import X from '@icons-d2/react/icons/close-circle-linear'
import ImageIcon from '@icons-d2/react/icons/gallery-linear'
import Loader2 from '@icons-d2/react/icons/refresh-linear'
import Trash2 from '@icons-d2/react/icons/trash-bin-trash-linear'
import Edit3 from '@icons-d2/react/icons/pen-new-square-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import CheckCircle2 from '@icons-d2/react/icons/check-circle-linear'
import ExternalLink from '@icons-d2/react/icons/square-forward-linear'
import { getAdminApiBaseUrl, fetchAdminApi } from '@/app/lib/api'
import RichTextEditor from '@/app/components/rich-text-editor'
import { ConfirmDialog } from '@/app/components/confirm-dialog'

export default function ManageBlogs() {
    const [isCreating, setIsCreating] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [editId, setEditId] = useState<number | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null)
    const [isDeletingBlog, setIsDeletingBlog] = useState(false)
    const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false)
    const [aiStatusMsg, setAiStatusMsg] = useState('')
    const [blogs, setBlogs] = useState<any[]>([])
    const router = useRouter()

    const [formData, setFormData] = useState({
        title: '',
        category: 'AI & Tech',
        readTime: '',
        excerpt: '',
        image_url: '',
        content: '',
        featured: false,
    })

    const fetchBlogs = async () => {
        try {
            const token = localStorage.getItem('admin_token')
            const response = await fetchAdminApi('/api/admin/blogs', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.status === 401) {
                alert("Session expired. Please log in again.")
                localStorage.removeItem('admin_token')
                document.cookie = "admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax; Secure;"
                router.push('/')
                return
            }

            if (response.ok) {
                const resData = await response.json()
                setBlogs(resData.data || [])
            }
        } catch (error) {
            console.warn('Failed to load blogs:', error)
        }
    }

    useEffect(() => {
        fetchBlogs()
    }, [])

    const handleStartCreate = () => {
        setIsEditing(false)
        setEditId(null)
        setFormData({
            title: '',
            category: 'AI & Tech',
            readTime: '5 min read',
            excerpt: '',
            image_url: '',
            content: '',
            featured: false,
        })
        setIsCreating(true)
    }

    const handleStartEdit = (blog: any) => {
        setIsEditing(true)
        setEditId(blog.id)
        setFormData({
            title: blog.title || '',
            category: blog.category || 'AI & Tech',
            readTime: blog.read_time || blog.readTime || '5 min read',
            excerpt: blog.excerpt || '',
            image_url: blog.image_url || '',
            content: blog.content || '',
            featured: Boolean(blog.featured) && blog.featured !== '0' && blog.featured !== 0,
        })
        setIsCreating(true)
    }

    const handleCancel = () => {
        setIsCreating(false)
        setIsEditing(false)
        setEditId(null)
        setFormData({
            title: '',
            category: 'AI & Tech',
            readTime: '',
            excerpt: '',
            image_url: '',
            content: '',
            featured: false,
        })
    }

    const handleGenerateAiImage = async () => {
        if (!formData.title && !formData.excerpt) {
            alert('Please enter at least an Article Title or Excerpt first so the AI can generate a relevant visual!')
            return
        }

        setIsGeneratingAiImage(true)
        setAiStatusMsg('Analyzing article context with Medical AI...')

        let timerId: any = null
        try {
            const token = localStorage.getItem('admin_token')

            timerId = setTimeout(() => {
                setAiStatusMsg('Rendering photorealistic diagnostic visual & OnePath watermark...')
            }, 1800)

            const response = await fetchAdminApi('/api/admin/blogs/generate-image', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: formData.title,
                    category: formData.category,
                    excerpt: formData.excerpt,
                    content: formData.content
                })
            })

            if (timerId) clearTimeout(timerId)

            if (response.status === 401) {
                alert("Session expired. Please log in again.")
                router.push('/')
                return
            }

            const data = await response.json()
            if (response.ok && data.image_url) {
                setFormData(prev => ({ ...prev, image_url: data.image_url }))
                setAiStatusMsg('')
            } else {
                alert('AI Image Generation Notice: ' + (data.message || 'Could not generate visual at this time. Please retry.'))
            }
        } catch (err: any) {
            if (timerId) clearTimeout(timerId)
            console.warn('AI image generation notice:', err?.message || err)
            alert('Notice: Backend AI service connection in progress. Please retry in a few seconds or check if Backend server is running.')
        } finally {
            setIsGeneratingAiImage(false)
            setAiStatusMsg('')
        }
    }

    const handleSave = async () => {
        if (!formData.title || !formData.content || !formData.readTime || !formData.excerpt) {
            alert('All operational fields (Title, Read Time, Excerpt, and Content) are required!')
            return
        }

        setIsLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const endpoint = isEditing
                ? `/api/admin/blogs/${editId}`
                : `/api/admin/blogs`

            const method = isEditing ? 'PUT' : 'POST'

            const response = await fetchAdminApi(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (response.status === 401) {
                alert("Session expired. Please log in again.")
                router.push('/')
                return
            }

            const result = await response.json()

            if (response.ok) {
                alert(isEditing ? 'Blog post updated successfully!' : 'Blog post published successfully!')
                handleCancel()
                fetchBlogs()
            } else {
                alert('Failed to save configuration: ' + (result.message || 'Validation mismatch'))
            }
        } catch (error) {
            console.warn('Blog save error:', error)
            alert('Network communication error while saving blog post. Please check backend connection.')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = (id: number) => {
        setDeleteTargetId(id)
    }

    const executeDeleteBlog = async () => {
        if (deleteTargetId === null) return
        setIsDeletingBlog(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await fetchAdminApi(`/api/admin/blogs/${deleteTargetId}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.status === 401) {
                alert("Session expired. Please log in again.")
                router.push('/')
                return
            }

            if (response.ok) {
                fetchBlogs()
            } else {
                alert('Unauthorized system request mutation sequence error')
            }
        } catch (error) {
            console.warn('Blog delete error:', error)
        } finally {
            setIsDeletingBlog(false)
            setDeleteTargetId(null)
        }
    }

    return (
        <div className="blog-container animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 700, color: '#101f1a', fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: '-0.02em' }}>
                        {isCreating ? (isEditing ? 'Edit Blog Article' : 'Create New Post') : 'Blog & Editorial Management'}
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>
                        {isCreating
                            ? 'Format content, generate AI medical graphics, and publish directly to the live website.'
                            : 'Manage published diagnostic articles, tech tutorials, and SEO announcements.'}
                    </p>
                </div>

                {!isCreating && (
                    <button onClick={handleStartCreate} className="btn-primary">
                        <Plus size={18} /> New Blog Post
                    </button>
                )}
            </div>

            {isCreating ? (
                <div className="form-card">
                    <div className="form-grid">
                        {/* Title */}
                        <div className="input-group full-width">
                            <label>Article Title</label>
                            <input
                                type="text"
                                placeholder="e.g. How Automated Hematology Analyzers Accelerate CBC Turnaround..."
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        {/* Category */}
                        <div className="input-group">
                            <label>Category</label>
                            <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} disabled={isLoading}>
                                <option value="AI & Tech">AI & Tech</option>
                                <option value="Diagnostics">Diagnostics</option>
                                <option value="Pathology Operations">Pathology Operations</option>
                                <option value="Compliance & Quality">Compliance & Quality</option>
                                <option value="Patient Care">Patient Care</option>
                                <option value="Case Studies">Case Studies</option>
                            </select>
                        </div>

                        {/* Read Time */}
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

                        {/* Short Excerpt */}
                        <div className="input-group full-width">
                            <label>Short Excerpt (Displayed on blog cards & SEO descriptions)</label>
                            <textarea
                                rows={2}
                                placeholder="A concise, engaging 1-2 sentence executive overview of this article..."
                                value={formData.excerpt}
                                onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        {/* AI Image Generation Section */}
                        <div className="input-group full-width ai-image-section">
                            <div className="ai-image-header">
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
                                        <ImageIcon size={15} color="#185e48" />
                                        <span>Featured Blog Cover Image</span>
                                    </label>
                                    <p className="ai-hint">
                                        Use our Medical AI model to generate a branded, high-resolution header visual tailored to this post.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleGenerateAiImage}
                                    disabled={isGeneratingAiImage || isLoading}
                                    className="btn-ai-generate"
                                >
                                    {isGeneratingAiImage ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            <span>Generating with AI...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles size={16} />
                                            <span>{formData.image_url ? '✨ Regenerate AI Image' : '✨ Generate AI Image'}</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Status ticker during AI generation */}
                            {isGeneratingAiImage && (
                                <div className="ai-status-banner animate-pulse">
                                    <Loader2 size={15} className="animate-spin" />
                                    <span>{aiStatusMsg || 'Synthesizing visual...'}</span>
                                </div>
                            )}

                            {/* Image Preview & URL input */}
                            <div className="ai-preview-grid">
                                {formData.image_url ? (
                                    <div className="image-preview-card">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={formData.image_url}
                                            alt="Blog cover preview"
                                            className="cover-img-preview"
                                        />
                                        <div className="preview-overlay">
                                            <span className="badge-branded">
                                                <CheckCircle2 size={13} /> Stamped with OnePath Lab Logo
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                                                className="btn-remove-img"
                                                title="Remove cover image"
                                            >
                                                <X size={14} /> Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="image-empty-placeholder">
                                        <ImageIcon size={32} color="#94a3b8" />
                                        <p>No cover image attached yet.</p>
                                        <span>Click <strong>✨ Generate AI Image</strong> above to automatically create a branded visual, or paste an external image URL below.</span>
                                    </div>
                                )}

                                <div className="url-input-container">
                                    <label style={{ fontSize: 12, color: '#64748b' }}>Custom Image URL (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="https://... (or auto-filled by AI generator)"
                                        value={formData.image_url}
                                        onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Rich Text Editor for Main Content */}
                        <div className="input-group full-width">
                            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Article Body Content (WYSIWYG Rich Text Editor)</span>
                                <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Supports H1-H3, Bold, Lists, Tables & Callout Notes</span>
                            </label>
                            
                            <RichTextEditor
                                value={formData.content}
                                onChange={val => setFormData({ ...formData, content: val })}
                                placeholder="Start composing your diagnostic insights, clinical guidelines, or laboratory operational guides here..."
                                disabled={isLoading}
                            />
                        </div>

                        {/* Featured Checkbox */}
                        <div className="input-group full-width" style={{ display: 'flex', alignItems: 'center', gap: 10, flexDirection: 'row' }}>
                            <input
                                type="checkbox"
                                id="featured"
                                checked={formData.featured}
                                onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                                style={{ width: 18, height: 18, cursor: 'pointer' }}
                                disabled={isLoading}
                            />
                            <label htmlFor="featured" style={{ margin: 0, cursor: 'pointer', textTransform: 'none', fontSize: 14 }}>
                                <strong>Mark as Featured Article</strong> (Highlighted with a hero spotlight at the top of the blog page)
                            </label>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="form-actions">
                        <button onClick={handleCancel} className="btn-secondary" disabled={isLoading || isGeneratingAiImage}>
                            <X size={18} /> Cancel
                        </button>
                        <button onClick={handleSave} className="btn-primary" style={{ minWidth: 160, justifyContent: 'center' }} disabled={isLoading || isGeneratingAiImage}>
                            {isLoading ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <>
                                    <Save size={18} />
                                    <span>{isEditing ? 'Save Changes' : 'Publish Article'}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {blogs.length > 0 ? (
                        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <th style={{ padding: '16px 24px', fontSize: 12.5, fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>ARTICLE</th>
                                        <th style={{ padding: '16px 24px', fontSize: 12.5, fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>CATEGORY</th>
                                        <th style={{ padding: '16px 24px', fontSize: 12.5, fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>READ TIME</th>
                                        <th style={{ padding: '16px 24px', fontSize: 12.5, fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>COVER</th>
                                        <th style={{ padding: '16px 24px', fontSize: 12.5, fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>FEATURED</th>
                                        <th style={{ padding: '16px 24px', fontSize: 12.5, fontWeight: 700, color: '#475569', letterSpacing: '0.04em', textAlign: 'right' }}>ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {blogs.map((blog) => (
                                        <tr key={blog.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}>
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '14.5px', marginBottom: 3 }}>
                                                    {blog.title}
                                                </div>
                                                <div style={{ fontSize: '12.5px', color: '#64748b', maxWidth: 460, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {blog.excerpt}
                                                </div>
                                            </td>

                                            <td style={{ padding: '16px 24px', fontSize: 14, color: '#64748b' }}>
                                                <span style={{ background: '#f1f5f9', color: '#334155', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                                                    {blog.category}
                                                </span>
                                            </td>

                                            <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#64748b', fontWeight: 500 }}>
                                                {blog.read_time || blog.readTime || '5 min read'}
                                            </td>

                                            <td style={{ padding: '16px 24px' }}>
                                                {blog.image_url ? (
                                                    <div style={{ width: 56, height: 36, borderRadius: 6, overflow: 'hidden', border: '1px solid #cbd5e1', position: 'relative' }}>
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img src={blog.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    </div>
                                                ) : (
                                                    <span style={{ fontSize: 12, color: '#94a3b8' }}>None</span>
                                                )}
                                            </td>

                                            <td style={{ padding: '16px 24px', fontSize: 13.5, color: '#64748b' }}>
                                                {blog.featured ? (
                                                    <span style={{ color: '#16a34a', fontWeight: 700 }}>★ Featured</span>
                                                ) : (
                                                    <span style={{ color: '#94a3b8' }}>Standard</span>
                                                )}
                                            </td>

                                            <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                                    <button
                                                        onClick={() => handleStartEdit(blog)}
                                                        className="btn-action-edit"
                                                        title="Edit Article & Content"
                                                    >
                                                        <Edit3 size={15} />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(blog.id)}
                                                        className="btn-action-delete"
                                                        title="Delete Article"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <FileText size={48} color="#cbd5e1" style={{ marginBottom: 16 }} />
                            <h3 style={{ fontSize: 18, color: '#334155', marginBottom: 8, fontWeight: '700' }}>No articles published yet</h3>
                            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24, maxWidth: 360, margin: '0 auto 24px' }}>
                                Create your first clinical article with AI visuals to drive engagement and organic ranking.
                            </p>
                            <button onClick={handleStartCreate} className="btn-primary">
                                <Plus size={18} /> Create First Post
                            </button>
                        </div>
                    )}
                </>
            )}

            <ConfirmDialog
                open={deleteTargetId !== null}
                title="Delete Blog Article"
                message="Are you absolutely certain you want to permanently delete this article? This action cannot be undone."
                confirmLabel="Delete Article"
                variant="danger"
                isBusy={isDeletingBlog}
                onConfirm={executeDeleteBlog}
                onCancel={() => !isDeletingBlog && setDeleteTargetId(null)}
            />

            <style dangerouslySetInnerHTML={{
                __html: `
        .blog-container { display: flex; flex-direction: column; }
        .form-card { background: #fff; border: 1px solid #e2e8f0; padding: 32px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .input-group { display: flex; flex-direction: column; gap: 8px; }
        .full-width { grid-column: 1 / -1; }
        .input-group label { font-size: 13px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.03em; }
        .input-group input[type="text"], .input-group select, .input-group textarea { width: 100%; padding: 12px 16px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; font-size: 15px; color: #0f172a; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .input-group input:focus, .input-group select:focus, .input-group textarea:focus { border-color: #185e48; box-shadow: 0 0 0 3px rgba(24, 94, 72, 0.12); }
        .input-group textarea { resize: vertical; }

        /* AI Image Generator Section */
        .ai-image-section {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 14px;
            padding: 20px 24px;
            gap: 16px;
        }
        .ai-image-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
        }
        .ai-hint {
            font-size: 13px;
            color: #64748b;
            margin: 2px 0 0 0;
            font-weight: normal;
            text-transform: none;
        }
        .btn-ai-generate {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #185e48;
            color: #ffffff;
            font-size: 13.5px;
            font-weight: 700;
            padding: 9px 18px;
            border-radius: 6px;
            border: none;
            cursor: pointer;
            transition: all 0.2s;
        }
        .btn-ai-generate:hover:not(:disabled) {
            background: #134e3b;
        }
        .btn-ai-generate:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
        .ai-status-banner {
            display: flex;
            align-items: center;
            gap: 10px;
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
            padding: 10px 16px;
            border-radius: 6px;
            font-size: 13px;
            color: #185e48;
            font-weight: 600;
        }
        .ai-preview-grid {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .image-preview-card {
            position: relative;
            width: 100%;
            max-width: 480px;
            height: 240px;
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid #cbd5e1;
            box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
        .cover-img-preview {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .preview-overlay {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: linear-gradient(to top, rgba(15,23,42,0.85) 0%, transparent 100%);
            padding: 14px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .badge-branded {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            background: rgba(37,99,235,0.9);
            color: #ffffff;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 6px;
        }
        .btn-remove-img {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            background: rgba(239, 68, 68, 0.9);
            color: #ffffff;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 6px;
            border: none;
            cursor: pointer;
            transition: all 0.15s;
        }
        .btn-remove-img:hover {
            background: #dc2626;
        }
        .image-empty-placeholder {
            border: 2px dashed #cbd5e1;
            border-radius: 12px;
            padding: 24px;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #ffffff;
        }
        .image-empty-placeholder p {
            margin: 8px 0 4px;
            font-weight: 700;
            font-size: 14px;
            color: #334155;
        }
        .image-empty-placeholder span {
            font-size: 12.5px;
            color: #64748b;
            max-width: 440px;
        }
        .url-input-container {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        .url-input-container input {
            font-size: 13.5px !important;
            padding: 8px 12px !important;
        }

        .btn-action-edit {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            background: #ecfdf5;
            color: #185e48;
            border: 1px solid #a7f3d0;
            padding: 6px 12px;
            border-radius: 6px;
            font-size: 12.5px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.15s;
        }
        .btn-action-edit:hover {
            background: #185e48;
            color: #ffffff;
            border-color: #185e48;
        }
        .btn-action-delete {
            background: transparent;
            border: none;
            color: #94a3b8;
            cursor: pointer;
            padding: 6px;
            border-radius: 6px;
            transition: all 0.15s;
        }
        .btn-action-delete:hover {
            color: #ef4444;
            background: #fef2f2;
        }

        .form-actions { display: flex; justify-content: flex-end; gap: 16px; margin-top: 32px; padding-top: 24px; border-top: 1px solid #f1f5f9; }
        
        .btn-primary { display: inline-flex; align-items: center; gap: 8px; background: #185e48; color: #fff; padding: 10px 20px; border-radius: 6px; font-size: 14.5px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s; }
        .btn-primary:hover { background: #134e3b; }
        
        .btn-secondary { display: inline-flex; align-items: center; gap: 8px; background: #fff; color: #64748b; padding: 10px 20px; border-radius: 10px; font-size: 14.5px; font-weight: 600; cursor: pointer; border: 1px solid #cbd5e1; transition: all 0.2s; }
        .btn-secondary:hover { background: #f8fafc; color: #0f172a; border-color: #94a3b8; }

        .empty-state { background: #fff; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 80px 20px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }

        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        @media (max-width: 768px) {
            .form-grid { grid-template-columns: 1fr; }
            .ai-image-header { flex-direction: column; align-items: flex-start; }
            .btn-ai-generate { width: 100%; justify-content: center; }
        }
        `
            }} />
        </div>
    )
}