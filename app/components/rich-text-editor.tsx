'use client'

import React, { useRef, useEffect, useState, useCallback } from 'react'
import Bold from '@icons-d2/react/icons/text-bold-linear'
import Italic from '@icons-d2/react/icons/text-italic-linear'
import Underline from '@icons-d2/react/icons/text-underline-linear'
import Strikethrough from '@icons-d2/react/icons/text-cross-linear'
import AlignLeft from '@icons-d2/react/icons/align-left-linear'
import AlignCenter from '@icons-d2/react/icons/align-horizontal-center-linear'
import AlignRight from '@icons-d2/react/icons/align-right-linear'
import List from '@icons-d2/react/icons/list-linear'
import ListOrdered from '@icons-d2/react/icons/list-ordered-linear'
import Quote from '@icons-d2/react/icons/quote-linear'
import Table from '@icons-d2/react/icons/table-linear'
import Code from '@icons-d2/react/icons/code-linear'
import Minus from '@icons-d2/react/icons/minus-linear'
import Undo from '@icons-d2/react/icons/undo-left-linear'
import Redo from '@icons-d2/react/icons/undo-right-linear'
import Heading1 from '@icons-d2/react/icons/text-square-linear'
import Heading2 from '@icons-d2/react/icons/text-square-2-linear'
import Heading3 from '@icons-d2/react/icons/text-field-linear'
import Type from '@icons-d2/react/icons/text-format-linear'
import Sparkles from '@icons-d2/react/icons/stars-minimalistic-linear'
import Eye from '@icons-d2/react/icons/eye-linear'
import FileCode from '@icons-d2/react/icons/file-code-linear'
import RotateCcw from '@icons-d2/react/icons/restart-linear'

interface RichTextEditorProps {
    value: string
    onChange: (html: string) => void
    placeholder?: string
    disabled?: boolean
}

