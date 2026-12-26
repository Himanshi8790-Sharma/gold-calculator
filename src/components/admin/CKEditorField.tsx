'use client'

import { useEffect, useRef, useState } from 'react'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import {
  Alignment,
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  Table,
  TableToolbar,
  Underline,
  type Editor,
  type FileLoader,
} from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'

interface CKEditorFieldProps {
  value: string
  onChange: (html: string) => void
}

class MediaLibraryUploadAdapter {
  private loader: FileLoader
  constructor(loader: FileLoader) {
    this.loader = loader
  }

  async upload(): Promise<{ default: string }> {
    const file = await this.loader.file
    if (!file) throw new Error('No file selected for upload.')

    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/admin/media', {
      method: 'POST',
      body: formData,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.url) {
      throw new Error(data.error || 'Image upload failed.')
    }
    return { default: String(data.url) }
  }

  abort() {
    // Upload abort handled automatically by browser fetch lifecycle
  }
}

function CustomUploadAdapterPlugin(editor: Editor) {
  const fileRepo = editor.plugins.get('FileRepository')
  fileRepo.createUploadAdapter = (loader: FileLoader) =>
    new MediaLibraryUploadAdapter(loader)
}

export default function CKEditorField({ value, onChange }: CKEditorFieldProps) {
  const [mounted, setMounted] = useState(false)
  const lastHtmlRef = useRef(value)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-line bg-cream/60 text-sm text-muted">
        Loading rich text editor…
      </div>
    )
  }

  return (
    <div className="gc-ckeditor overflow-hidden rounded-xl border border-[#d8dce6] bg-white [&_.ck-editor__editable]:min-h-[340px] [&_.ck-editor__editable]:text-sm [&_.ck-editor__editable]:leading-relaxed [&_.ck-toolbar]:border-x-0 [&_.ck-toolbar]:border-t-0 [&_.ck-toolbar]:border-b [&_.ck-toolbar]:border-line [&_.ck-toolbar]:bg-cream/60">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        config={{
          // Official open-source GPLv2+ license-compatible configuration for CKEditor 5
          licenseKey: 'GPL',
          plugins: [
            Essentials,
            Paragraph,
            Heading,
            Bold,
            Italic,
            Underline,
            Alignment,
            Link,
            List,
            Indent,
            BlockQuote,
            HorizontalLine,
            Table,
            TableToolbar,
            Image,
            ImageToolbar,
            ImageCaption,
            ImageStyle,
            ImageResize,
            ImageUpload,
            ImageInsert,
            Autoformat,
            PasteFromOffice,
          ],
          extraPlugins: [CustomUploadAdapterPlugin],
          toolbar: [
            'heading',
            '|',
            'bold',
            'italic',
            'underline',
            '|',
            'alignment',
            'bulletedList',
            'numberedList',
            'outdent',
            'indent',
            '|',
            'link',
            'insertImage',
            'blockQuote',
            'insertTable',
            'horizontalLine',
            '|',
            'undo',
            'redo',
          ],
          heading: {
            options: [
              { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
              { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
              { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
              { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
            ],
          },
          image: {
            toolbar: [
              'imageTextAlternative',
              'toggleImageCaption',
              '|',
              'imageStyle:inline',
              'imageStyle:block',
              'imageStyle:side',
            ],
          },
          table: {
            contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
          },
          placeholder: 'Write your article content here…',
        }}
        onChange={(_event, editor) => {
          const data = editor.getData()
          if (data !== lastHtmlRef.current) {
            lastHtmlRef.current = data
            onChange(data)
          }
        }}
      />
    </div>
  )
}
