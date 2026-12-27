'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent, Editor, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableHeader } from '@tiptap/extension-table-header'
import { TableCell } from '@tiptap/extension-table-cell'
import CharacterCount from '@tiptap/extension-character-count'
import { Color } from '@tiptap/extension-color'
import { TextStyle } from '@tiptap/extension-text-style'
import { Highlight } from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import { Extension } from '@tiptap/core'
import Bold from '@icons-d2/react/icons/text-bold-linear'
import Italic from '@icons-d2/react/vadivam/icons/italic'
import Undo from '@icons-d2/react/vadivam/icons/undo'
import Redo from '@icons-d2/react/vadivam/icons/redo'
import AlignLeft from '@icons-d2/react/icons/align-left-linear'
import AlignCenter from '@icons-d2/react/icons/align-horizontal-center-linear'
import AlignRight from '@icons-d2/react/icons/align-right-linear'
import Type from '@icons-d2/react/vadivam/icons/type'
import Highlighter from '@icons-d2/react/vadivam/icons/highlighter'
import LayoutGrid from '@icons-d2/react/icons/widget-2-linear'
import ImageIcon from '@icons-d2/react/icons/gallery-linear'
import Minus from '@icons-d2/react/vadivam/icons/minus'
import Plus from '@icons-d2/react/vadivam/icons/plus'
import ChevronDown from '@icons-d2/react/icons/alt-arrow-down-linear'
import PaintBucket from '@icons-d2/react/vadivam/icons/paint-bucket'
import Trash2 from '@icons-d2/react/icons/trash-bin-trash-linear'
import Upload from '@icons-d2/react/icons/upload-linear'
import Link2 from '@icons-d2/react/icons/link-linear'
import X from '@icons-d2/react/icons/close-linear'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (fontSize: string) => ReturnType
      unsetFontSize: () => ReturnType
    }
  }
}

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: (attributes) => {
          if (!attributes.style) return {}
          return { style: attributes.style }
        },
      },
    }
  },
})

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute('data-background-color') || element.style.backgroundColor,
        renderHTML: (attributes) => {
          if (!attributes.backgroundColor) return {}
          return {
            'data-background-color': attributes.backgroundColor,
            style: `background-color: ${attributes.backgroundColor}`,
          }
        },
      },
    }
  },
})

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute('data-background-color') || element.style.backgroundColor,
        renderHTML: (attributes) => {
          if (!attributes.backgroundColor) return {}
          return {
            'data-background-color': attributes.backgroundColor,
            style: `background-color: ${attributes.backgroundColor}`,
          }
        },
      },
    }
  },
})

function buildImageInlineStyle(width?: string | null, align?: string | null): string {
  const w = width && String(width).trim() ? String(width).trim() : '60%'
  const a = (align || 'center').toLowerCase()
  const base = `width: ${w}; height: auto; max-width: 100%; border-radius: 6px; display: block;`
  if (a === 'left') return `${base} margin: 10px auto 10px 0;`
  if (a === 'right') return `${base} margin: 10px 0 10px auto;`
  return `${base} margin: 10px auto;`
}