const sanitizeEditorHtml = (dirty: string): string =>
    String(dirty || '')
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^>]*>(?:[\s\S]*?<\/iframe>)?/gi, '')
        .replace(/<(?:object|embed|svg|math|form|meta)\b[^>]*>(?:[\s\S]*?<\/(?:object|embed|svg|math|form)>)?/gi, '')
        .replace(/[\s/\\"'`]+on[a-zA-Z0-9_]+\s*=\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[^\s>]+)/gi, '')
        .replace(/(href|src|xlink:href|action)\s*=\s*(['"]?)\s*(?:&#?\w+;|\s)*(?:javascript|vbscript):/gi, '$1=$2about:blank#blocked:')

export default function RichTextEditor({
    value,
    onChange,
    placeholder = 'Start writing your clinical article or blog post...',
    disabled = false
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null)
    const [isHtmlMode, setIsHtmlMode] = useState(false)
    const [htmlSource, setHtmlSource] = useState(value || '')
    const [wordCount, setWordCount] = useState(0)

    // Sync content into contentEditable only when needed to prevent cursor jumping
    useEffect(() => {
        if (!editorRef.current) return
        const safeVal = sanitizeEditorHtml(value || '')
        if (editorRef.current.innerHTML !== safeVal) {
            editorRef.current.innerHTML = safeVal
        }
        updateWordCount(safeVal)
    }, [value])

    const updateWordCount = (text: string) => {
        const cleanText = text.replace(/<[^>]*>/g, ' ').trim()
        const words = cleanText ? cleanText.split(/\s+/).length : 0
        setWordCount(words)
    }

    const handleInput = () => {
        if (!editorRef.current) return
        const newHtml = editorRef.current.innerHTML
        setHtmlSource(newHtml)
        updateWordCount(newHtml)
        onChange(newHtml)
    }

    const execCmd = (command: string, value: string | undefined = undefined) => {
        if (disabled || isHtmlMode) return
        document.execCommand(command, false, value)
        handleInput()
        editorRef.current?.focus()
    }

    const insertBlock = (tag: string) => {
        if (disabled || isHtmlMode) return
        document.execCommand('formatBlock', false, `<${tag}>`)
        handleInput()
        editorRef.current?.focus()
    }

    const insertSampleTable = () => {
        if (disabled || isHtmlMode) return
        const tableHtml = `
<table class="blog-table" style="width:100%; border-collapse:collapse; margin:24px 0; border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; font-size:14.5px;">
    <thead>
        <tr style="background:#f1f5f9; border-bottom:2px solid #cbd5e1; text-align:left;">
            <th style="padding:12px 16px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a;">Key Diagnostic Parameter</th>
            <th style="padding:12px 16px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a;">Standard Reference</th>
            <th style="padding:12px 16px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a;">Clinical Significance</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td style="padding:12px 16px; border:1px solid #cbd5e1; font-weight:600; color:#1e293b;">Hemoglobin (Hb)</td>
            <td style="padding:12px 16px; border:1px solid #cbd5e1;">13.5 - 17.5 g/dL</td>
            <td style="padding:12px 16px; border:1px solid #cbd5e1;">Detects anemia, erythrocytosis, oxygen capacity</td>
        </tr>
        <tr style="background:#f8fafc;">
            <td style="padding:12px 16px; border:1px solid #cbd5e1; font-weight:600; color:#1e293b;">Platelet Count</td>
            <td style="padding:12px 16px; border:1px solid #cbd5e1;">150,000 - 450,000 /µL</td>
            <td style="padding:12px 16px; border:1px solid #cbd5e1;">Essential for clotting cascade & bleeding screening</td>
        </tr>
        <tr>
            <td style="padding:12px 16px; border:1px solid #cbd5e1; font-weight:600; color:#1e293b;">Serum Creatinine</td>
            <td style="padding:12px 16px; border:1px solid #cbd5e1;">0.7 - 1.3 mg/dL</td>
            <td style="padding:12px 16px; border:1px solid #cbd5e1;">Renal glomerular filtration & kidney health indicator</td>
        </tr>
    </tbody>
</table>
<p><br></p>`
        document.execCommand('insertHTML', false, tableHtml)
        handleInput()
        editorRef.current?.focus()
    }

    const insertCallout = () => {
        if (disabled || isHtmlMode) return
        const calloutHtml = `
<blockquote style="margin:20px 0; padding:16px 20px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:6px; color:#101f1a; font-size:15.5px; line-height:1.6;">
    <strong>💡 Clinical Practice Note:</strong> Always verify analyzer calibration before batch processing critical STAT samples to maintain ISO 15189 compliance.
</blockquote>
<p><br></p>`
        document.execCommand('insertHTML', false, calloutHtml)
        handleInput()
        editorRef.current?.focus()
    }

    const toggleHtmlView = () => {
        if (isHtmlMode) {
            // Switching back to visual
            const safeSource = sanitizeEditorHtml(htmlSource)
            onChange(safeSource)
            if (editorRef.current) {
                editorRef.current.innerHTML = safeSource
            }
            setIsHtmlMode(false)
        } else {
            // Switching to code
            if (editorRef.current) {
                setHtmlSource(editorRef.current.innerHTML)
            }
            setIsHtmlMode(true)
        }
    }

    const handleHtmlChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value
        setHtmlSource(val)
        onChange(val)
        updateWordCount(val)
    }

    return (
        <div className="rich-editor-wrapper">
            {/* Toolbar */}
            <div className="rich-editor-toolbar">
                {/* History */}
                <div className="toolbar-group">
                    <button type="button" onClick={() => execCmd('undo')} title="Undo" disabled={disabled || isHtmlMode}>
                        <Undo size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('redo')} title="Redo" disabled={disabled || isHtmlMode}>
                        <Redo size={15} />
                    </button>
                </div>

                <div className="toolbar-divider" />

                {/* Headings */}
                <div className="toolbar-group">
                    <button type="button" onClick={() => insertBlock('p')} title="Paragraph" disabled={disabled || isHtmlMode}>
                        <Type size={15} />
                    </button>
                    <button type="button" onClick={() => insertBlock('h1')} title="Heading 1" disabled={disabled || isHtmlMode}>
                        <Heading1 size={15} />
                    </button>
                    <button type="button" onClick={() => insertBlock('h2')} title="Heading 2" disabled={disabled || isHtmlMode}>
                        <Heading2 size={15} />
                    </button>
                    <button type="button" onClick={() => insertBlock('h3')} title="Heading 3" disabled={disabled || isHtmlMode}>
                        <Heading3 size={15} />
                    </button>
                </div>

                <div className="toolbar-divider" />

                {/* Inline Formatting */}
                <div className="toolbar-group">
                    <button type="button" onClick={() => execCmd('bold')} title="Bold" disabled={disabled || isHtmlMode}>
                        <Bold size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('italic')} title="Italic" disabled={disabled || isHtmlMode}>
                        <Italic size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('underline')} title="Underline" disabled={disabled || isHtmlMode}>
                        <Underline size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('strikeThrough')} title="Strikethrough" disabled={disabled || isHtmlMode}>
                        <Strikethrough size={15} />
                    </button>
                </div>

                <div className="toolbar-divider" />

                {/* Alignment */}
                <div className="toolbar-group">
                    <button type="button" onClick={() => execCmd('justifyLeft')} title="Align Left" disabled={disabled || isHtmlMode}>
                        <AlignLeft size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('justifyCenter')} title="Align Center" disabled={disabled || isHtmlMode}>
                        <AlignCenter size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('justifyRight')} title="Align Right" disabled={disabled || isHtmlMode}>
                        <AlignRight size={15} />
                    </button>
                </div>

                <div className="toolbar-divider" />

                {/* Lists & Blocks */}
                <div className="toolbar-group">
                    <button type="button" onClick={() => execCmd('insertUnorderedList')} title="Bullet List" disabled={disabled || isHtmlMode}>
                        <List size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('insertOrderedList')} title="Numbered List" disabled={disabled || isHtmlMode}>
                        <ListOrdered size={15} />
                    </button>
                    <button type="button" onClick={insertCallout} title="Insert Callout Note" disabled={disabled || isHtmlMode}>
                        <Quote size={15} />
                    </button>
                    <button type="button" onClick={insertSampleTable} title="Insert Data Table" disabled={disabled || isHtmlMode} className="btn-table-insert">
                        <Table size={15} />
                        <span style={{ fontSize: 11, fontWeight: 700, marginLeft: 4 }}>+ Table</span>
                    </button>
                    <button type="button" onClick={() => execCmd('insertHorizontalRule')} title="Horizontal Divider" disabled={disabled || isHtmlMode}>
                        <Minus size={15} />
                    </button>
                    <button type="button" onClick={() => execCmd('removeFormat')} title="Clear Formatting" disabled={disabled || isHtmlMode}>
                        <RotateCcw size={15} />
                    </button>
                </div>

                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
                    {/* HTML / Visual Toggle */}
                    <button
                        type="button"
                        onClick={toggleHtmlView}
                        className={`btn-mode-toggle ${isHtmlMode ? 'active' : ''}`}
                        title={isHtmlMode ? 'Switch to Visual Editor' : 'Edit Raw HTML Code'}
                    >
                        {isHtmlMode ? <Eye size={14} /> : <FileCode size={14} />}
                        <span>{isHtmlMode ? 'Visual' : 'HTML'}</span>
                    </button>
                </div>
            </div>

            {/* Editor Surface */}
            {isHtmlMode ? (
                <textarea
                    className="rich-editor-source"
                    value={htmlSource}
                    onChange={handleHtmlChange}
                    placeholder="Enter raw HTML code here..."
                    disabled={disabled}
                    rows={16}
                />
            ) : (
                <div
                    ref={editorRef}
                    className="rich-editor-content"
                    contentEditable={!disabled}
                    onInput={handleInput}
                    data-placeholder={placeholder}
                    suppressContentEditableWarning
                />
            )}

            {/* Editor Footer Status */}
            <div className="rich-editor-footer">
                <span className="editor-stat">Words: <strong>{wordCount}</strong></span>
                <span className="editor-hint">
                    {isHtmlMode ? 'Editing raw HTML source' : 'Tip: Use headings, bold text, or click "+ Table" to embed structured diagnostic data.'}
                </span>
            </div>

            <style jsx>{`
                .rich-editor-wrapper {
                    border: 1px solid #dce2df;
                    border-radius: 8px;
                    overflow: hidden;
                    background: #ffffff;
                    transition: all 0.2s ease;
                }
                .rich-editor-wrapper:focus-within {
                    border-color: #185e48;
                    box-shadow: 0 0 0 3px rgba(24, 94, 72, 0.12);
                }
                .rich-editor-toolbar {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 4px;
                    padding: 8px 12px;
                    background: #f8fafc;
                    border-bottom: 1px solid #e2e8f0;
                }
                .toolbar-group {
                    display: flex;
                    align-items: center;
                    gap: 2px;
                }
                .toolbar-group button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 6px 8px;
                    border-radius: 6px;
                    border: none;
                    background: transparent;
                    color: #475569;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .toolbar-group button:hover:not(:disabled) {
                    background: #e2e8f0;
                    color: #0f172a;
                }
                .toolbar-group button:active:not(:disabled) {
                    transform: scale(0.95);
                }
                .toolbar-group button:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                }
                .btn-table-insert {
                    background: #ecfdf5 !important;
                    color: #185e48 !important;
                    border: 1px solid #a7f3d0 !important;
                    padding: 4px 10px !important;
                }
                .btn-table-insert:hover:not(:disabled) {
                    background: #d1fae5 !important;
                    color: #134e3b !important;
                }
                .toolbar-divider {
                    width: 1px;
                    height: 20px;
                    background: #cbd5e1;
                    margin: 0 4px;
                }
                .btn-mode-toggle {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 5px 10px;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 700;
                    background: #f1f5f9;
                    color: #475569;
                    border: 1px solid #cbd5e1;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .btn-mode-toggle:hover {
                    background: #e2e8f0;
                    color: #0f172a;
                }
                .btn-mode-toggle.active {
                    background: #0f172a;
                    color: #ffffff;
                    border-color: #0f172a;
                }
                .rich-editor-content {
                    min-height: 280px;
                    max-height: 520px;
                    overflow-y: auto;
                    padding: 16px 20px;
                    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    font-size: 15px;
                    line-height: 1.75;
                    color: #1e293b;
                    outline: none;
                }
                .rich-editor-content:empty:before {
                    content: attr(data-placeholder);
                    color: #94a3b8;
                    pointer-events: none;
                }
                .rich-editor-content h1 {
                    font-size: 26px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 20px 0 12px;
                    line-height: 1.3;
                }
                .rich-editor-content h2 {
                    font-size: 21px;
                    font-weight: 700;
                    color: #0f172a;
                    margin: 18px 0 10px;
                    line-height: 1.35;
                }
                .rich-editor-content h3 {
                    font-size: 18px;
                    font-weight: 700;
                    color: #1e293b;
                    margin: 14px 0 8px;
                    line-height: 1.4;
                }
                .rich-editor-content p {
                    margin: 0 0 14px;
                }
                .rich-editor-content ul, .rich-editor-content ol {
                    margin: 0 0 16px;
                    padding-left: 24px;
                }
                .rich-editor-content li {
                    margin-bottom: 6px;
                }
                .rich-editor-content blockquote {
                    margin: 16px 0;
                    padding: 14px 18px;
                    background: #ecfdf5;
                    border: 1px solid #a7f3d0;
                    border-radius: 6px;
                    color: #101f1a;
                    font-style: italic;
                }
                .rich-editor-content table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                }
                .rich-editor-content th, .rich-editor-content td {
                    border: 1px solid #cbd5e1;
                    padding: 10px 14px;
                }
                .rich-editor-content th {
                    background: #f1f5f9;
                    font-weight: 700;
                }
                .rich-editor-source {
                    width: 100%;
                    padding: 16px;
                    font-family: 'Fira Code', 'Courier New', monospace;
                    font-size: 13.5px;
                    line-height: 1.6;
                    color: #0f172a;
                    background: #fcfcfc;
                    border: none;
                    outline: none;
                    resize: vertical;
                }
                .rich-editor-footer {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 8px 16px;
                    background: #f8fafc;
                    border-top: 1px solid #e2e8f0;
                    font-size: 12px;
                    color: #64748b;
                }
                .editor-stat strong {
                    color: #0f172a;
                }
            `}</style>
        </div>
    )
}
