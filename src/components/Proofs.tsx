import { useRef } from 'react'
import type { ProofFile } from '../types'

function isImage(type: string) {
  return type.startsWith('image/')
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/* ─── Upload widget (admin) ─────────────────────────────── */

interface FileUploadProps {
  files: ProofFile[]
  onChange: (files: ProofFile[]) => void
}

export function FileUpload({ files, onChange }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const added: ProofFile[] = Array.from(e.target.files ?? []).map(f => ({
      name: f.name,
      type: f.type,
      url: URL.createObjectURL(f),
      size: f.size,
    }))
    onChange([...files, ...added])
    if (inputRef.current) inputRef.current.value = ''
  }

  const remove = (name: string) => onChange(files.filter(f => f.name !== name))

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        multiple
        style={{ display: 'none' }}
        onChange={handleAdd}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: '#f8fafc', border: '1.5px dashed #cbd5e1',
          borderRadius: 7, padding: '8px 14px', cursor: 'pointer',
          fontSize: 13, color: '#475569', fontWeight: 600,
          width: '100%', justifyContent: 'center',
        }}
      >
        <span style={{ fontSize: 15 }}>📎</span> Attach files (JPG, PNG, PDF)
      </button>

      {files.length > 0 && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {files.map(f => (
            <div
              key={f.name}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '7px 10px', background: '#f8fafc',
                border: '1px solid #e2e8f0', borderRadius: 6,
              }}
            >
              {isImage(f.type) ? (
                <img src={f.url} alt="" style={{ width: 32, height: 32, borderRadius: 4, objectFit: 'cover', flexShrink: 0 }} />
              ) : (
                <span style={{ fontSize: 20, flexShrink: 0 }}>📄</span>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{fmtSize(f.size)}</div>
              </div>
              <button
                type="button"
                onClick={() => remove(f.name)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 16, padding: '0 2px', flexShrink: 0 }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── Display widget (seller) ───────────────────────────── */

interface ProofSectionProps {
  title: string
  remarks?: string
  proofs?: ProofFile[]
}

export function ProofSection({ title, remarks, proofs }: ProofSectionProps) {
  const hasContent = remarks || (proofs && proofs.length > 0)
  if (!hasContent) return null

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
        {title}
      </div>

      {remarks && (
        <div style={{ padding: '10px 14px', background: '#f8fafc', borderRadius: 7, border: '1px solid #e2e8f0', fontSize: 13, color: '#374151', lineHeight: 1.6, marginBottom: proofs?.length ? 10 : 0 }}>
          {remarks}
        </div>
      )}

      {proofs && proofs.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {proofs.map(f => (
            isImage(f.type) ? (
              <a key={f.name} href={f.url} target="_blank" rel="noopener noreferrer" title={f.name}>
                <img
                  src={f.url}
                  alt={f.name}
                  style={{ width: 100, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0', display: 'block' }}
                />
              </a>
            ) : (
              <a
                key={f.name}
                href={f.url}
                download={f.name}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  width: 100, height: 80, border: '1px solid #e2e8f0', borderRadius: 8,
                  background: '#f8fafc', textDecoration: 'none', gap: 4,
                }}
              >
                <span style={{ fontSize: 28 }}>📄</span>
                <span style={{ fontSize: 10, color: '#64748b', fontWeight: 600, textAlign: 'center', padding: '0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>{f.name}</span>
              </a>
            )
          ))}
        </div>
      )}
    </div>
  )
}
