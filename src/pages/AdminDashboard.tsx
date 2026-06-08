import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { StatusBadge, QCBadge } from '../components/StatusBadge'

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  const d = Math.floor(diff / 86_400_000)
  if (d >= 1) return `${d}d ago`
  if (h >= 1) return `${h}h ago`
  return 'Just now'
}

export function AdminDashboard() {
  const { shipments } = useApp()
  const navigate = useNavigate()

  const needsAction = shipments.filter(s =>
    (s.status === 'in_hub' && s.qcStatus === 'pending') ||
    (s.status === 'in_hub' && s.qcStatus === 'passed') ||
    s.status === 'dispatched'
  )

  const stats = [
    { label: 'Total Shipments', value: shipments.length, color: '#2563eb' },
    { label: 'In Hub (Action Needed)', value: shipments.filter(s => s.status === 'in_hub').length, color: '#b45309' },
    { label: 'Pending Approval', value: shipments.filter(s => s.status === 'pending_approval').length, color: '#d97706' },
    { label: 'In Transit', value: shipments.filter(s => s.status === 'in_transit').length, color: '#2563eb' },
    { label: 'Delivered', value: shipments.filter(s => s.status === 'delivered').length, color: '#16a34a' },
    { label: 'RTO / Returned', value: shipments.filter(s => ['rto_initiated', 'returned'].includes(s.status)).length, color: '#dc2626' },
  ]

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Operations Dashboard</h1>
        <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>Hexalog Hub Management</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Action needed */}
      {needsAction.length > 0 && (
        <div style={{ background: '#fffbeb', border: '1px solid #fbbf24', borderRadius: 10, padding: '14px 18px', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, color: '#b45309', fontSize: 14, marginBottom: 8 }}>🔔 Shipments Needing Attention</div>
          {needsAction.map(s => (
            <div
              key={s.id}
              onClick={() => navigate(`/admin/shipment/${s.id}`)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '5px 0', borderBottom: '1px solid #fde68a' }}
            >
              <span style={{ color: '#0f172a', fontSize: 13 }}>
                <strong>{s.id}</strong> — {s.seller} → {s.destination}
              </span>
              <span style={{ fontSize: 12 }}>
                {s.status === 'in_hub' && s.qcStatus === 'pending' && <span style={{ color: '#dc2626', fontWeight: 600 }}>QC Pending</span>}
                {s.status === 'in_hub' && s.qcStatus === 'passed' && <span style={{ color: '#b45309', fontWeight: 600 }}>Awaiting Dimensions Update</span>}
                {s.status === 'dispatched' && <span style={{ color: '#2563eb', fontWeight: 600 }}>Customs Update Needed</span>}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* All Shipments Table */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, fontSize: 14 }}>All Shipments</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['ID', 'Seller', 'Route', 'Items', 'Weight', 'Status', 'QC', 'Cost', 'Created'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: 11, letterSpacing: '0.03em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shipments.map(s => (
              <tr
                key={s.id}
                onClick={() => navigate(`/admin/shipment/${s.id}`)}
                style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = '')}
              >
                <td style={{ padding: '12px 16px', fontWeight: 700, color: '#2563eb' }}>{s.id}</td>
                <td style={{ padding: '12px 16px', color: '#0f172a' }}>{s.seller}</td>
                <td style={{ padding: '12px 16px', color: '#64748b', fontSize: 12 }}>{s.origin.split(',')[0]} → {s.destination.split(',')[0]}</td>
                <td style={{ padding: '12px 16px', color: '#64748b', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.items}</td>
                <td style={{ padding: '12px 16px', color: '#0f172a' }}>{s.actualWeight ?? s.declaredWeight} kg</td>
                <td style={{ padding: '12px 16px' }}><StatusBadge status={s.status} /></td>
                <td style={{ padding: '12px 16px' }}><QCBadge status={s.qcStatus} /></td>
                <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>₹{(s.revisedCost ?? s.estimatedCost).toLocaleString('en-IN')}</td>
                <td style={{ padding: '12px 16px', color: '#94a3b8' }}>{timeAgo(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
