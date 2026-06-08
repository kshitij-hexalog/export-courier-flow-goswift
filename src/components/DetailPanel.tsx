import type { FlowNodeType, NodeData } from '../data/flowData'

interface TypeConfig {
  label: string
  color: string
  bg: string
}

const typeConfig: Record<FlowNodeType, TypeConfig> = {
  process:  { label: 'Process Step',           color: '#3b82f6', bg: '#eff6ff' },
  decision: { label: 'Decision Point',          color: '#f59e0b', bg: '#fffbeb' },
  success:  { label: 'Terminal — Success',      color: '#16a34a', bg: '#f0fdf4' },
  rto:      { label: 'Return to Origin (RTO)',  color: '#ef4444', bg: '#fef2f2' },
  manual:   { label: 'Manual Intervention',     color: '#f97316', bg: '#fff7ed' },
}

interface Props {
  data: NodeData | null
  onClose: () => void
}

export function DetailPanel({ data, onClose }: Props) {
  if (!data) return null
  const cfg = typeConfig[data.nodeType]

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 999,
          background: 'transparent',
        }}
      />
      {/* Panel */}
      <div style={{
        position: 'fixed',
        top: 0,
        right: 0,
        width: 360,
        height: '100vh',
        background: '#fff',
        boxShadow: '-4px 0 32px rgba(0,0,0,0.14)',
        zIndex: 1000,
        overflowY: 'auto',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid #e5e7eb',
          background: cfg.bg,
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: 10,
                fontWeight: 700,
                color: cfg.color,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 6,
              }}>
                {cfg.label}
              </div>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>
                {data.title}
              </h2>
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(0,0,0,0.06)',
                border: 'none',
                cursor: 'pointer',
                fontSize: 16,
                color: '#6b7280',
                width: 28,
                height: 28,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              ✕
            </button>
          </div>
          <div style={{
            marginTop: 10,
            display: 'inline-flex',
            alignItems: 'center',
            background: 'rgba(0,0,0,0.07)',
            borderRadius: 6,
            padding: '3px 10px',
            fontSize: 12,
            color: '#374151',
            fontWeight: 600,
            gap: 4,
          }}>
            <span style={{ color: '#9ca3af' }}>Actor</span>
            <span style={{ color: '#d1d5db' }}>·</span>
            {data.actor}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px', flex: 1 }}>
          <p style={{ margin: '0 0 24px', fontSize: 14, color: '#374151', lineHeight: 1.65 }}>
            {data.description}
          </p>

          <div style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#9ca3af',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: 12,
          }}>
            Details
          </div>

          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {data.details.map((detail, i) => (
              <li
                key={i}
                style={{
                  display: 'flex',
                  gap: 10,
                  padding: '9px 0',
                  borderBottom: i < data.details.length - 1 ? '1px solid #f3f4f6' : 'none',
                  fontSize: 13,
                  color: '#374151',
                  lineHeight: 1.55,
                }}
              >
                <span style={{ color: cfg.color, flexShrink: 0, fontWeight: 700, marginTop: 1 }}>›</span>
                {detail}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
