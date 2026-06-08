import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { NodeData, FlowNodeType } from '../data/flowData'

interface NodeConfig {
  bg: string
  border: string
  badge: string
  badgeText: string
  icon: string
}

const typeConfig: Record<FlowNodeType, NodeConfig> = {
  process:  { bg: '#ffffff', border: '#3b82f6', badge: '#eff6ff', badgeText: '#1d4ed8', icon: '⚙️' },
  decision: { bg: '#fffbeb', border: '#f59e0b', badge: '#fef3c7', badgeText: '#92400e', icon: '🔀' },
  success:  { bg: '#f0fdf4', border: '#16a34a', badge: '#dcfce7', badgeText: '#166534', icon: '✅' },
  rto:      { bg: '#fef2f2', border: '#ef4444', badge: '#fee2e2', badgeText: '#991b1b', icon: '↩️' },
  manual:   { bg: '#fff7ed', border: '#f97316', badge: '#ffedd5', badgeText: '#9a3412', icon: '🛠️' },
}

const nodeStyle = (cfg: NodeConfig, selected: boolean): React.CSSProperties => ({
  background: cfg.bg,
  border: `2px solid ${selected ? '#6366f1' : cfg.border}`,
  borderRadius: 10,
  padding: '10px 14px',
  minWidth: 210,
  maxWidth: 210,
  boxShadow: selected
    ? '0 0 0 3px rgba(99,102,241,0.25), 0 4px 16px rgba(0,0,0,0.12)'
    : '0 2px 8px rgba(0,0,0,0.08)',
  cursor: 'pointer',
  transition: 'box-shadow 0.15s, border-color 0.15s',
  fontFamily: 'system-ui, -apple-system, sans-serif',
})

export const ShipmentNode = memo(({ data: rawData, selected }: NodeProps) => {
  const data = rawData as NodeData
  const cfg = typeConfig[data.nodeType]
  return (
    <div style={nodeStyle(cfg, selected)}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: cfg.border, width: 8, height: 8, border: '2px solid #fff' }}
      />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {data.actor}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', lineHeight: 1.35 }}>
            {data.title}
          </div>
        </div>
        <span style={{ fontSize: 18, flexShrink: 0, marginTop: 2 }}>{cfg.icon}</span>
      </div>
      <Handle
        id="source-bottom"
        type="source"
        position={Position.Bottom}
        style={{ background: cfg.border, width: 8, height: 8, border: '2px solid #fff' }}
      />
    </div>
  )
})

export const DecisionNode = memo(({ data: rawData, selected }: NodeProps) => {
  const data = rawData as NodeData
  const cfg = typeConfig[data.nodeType]
  return (
    <div style={nodeStyle(cfg, selected)}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: cfg.border, width: 8, height: 8, border: '2px solid #fff' }}
      />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {data.actor}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', lineHeight: 1.35 }}>
            {data.title}
          </div>
        </div>
        <span style={{ fontSize: 18, flexShrink: 0, marginTop: 2 }}>{cfg.icon}</span>
      </div>
      <div style={{
        marginTop: 7,
        fontSize: 10,
        color: cfg.badgeText,
        background: cfg.badge,
        borderRadius: 4,
        padding: '2px 7px',
        display: 'inline-block',
        fontWeight: 700,
        letterSpacing: '0.04em',
      }}>
        DECISION POINT
      </div>
      <Handle
        id="source-bottom"
        type="source"
        position={Position.Bottom}
        style={{ background: cfg.border, width: 8, height: 8, border: '2px solid #fff' }}
      />
      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        style={{ background: cfg.border, width: 8, height: 8, border: '2px solid #fff' }}
      />
    </div>
  )
})