function ResizableImageNodeView({ node, updateAttributes, selected, deleteNode }: NodeViewProps) {
  const imgRef = useRef<HTMLImageElement>(null)
  const [dragging, setDragging] = useState(false)

  const src = String(node.attrs.src || '')
  const alt = String(node.attrs.alt || 'Clinical image')
  const width = String(node.attrs.width || '60%')
  const align = String(node.attrs.align || 'center')

  const startResize = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const startRect = imgRef.current?.getBoundingClientRect()
    const containerEl = imgRef.current?.closest('.ProseMirror') as HTMLElement | null
    const containerWidth = containerEl?.clientWidth || 720
    if (!startRect) return

    setDragging(true)
    const startWidth = startRect.width

    const onMove = (moveEvt: MouseEvent | TouchEvent) => {
      const nextX = 'touches' in moveEvt ? moveEvt.touches[0].clientX : moveEvt.clientX
      const delta = nextX - clientX
      const nextPx = Math.max(80, Math.min(containerWidth, Math.round(startWidth + delta)))
      const pct = Math.max(15, Math.min(100, Math.round((nextPx / containerWidth) * 100)))
      updateAttributes({ width: `${pct}%` })
    }

    const onEnd = () => {
      setDragging(false)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onEnd)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onEnd)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onEnd)
  }

  const justifyClass =
    align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center'

  return (
    <NodeViewWrapper className={`my-2 flex ${justifyClass} w-full`} data-drag-handle="">
      <div
        className={`relative inline-block group max-w-full rounded-md transition-all ${
          selected || dragging ? 'ring-2 ring-[#185e48] ring-offset-2' : ''
        }`}
        style={{ width }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className="w-full h-auto block rounded-md select-none"
          draggable={false}
        />

        {/* Drag-to-resize corner handle (bottom-right) */}
        <button
          type="button"
          onMouseDown={startResize}
          onTouchStart={startResize}
          title="Drag corner to resize image"
          aria-label="Drag to resize image"
          className={`absolute bottom-1.5 right-1.5 h-5 w-5 rounded bg-[#185e48] text-white border border-white shadow cursor-nwse-resize flex items-center justify-center text-[10px] font-bold transition-opacity ${
            selected || dragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          ↘
        </button>

        {selected && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              deleteNode()
            }}
            title="Remove picture"
            aria-label="Remove picture"
            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-red-600 text-white border border-white shadow flex items-center justify-center cursor-pointer"
          >
            <X size={12} />
          </button>
        )}
      </div>
    </NodeViewWrapper>
  )
}

const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '60%',
        parseHTML: (element) =>
          element.getAttribute('data-width') ||
          element.style.width ||
          element.getAttribute('width') ||
          '60%',
        renderHTML: (attributes) => ({
          'data-width': attributes.width || '60%',
        }),
      },
      align: {
        default: 'center',
        parseHTML: (element) => {
          const explicit = element.getAttribute('data-align')
          if (explicit) return explicit
          const ml = element.style.marginLeft
          const mr = element.style.marginRight
          if (ml === 'auto' && mr === 'auto') return 'center'
          if (ml === 'auto') return 'right'
          if (mr === 'auto') return 'left'
          return 'center'
        },
        renderHTML: (attributes) => ({
          'data-align': attributes.align || 'center',
        }),
      },
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: (attributes) => ({
          style: buildImageInlineStyle(attributes.width, attributes.align),
        }),
      },
    }
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageNodeView)
  },
})

const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return { types: ['textStyle'] }
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize?.replace(/['"]+/g, ''),
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {}
              return { style: `font-size: ${attributes.fontSize}` }
            },
          },
        },
      },
    ]
  },
  addCommands() {
    return {
      setFontSize:
        (fontSize) =>
        ({ chain }) =>
          chain().setMark('textStyle', { fontSize }).run(),
      unsetFontSize:
        () =>
        ({ chain }) =>
          chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
    }
  },
})

function compressImageFileToDataUrl(file: File, maxWidth = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      reject(new Error('Please choose a PNG, JPG, WEBP, or GIF image.'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.onload = () => {
      const rawUrl = String(reader.result || '')
      if (file.type === 'image/gif' || file.size <= 160 * 1024) {
        resolve(rawUrl)
        return
      }
      const img = new window.Image()
      img.onerror = () => resolve(rawUrl)
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(rawUrl)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
        resolve(canvas.toDataURL(outType, 0.85))
      }
      img.src = rawUrl
    }
    reader.readAsDataURL(file)
  })
}

interface CatalogTipTapEditorProps {
  value: string
  onChange: (value: string) => void
  editorRef?: React.MutableRefObject<Editor | null>
}

export function CatalogTipTapEditor({
  value,
  onChange,
  editorRef,
}: CatalogTipTapEditorProps) {
  const [currentFontSize, setCurrentFontSize] = useState(16)
  const [isTableActive, setIsTableActive] = useState(false)
  const [isImageActive, setIsImageActive] = useState(false)
  const [selectedImgWidth, setSelectedImgWidth] = useState('60%')
  const [selectedImgAlign, setSelectedImgAlign] = useState<'left' | 'center' | 'right'>('center')

  const [headingMenuOpen, setHeadingMenuOpen] = useState(false)
  const [tableMenuOpen, setTableMenuOpen] = useState(false)
  const [tablePropsOpen, setTablePropsOpen] = useState(false)
  const [tableWidth, setTableWidth] = useState('')
  const [tableHeight, setTableHeight] = useState('')
  const [tableBorderWidth, setTableBorderWidth] = useState('')

  const [imageModalOpen, setImageModalOpen] = useState(false)
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [imageWidthPreset, setImageWidthPreset] = useState('60%')
  const [imageError, setImageError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const syncSelectionState = (ed: Editor) => {
    setIsTableActive(ed.isActive('table'))
    const imgActive = ed.isActive('image')
    setIsImageActive(imgActive)
    if (imgActive) {
      const attrs = ed.getAttributes('image')
      setSelectedImgWidth(String(attrs.width || '60%'))
      const a = String(attrs.align || 'center').toLowerCase()
      setSelectedImgAlign(a === 'left' || a === 'right' ? a : 'center')
    }
    const sizeStr = ed.getAttributes('textStyle').fontSize
    setCurrentFontSize(sizeStr ? parseInt(sizeStr, 10) || 16 : 16)
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      CustomTable.configure({ resizable: true }),
      TableRow,
      CustomTableHeader,
      CustomTableCell,
      CharacterCount.configure({ limit: null }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      ResizableImage,
      FontSize,
    ],
    content: value || '<p></p>',
    editorProps: {
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items
        if (!items) return false
        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile()
            if (file) {
              event.preventDefault()
              void compressImageFileToDataUrl(file)
                .then((dataUrl) => {
                  editor?.chain().focus().setImage({ src: dataUrl, width: '60%', align: 'center' } as any).run()
                })
                .catch(() => {})
              return true
            }
          }
        }
        return false
      },
      handleDrop: (_view, event) => {
        const files = event.dataTransfer?.files
        if (!files || files.length === 0) return false
        const imgFile = Array.from(files).find((f) => f.type.startsWith('image/'))
        if (!imgFile) return false
        event.preventDefault()
        void compressImageFileToDataUrl(imgFile)
          .then((dataUrl) => {
            editor?.chain().focus().setImage({ src: dataUrl, width: '60%', align: 'center' } as any).run()
          })
          .catch(() => {})
        return true
      },
    },
    onSelectionUpdate: ({ editor: ed }) => {
      syncSelectionState(ed)
    },
    onTransaction: ({ editor: ed }) => {
      syncSelectionState(ed)
      onChange(ed.getHTML())
    },
    onUpdate: ({ editor: ed }) => {
      syncSelectionState(ed)
      onChange(ed.getHTML())
    },
    onBlur: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
  })

  useEffect(() => {
    if (editorRef) editorRef.current = editor
    return () => {
      if (editorRef && editorRef.current === editor) editorRef.current = null
    }
  }, [editor, editorRef])

  useEffect(() => {
    if (editor && value !== undefined) {
      const cur = editor.getHTML()
      const target = value || '<p></p>'
      if (cur !== target && value !== cur) {
        editor.commands.setContent(target)
      }
    }
  }, [value, editor])

  const wordCount = editor ? editor.storage.characterCount.words() : 0

  const handleDecreaseFont = () => {
    if (!editor) return
    const next = Math.max(8, currentFontSize - 1)
    setCurrentFontSize(next)
    editor.chain().focus().setFontSize(`${next}px`).run()
  }

  const handleIncreaseFont = () => {
    if (!editor) return
    const next = Math.min(72, currentFontSize + 1)
    setCurrentFontSize(next)
    editor.chain().focus().setFontSize(`${next}px`).run()
  }

  const activeNodeName = () => {
    if (!editor) return 'Paragraph'
    if (editor.isActive('heading', { level: 1 })) return 'Heading 1'
    if (editor.isActive('heading', { level: 2 })) return 'Heading 2'
    if (editor.isActive('heading', { level: 3 })) return 'Heading 3'
    return 'Paragraph'
  }

  const openTableProps = () => {
    if (!editor) return
    const attrs = editor.getAttributes('table')
    const style = String(attrs?.style || '')
    const widthMatch = style.match(/width:\s*([^;]+)/)
    const heightMatch = style.match(/height:\s*([^;]+)/)
    const borderMatch = style.match(/border-width:\s*([^;]+)/)
    setTableWidth(widthMatch ? widthMatch[1].trim() : '')
    setTableHeight(heightMatch ? heightMatch[1].trim() : '')
    setTableBorderWidth(borderMatch ? borderMatch[1].trim() : '')
    setTablePropsOpen(true)
    setTableMenuOpen(false)
  }

  const applyTableProps = () => {
    if (!editor) return
    let w = tableWidth.trim()
    let h = tableHeight.trim()
    let b = tableBorderWidth.trim()

    if (h) {
      const hVal = parseInt(h, 10)
      if (isNaN(hVal)) h = ''
      else h = `${Math.min(800, Math.max(20, hVal))}px`
    }
    if (w) {
      const wVal = parseInt(w, 10)
      if (isNaN(wVal)) w = ''
      else if (w.endsWith('%')) w = `${Math.min(100, Math.max(10, wVal))}%`
      else w = wVal > 1200 ? '100%' : `${Math.max(50, wVal)}px`
    }
    if (b) {
      const bVal = parseInt(b, 10)
      b = isNaN(bVal) ? '' : `${Math.min(20, Math.max(0, bVal))}px`
    }

    let styleStr = ''
    if (w) styleStr += `width: ${w}; `
    if (h) styleStr += `height: ${h}; `
    if (b) styleStr += `border-width: ${b}; `

    editor.chain().focus().updateAttributes('table', { style: styleStr.trim() }).run()
    onChange(editor.getHTML())
    setTablePropsOpen(false)
  }

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !editor) return
    setImageError('')
    try {
      const dataUrl = await compressImageFileToDataUrl(file)
      editor
        .chain()
        .focus()
        .setImage({ src: dataUrl, width: imageWidthPreset, align: 'center' } as any)
        .run()
      setImageModalOpen(false)
    } catch (err: any) {
      setImageError(err?.message || 'Could not load image file.')
    }
  }

  const handleInsertImageUrl = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editor) return
    const trimmed = imageUrlInput.trim()
    if (!trimmed) {
      setImageError('Please enter an image URL or upload a file.')
      return
    }
    if (/^(javascript|vbscript):/i.test(trimmed)) {
      setImageError('Invalid image URL scheme.')
      return
    }
    editor
      .chain()
      .focus()
      .setImage({ src: trimmed, width: imageWidthPreset, align: 'center' } as any)
      .run()
    setImageUrlInput('')
    setImageError('')
    setImageModalOpen(false)
  }

  const updateSelectedImage = (patch: { width?: string; align?: 'left' | 'center' | 'right' }) => {
    if (!editor) return
    if (patch.width) setSelectedImgWidth(patch.width)
    if (patch.align) setSelectedImgAlign(patch.align)
    editor.chain().focus().updateAttributes('image', patch).run()
  }

  const parsedPercent = (() => {
    const num = parseInt(selectedImgWidth, 10)
    if (isNaN(num)) return 60
    return Math.min(100, Math.max(15, num))
  })()

  return (
    <div
      className="flex flex-col w-full bg-white rounded-xl border border-[#e5e8e6] overflow-hidden"
      style={{ minHeight: '420px' }}
    >
      {/* Hidden native image picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleImageFileSelect}
        className="hidden"
      />

      {/* LIS-Style Fixed Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-[#f4f6f5] border-b border-[#e5e8e6] relative">
        {/* 1. History Controls */}
        <div className="flex items-center gap-0.5 border-r border-[#e5e8e6] pr-2 mr-0.5">
          <button
            type="button"
            onClick={() => editor?.chain().focus().undo().run()}
            disabled={!editor || !editor.can().undo()}
            title="Undo"
            className="p-1.5 rounded hover:bg-white disabled:opacity-40 text-[#101f1a] cursor-pointer"
          >
            <Undo size={15} />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().redo().run()}
            disabled={!editor || !editor.can().redo()}
            title="Redo"
            className="p-1.5 rounded hover:bg-white disabled:opacity-40 text-[#101f1a] cursor-pointer"
          >
            <Redo size={15} />
          </button>
        </div>

        {/* 2. Node Formatting Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setHeadingMenuOpen((p) => !p)
              setTableMenuOpen(false)
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white border border-[#e5e8e6] text-xs font-semibold text-[#101f1a] hover:bg-[#fbfbfa] cursor-pointer"
          >
            <span>{activeNodeName()}</span>
            <ChevronDown size={12} />
          </button>
          {headingMenuOpen && editor && (
            <div className="absolute left-0 top-full mt-1 z-30 w-40 bg-white rounded-lg border border-[#e5e8e6] shadow-lg py-1">
              {[
                { label: 'Paragraph', act: () => editor.chain().focus().setParagraph().run() },
                { label: 'Heading 1', act: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
                { label: 'Heading 2', act: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
                { label: 'Heading 3', act: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    item.act()
                    setHeadingMenuOpen(false)
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs font-medium text-[#101f1a] hover:bg-[#ecfdf5] hover:text-[#185e48] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3. Font-Size Stepper Control */}
        <div className="flex items-center bg-white border border-[#e5e8e6] rounded overflow-hidden">
          <button
            type="button"
            onClick={handleDecreaseFont}
            title="Decrease font size"
            className="px-2 py-1.5 hover:bg-[#f4f6f5] text-[#101f1a] cursor-pointer"
          >
            <Minus size={12} />
          </button>
          <span className="text-xs font-semibold px-2 text-[#101f1a] min-w-[38px] text-center">
            {currentFontSize}px
          </span>
          <button
            type="button"
            onClick={handleIncreaseFont}
            title="Increase font size"
            className="px-2 py-1.5 hover:bg-[#f4f6f5] text-[#101f1a] cursor-pointer"
          >
            <Plus size={12} />
          </button>
        </div>

        {/* 4. Bold / Italic */}
        <div className="flex items-center gap-0.5 border-l border-[#e5e8e6] pl-2">
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            title="Bold"
            className={`p-1.5 rounded cursor-pointer ${
              editor?.isActive('bold')
                ? 'bg-[#ecfdf5] text-[#185e48] border border-[#185e48]/30'
                : 'text-[#101f1a] hover:bg-white'
            }`}
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            title="Italic"
            className={`p-1.5 rounded cursor-pointer ${
              editor?.isActive('italic')
                ? 'bg-[#ecfdf5] text-[#185e48] border border-[#185e48]/30'
                : 'text-[#101f1a] hover:bg-white'
            }`}
          >
            <Italic size={15} />
          </button>
        </div>

        {/* 5. Text Color / Highlight / Cell Fill */}
        <div className="flex items-center gap-1 border-l border-[#e5e8e6] pl-2">
          <div className="relative inline-flex" title="Text Color">
            <input
              type="color"
              aria-label="Text Color"
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              onChange={(e) => editor?.chain().focus().setColor(e.target.value).run()}
              value={editor?.getAttributes('textStyle').color || '#000000'}
            />
            <span className="p-1.5 rounded hover:bg-white text-[#101f1a] flex flex-col items-center">
              <Type size={14} />
              <span
                className="w-4 h-[3px] rounded-full mt-0.5"
                style={{ backgroundColor: editor?.getAttributes('textStyle').color || '#000000' }}
              />
            </span>
          </div>

          <div className="relative inline-flex" title="Highlight Color">
            <input
              type="color"
              aria-label="Highlight Color"
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              onChange={(e) => editor?.chain().focus().toggleHighlight({ color: e.target.value }).run()}
              value={editor?.getAttributes('highlight').color || '#ffff00'}
            />
            <span className="p-1.5 rounded hover:bg-white text-[#101f1a] flex flex-col items-center">
              <Highlighter size={14} />
              <span
                className="w-4 h-[3px] rounded-full mt-0.5"
                style={{
                  backgroundColor: editor?.getAttributes('highlight').color || '#facc15',
                }}
              />
            </span>
          </div>

          <div className="relative inline-flex" title="Table Cell Fill">
            <input
              type="color"
              aria-label="Cell Background Color"
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              onChange={(e) =>
                editor?.chain().focus().setCellAttribute('backgroundColor', e.target.value).run()
              }
              value="#ffffff"
            />
            <span className="p-1.5 rounded hover:bg-white text-[#101f1a] flex flex-col items-center">
              <PaintBucket size={14} />
              <span className="w-4 h-[3px] rounded-full mt-0.5 bg-[#cbd5e1]" />
            </span>
          </div>
        </div>

        {/* 6. Alignment */}
        <div className="flex items-center gap-0.5 border-l border-[#e5e8e6] pl-2">
          <button
            type="button"
            onClick={() => editor?.chain().focus().setTextAlign('left').run()}
            title="Align Left"
            className={`p-1.5 rounded cursor-pointer ${
              editor?.isActive({ textAlign: 'left' })
                ? 'bg-[#ecfdf5] text-[#185e48]'
                : 'text-[#101f1a] hover:bg-white'
            }`}
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().setTextAlign('center').run()}
            title="Align Center"
            className={`p-1.5 rounded cursor-pointer ${
              editor?.isActive({ textAlign: 'center' })
                ? 'bg-[#ecfdf5] text-[#185e48]'
                : 'text-[#101f1a] hover:bg-white'
            }`}
          >
            <AlignCenter size={15} />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().setTextAlign('right').run()}
            title="Align Right"
            className={`p-1.5 rounded cursor-pointer ${
              editor?.isActive({ textAlign: 'right' })
                ? 'bg-[#ecfdf5] text-[#185e48]'
                : 'text-[#101f1a] hover:bg-white'
            }`}
          >
            <AlignRight size={15} />
          </button>
        </div>

        {/* 7. Table & Picture Insert Triggers */}
        <div className="flex items-center gap-1.5 border-l border-[#e5e8e6] pl-2">
          <button
            type="button"
            onClick={() =>
              editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
            title="Insert Table"
            className="h-8 px-2.5 rounded border border-[#e5e8e6] bg-white hover:bg-[#fbfbfa] text-[#101f1a] inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
          >
            <LayoutGrid size={14} />
            <span>Table</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setImageError('')
              setImageModalOpen(true)
            }}
            title="Add / Upload Picture"
            className="h-8 px-2.5 rounded border border-[#185e48]/35 bg-[#ecfdf5] hover:bg-[#d1fae5] text-[#185e48] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <ImageIcon size={14} />
            <span>+ Picture</span>
          </button>
        </div>

        {/* Table Overflow Actions Menu */}
        {isTableActive && editor && (
          <div className="relative flex items-center gap-1.5 border-l border-[#e5e8e6] pl-2">
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="h-7 px-2 rounded bg-[#ecfdf5] border border-[#185e48]/30 text-[11px] font-bold text-[#185e48] cursor-pointer"
            >
              + Row
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteRow().run()}
              className="h-7 px-2 rounded bg-red-50 border border-red-200 text-[11px] font-bold text-red-700 cursor-pointer"
            >
              - Row
            </button>
            <button
              type="button"
              onClick={() => setTableMenuOpen((p) => !p)}
              className="h-7 px-2 rounded bg-white border border-[#e5e8e6] text-[11px] font-semibold text-[#101f1a] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>More</span>
              <ChevronDown size={11} />
            </button>
            {tableMenuOpen && (
              <div className="absolute right-0 top-full mt-1 z-30 w-44 bg-white rounded-lg border border-[#e5e8e6] shadow-lg py-1 text-xs">
                {[
                  { label: 'Add Column Before', fn: () => editor.chain().focus().addColumnBefore().run() },
                  { label: 'Add Column After', fn: () => editor.chain().focus().addColumnAfter().run() },
                  { label: 'Delete Column', fn: () => editor.chain().focus().deleteColumn().run() },
                  { label: 'Add Row Before', fn: () => editor.chain().focus().addRowBefore().run() },
                  { label: 'Table Properties...', fn: openTableProps },
                  { label: 'Delete Table', fn: () => editor.chain().focus().deleteTable().run() },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      opt.fn()
                      setTableMenuOpen(false)
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#f4f6f5] text-[#101f1a] cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Image Adjust Bar (Shows whenever an inserted picture is selected) */}
      {isImageActive && editor && (
        <div className="px-3 py-2 bg-[#ecfdf5] border-b border-[#185e48]/25 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#185e48] inline-flex items-center gap-1">
              <ImageIcon size={13} />
              <span>Adjust Picture:</span>
            </span>

            {/* Quick Width Presets */}
            <div className="inline-flex items-center gap-1">
              {['25%', '50%', '75%', '100%'].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => updateSelectedImage({ width: pct })}
                  className={`h-7 px-2 rounded border text-[11px] font-bold cursor-pointer ${
                    selectedImgWidth === pct
                      ? 'bg-[#185e48] text-white border-[#185e48]'
                      : 'bg-white text-[#101f1a] border-[#e5e8e6]'
                  }`}
                >
                  {pct}
                </button>
              ))}
            </div>

            {/* Smooth Size Slider */}
            <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded border border-[#e5e8e6]">
              <input
                type="range"
                min={15}
                max={100}
                step={5}
                value={parsedPercent}
                onChange={(e) => updateSelectedImage({ width: `${e.target.value}%` })}
                aria-label="Adjust image size"
                className="w-24 sm:w-32 accent-[#185e48] cursor-pointer"
              />
              <span className="font-mono font-bold text-[11px] text-[#101f1a] min-w-[36px]">
                {parsedPercent}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(['left', 'center', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => updateSelectedImage({ align: pos })}
                className={`h-7 px-2.5 rounded border text-[11px] font-semibold capitalize cursor-pointer ${
                  selectedImgAlign === pos
                    ? 'bg-[#185e48] text-white border-[#185e48]'
                    : 'bg-white text-[#101f1a] border-[#e5e8e6]'
                }`}
              >
                {pos}
              </button>
            ))}

            <button
              type="button"
              onClick={() => editor.chain().focus().deleteSelection().run()}
              className="h-7 px-2 rounded border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
              title="Delete selected picture"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Editor Canvas Area */}
      <div className="flex-1 overflow-y-auto bg-[#fbfbfa] p-3 sm:p-4 max-h-[55vh] min-h-[280px]">
        <div className="mx-auto w-full max-w-4xl bg-white rounded-lg border border-[#e5e8e6] p-4 min-h-[260px]">
          <EditorContent
            editor={editor}
            className="prose prose-sm max-w-none focus:outline-none
              [&_.ProseMirror]:min-h-[230px] [&_.ProseMirror]:outline-none
              [&_.ProseMirror_p]:my-1.5
              [&_.ProseMirror_table]:border-collapse [&_.ProseMirror_table]:w-full [&_.ProseMirror_table]:my-3
              [&_.ProseMirror_td]:border [&_.ProseMirror_td]:border-[#cbd5e1] [&_.ProseMirror_td]:p-2 [&_.ProseMirror_td]:relative
              [&_.ProseMirror_th]:border [&_.ProseMirror_th]:border-[#cbd5e1] [&_.ProseMirror_th]:p-2 [&_.ProseMirror_th]:bg-[#f1f5f9] [&_.ProseMirror_th]:font-bold [&_.ProseMirror_th]:relative
              [&_.selectedCell::after]:absolute [&_.selectedCell::after]:inset-0 [&_.selectedCell::after]:bg-[#185e48]/15 [&_.selectedCell::after]:pointer-events-none [&_.selectedCell::after]:content-['']"
          />
        </div>
      </div>

      {/* Editor Footer */}
      <div className="px-4 py-2 bg-white border-t border-[#e5e8e6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52635d]">
        <span>
          <strong className="text-[#101f1a]">{wordCount}</strong>{' '}
          {wordCount === 1 ? 'word' : 'words'}
        </span>
        <span>
          Tip: Click <strong>+ Picture</strong> or paste/drop an image directly, then click any picture to resize or align it.
        </span>
      </div>

      {/* Picture Insert Modal (Upload from Device OR Image URL) */}
      {imageModalOpen && (
        <div
          className="fixed inset-0 z-[130] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setImageModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl border border-[#e5e8e6] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#e5e8e6] flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#101f1a] flex items-center gap-2">
                <ImageIcon size={16} color="#185e48" />
                <span>Add Clinical Picture / Diagram</span>
              </h4>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="h-7 w-7 rounded-full flex items-center justify-center bg-[#f4f6f5] text-[#52635d] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {imageError && (
                <div className="p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700">
                  {imageError}
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#52635d] block mb-1.5">
                  Initial Display Size
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['25%', '50%', '75%', '100%'].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setImageWidthPreset(pct)}
                      className={`h-8 rounded-lg border text-xs font-bold cursor-pointer ${
                        imageWidthPreset === pct
                          ? 'bg-[#185e48] text-white border-[#185e48]'
                          : 'bg-[#fbfbfa] text-[#101f1a] border-[#e5e8e6]'
                      }`}
                    >
                      {pct}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-5 px-4 rounded-xl border-2 border-dashed border-[#185e48]/40 bg-[#ecfdf5]/50 hover:bg-[#ecfdf5] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Upload size={22} color="#185e48" />
                <span className="text-xs font-bold text-[#185e48]">Upload Picture from Computer</span>
                <span className="text-[11px] text-[#52635d]">PNG, JPG, WEBP or GIF (auto-optimized for PDF print)</span>
              </button>

              <div className="flex items-center gap-2 text-[11px] text-[#52635d]">
                <div className="flex-1 h-px bg-[#e5e8e6]" />
                <span>OR INSERT BY IMAGE URL</span>
                <div className="flex-1 h-px bg-[#e5e8e6]" />
              </div>

              <form onSubmit={handleInsertImageUrl} className="flex gap-2">
                <div className="relative flex-1">
                  <Link2
                    size={14}
                    color="#52635d"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="https://example.com/diagram.png"
                    className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#e5e8e6] bg-[#fbfbfa] text-xs text-[#101f1a]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg bg-[#185e48] text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Insert
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Table Properties Modal */}
      {tablePropsOpen && (
        <div
          className="fixed inset-0 z-[130] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setTablePropsOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-xl border border-[#e5e8e6] shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-sm font-bold text-[#101f1a]">Table Properties</h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#52635d] block mb-1">Width</label>
                <input
                  type="text"
                  value={tableWidth}
                  onChange={(e) => setTableWidth(e.target.value)}
                  placeholder="e.g. 100% or 400px"
                  className="w-full h-9 px-3 rounded-lg border border-[#e5e8e6] text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#52635d] block mb-1">Height</label>
                <input
                  type="text"
                  value={tableHeight}
                  onChange={(e) => setTableHeight(e.target.value)}
                  placeholder="e.g. 200px"
                  className="w-full h-9 px-3 rounded-lg border border-[#e5e8e6] text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#52635d] block mb-1">Border Width</label>
                <input
                  type="text"
                  value={tableBorderWidth}
                  onChange={(e) => setTableBorderWidth(e.target.value)}
                  placeholder="e.g. 2px"
                  className="w-full h-9 px-3 rounded-lg border border-[#e5e8e6] text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTablePropsOpen(false)}
                className="h-8 px-3 rounded-lg border border-[#e5e8e6] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyTableProps}
                className="h-8 px-4 rounded-lg bg-[#185e48] text-white text-xs font-semibold cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
