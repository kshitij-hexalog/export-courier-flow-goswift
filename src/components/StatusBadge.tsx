import type { ShipmentStatus } from '../types'

const config: Record<ShipmentStatus, { label: string; bg: string; color: string }> = {
  created:             { label: 'Created',          bg: '#f1f5f9', color: '#475569' },
  pickup_done:         { label: 'Pickup Done',       bg: '#eff6ff', color: '#2563eb' },
  in_hub:              { label: 'In Hub',            bg: '#fef3c7', color: '#b45309' },
  pending_approval:    { label: 'Approval Pending',  bg: '#fef3c7', color: '#b45309' },
  dispatched:          { label: 'Dispatched',        bg: '#eff6ff', color: '#2563eb' },
  in_transit:          { label: 'In Transit',        bg: '#eff6ff', color: '#2563eb' },
  delivered:           { label: 'Delivered',         bg: '#dcfce7', color: '#16a34a' },
  rto_initiated:       { label: 'RTO Initiated',     bg: '#fee2e2', color: '#dc2626' },
  returned:            { label: 'Returned',          bg: '#fce7f3', color: '#9d174d' },
  manual_intervention: { label: 'Manual Review',     bg: '#ffedd5', color: '#c2410c' },
  cancelled:           { label: 'Cancelled',         bg: '#f1f5f9', color: '#64748b' },
}

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const c = config[status]
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      background: c.bg,
      color: c.color,
      whiteSpace: 'nowrap',
    }}>
      {status === 'pending_approval' && <span style={{ marginRight: 4 }}>⚠</span>}
      {c.label}
    </span>
  )
}

export function QCBadge({ status }: { status?: string }) {
  if (!status) return null
  const map: Record<string, { label: string; bg: string; color: string }> = {
    pending: { label: 'QC Pending', bg: '#fef3c7', color: '#b45309' },
    passed:  { label: 'QC Passed',  bg: '#dcfce7', color: '#16a34a' },
    failed:  { label: 'QC Failed',  bg: '#fee2e2', color: '#dc2626' },
  }
  const c = map[status] ?? map['pending']
  return (
    <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: c.bg, color: c.color }}>
      {c.label}
    </span>
  )
}
