import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { StatusBadge } from '../components/StatusBadge'

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  const d = Math.floor(diff / 86_400_000)
  if (d >= 1) return `${d}d ago`
  if (h >= 1) return `${h}h ago`
  return 'Just now'
}

function timeLeft(iso: string) {
  const diff = new Date(iso).getTime() - Date.now()
  if (diff <= 0) return 'Expired'
  const h = Math.floor(diff / 3_600_000)
  const m = Math.floor((diff % 3_600_000) / 60_000)
  return `${h}h ${m}m left`
}

export function SellerDashboard() {
  const { shipments } = useApp()
  const navigate = useNavigate()

  const pending = shipments.filter(s => s.status === 'pending_approval')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' }}>My Shipments</h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>{shipments.length} shipments total</p>
        </div>
        <button
          onClick={() => navigate('/seller/create')}
          style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
        >
          + Create Shipment
        </button>
      </div>

      {pending.length > 0 && (
        <div style={{ background: '#fffbeb', border: '1px solid #fbbf24', borderRadius: 10, padding: '14px 18px', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, color: '#b45309', fontSize: 14, marginBottom: 8 }}>⚠ Action Required</div>
          {pending.map(s => (
            <div
              key={s.id}
              onClick={() => navigate(`/seller/shipment/${s.id}`)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '4px 0' }}
            >
              <span style={{ color: '#0f172a', fontSize: 13 }}>
                <strong>{s.id}</strong> — {s.destination} — Revised cost ₹{(s.revisedCost ?? 0).toLocaleString('en-IN')}
              </span>
              {s.approvalDeadline && (
                <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600 }}>{timeLeft(s.approvalDeadline)}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Shipment ID', 'Destination', 'Items', 'Weight', 'Estimated Cost', 'Status', 'Created'].map(h => (
                <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: 12, letterSpacing: '0.02em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shipments.map(s => (
              <tr
                key={s.id}
                onClick={() => navigate(`/seller/shipment/${s.id}`)}
                style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.1s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '')}
              >
                <td style={{ padding: '13px 16px', fontWeight: 700, color: '#2563eb' }}>{s.id}</td>
                <td style={{ padding: '13px 16px', color: '#0f172a' }}>{s.destination}</td>
                <td style={{ padding: '13px 16px', color: '#64748b', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.items}</td>
                <td style={{ padding: '13px 16px', color: '#0f172a' }}>{s.actualWeight ?? s.declaredWeight} kg</td>
                <td style={{ padding: '13px 16px', color: '#0f172a', fontWeight: 600 }}>₹{(s.revisedCost ?? s.estimatedCost).toLocaleString('en-IN')}</td>
                <td style={{ padding: '13px 16px' }}><StatusBadge status={s.status} /></td>
                <td style={{ padding: '13px 16px', color: '#94a3b8' }}>{timeAgo(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 20, padding: '14px 18px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, display: 'flex', gap: 32, fontSize: 13 }}>
        <div><span style={{ color: '#64748b' }}>Wallet Balance</span><br /><strong style={{ fontSize: 16, color: '#16a34a' }}>₹9,000</strong></div>
        <div><span style={{ color: '#64748b' }}>Shipments in transit</span><br /><strong style={{ fontSize: 16 }}>{shipments.filter(s => s.status === 'in_transit').length}</strong></div>
        <div><span style={{ color: '#64748b' }}>Delivered this month</span><br /><strong style={{ fontSize: 16 }}>{shipments.filter(s => s.status === 'delivered').length}</strong></div>
        <div><span style={{ color: '#64748b' }}>RTO / Returned</span><br /><strong style={{ fontSize: 16, color: '#dc2626' }}>{shipments.filter(s => ['rto_initiated', 'returned'].includes(s.status)).length}</strong></div>
      </div>
    </div>
  )
}
