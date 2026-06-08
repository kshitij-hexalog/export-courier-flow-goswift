import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { StatusBadge } from '../components/StatusBadge'
import { ProofSection } from '../components/Proofs'

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function timeLeft(iso: string) {
  const diff = new Date(iso).getTime() - Date.now()
  if (diff <= 0) return 'Expired'
  const h = Math.floor(diff / 3_600_000)
  const m = Math.floor((diff % 3_600_000) / 60_000)
  return `${h}h ${m}m remaining`
}

export function SellerShipmentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getShipment, sellerDecide } = useApp()
  const [confirming, setConfirming] = useState<'accept' | 'reject' | null>(null)
  const [done, setDone] = useState(false)

  const s = getShipment(id ?? '')
  if (!s) return <div style={{ padding: 40, color: '#64748b' }}>Shipment not found.</div>

  const delta = (s.revisedCost ?? s.estimatedCost) - s.estimatedCost
  const hasPendingApproval = s.status === 'pending_approval'

  const handleDecide = (accept: boolean) => {
    sellerDecide(s.id, accept)
    setConfirming(null)
    setDone(true)
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/seller')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 14 }}>← Back</button>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0f172a' }}>{s.id}</h1>
          <StatusBadge status={s.status} />
        </div>
      </div>

      {/* Post-decision confirmation */}
      {done && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '14px 18px', marginBottom: 20, color: '#16a34a', fontWeight: 600, fontSize: 14 }}>
          ✓ Your decision has been recorded. The shipment status has been updated.
        </div>
      )}

      {/* Approval Banner */}
      {hasPendingApproval && !done && (
        <div style={{ background: '#fff', border: '2px solid #f59e0b', borderRadius: 12, padding: '20px 24px', marginBottom: 24, boxShadow: '0 2px 12px rgba(245,158,11,0.15)' }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#b45309', marginBottom: 4 }}>⚠ Action Required — Revised Dimensions</div>
          <div style={{ color: '#64748b', fontSize: 13, marginBottom: 20 }}>
            The origin hub has updated the dimensions of your shipment. Please review and accept or reject within {s.approvalDeadline ? timeLeft(s.approvalDeadline) : '48 hours'}.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[
              ['', 'Original (Declared)', 'Revised (Hub Measured)'],
              ['Weight', `${s.declaredWeight} kg`, `${s.actualWeight} kg`],
              ['Length', `${s.declaredDimensions.length} cm`, `${s.actualDimensions?.length} cm`],
              ['Width', `${s.declaredDimensions.width} cm`, `${s.actualDimensions?.width} cm`],
              ['Height', `${s.declaredDimensions.height} cm`, `${s.actualDimensions?.height} cm`],
            ].map((row, i) => (
              row.map((cell, j) => (
                <div key={`${i}-${j}`} style={{
                  padding: j === 0 ? 0 : '10px 14px',
                  background: j === 2 ? '#fef9c3' : j === 1 ? '#f8fafc' : 'transparent',
                  borderRadius: 6,
                  fontSize: i === 0 ? 11 : 13,
                  fontWeight: i === 0 ? 700 : j === 0 ? 600 : 400,
                  color: i === 0 ? '#94a3b8' : j === 2 ? '#b45309' : '#0f172a',
                  letterSpacing: i === 0 ? '0.03em' : 0,
                  display: 'flex',
                  alignItems: 'center',
                }}>
                  {cell}
                </div>
              ))
            ))}
          </div>

          <div style={{ padding: '14px 18px', background: '#fffbeb', borderRadius: 8, border: '1px solid #fde68a', display: 'flex', gap: 32, marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 11, color: '#92400e', fontWeight: 700, marginBottom: 4 }}>ORIGINAL COST</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a' }}>₹{s.estimatedCost.toLocaleString('en-IN')}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: 20 }}>→</div>
            <div>
              <div style={{ fontSize: 11, color: '#92400e', fontWeight: 700, marginBottom: 4 }}>REVISED COST</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#b45309' }}>₹{(s.revisedCost ?? 0).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#92400e', fontWeight: 700, marginBottom: 4 }}>ADDITIONAL CHARGE</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: delta > 0 ? '#dc2626' : '#16a34a' }}>
                {delta > 0 ? '+' : ''}₹{Math.abs(delta).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={() => setConfirming('accept')}
              style={{ flex: 1, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 20px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              Accept revised cost (+₹{Math.abs(delta).toLocaleString('en-IN')})
            </button>
            <button
              onClick={() => setConfirming('reject')}
              style={{ flex: 1, background: '#fff', color: '#dc2626', border: '1.5px solid #dc2626', borderRadius: 8, padding: '12px 20px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
            >
              Reject — return shipment
            </button>
          </div>
        </div>
      )}

      {/* Confirm modal */}
      {confirming && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            {confirming === 'accept' ? (
              <>
                <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700 }}>Confirm Acceptance</h2>
                <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 20px' }}>
                  ₹{Math.abs(delta).toLocaleString('en-IN')} will be deducted from your wallet. Your shipment will proceed to dispatch.
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => handleDecide(true)} style={{ flex: 1, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Confirm & Pay</button>
                  <button onClick={() => setConfirming(null)} style={{ flex: 1, background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700 }}>Confirm Rejection</h2>
                <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 8px' }}>
                  Your shipment will be returned to you. First-mile and RTO costs (₹550) will be deducted.
                </p>
                <p style={{ color: '#dc2626', fontSize: 13, fontWeight: 600, margin: '0 0 20px' }}>This action cannot be undone.</p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => handleDecide(false)} style={{ flex: 1, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Reject & Return</button>
                  <button onClick={() => setConfirming(null)} style={{ flex: 1, background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Shipment Info */}
        <div>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 24, marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Shipment Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
              {[
                ['Origin', s.origin],
                ['Destination', s.destination],
                ['Items', s.items],
                ['Shipping Mode', s.shippingMode.charAt(0).toUpperCase() + s.shippingMode.slice(1)],
                ['Declared Weight', `${s.declaredWeight} kg`],
                ['Declared Dimensions', `${s.declaredDimensions.length}×${s.declaredDimensions.width}×${s.declaredDimensions.height} cm`],
                ...(s.actualWeight ? [['Actual Weight', `${s.actualWeight} kg`], ['Actual Dimensions', `${s.actualDimensions?.length}×${s.actualDimensions?.width}×${s.actualDimensions?.height} cm`]] : []),
                ['Vendor', s.vendor ?? '—'],
                ['Tracking ID', s.vendorTrackingId ?? '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: 6 }}>
                  <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, marginBottom: 3 }}>{k.toUpperCase()}</div>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hub Remarks & Proofs */}
          {(s.qcRemarks || (s.qcProofs && s.qcProofs.length > 0) || s.dimensionRemarks || (s.dimensionProofs && s.dimensionProofs.length > 0)) && (
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 24, marginBottom: 20 }}>
              <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Hub Remarks & Proofs</h2>
              <ProofSection title="QC Check" remarks={s.qcRemarks} proofs={s.qcProofs} />
              <ProofSection title="Dimension Update" remarks={s.dimensionRemarks} proofs={s.dimensionProofs} />
            </div>
          )}

          {/* Timeline */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 24 }}>
            <h2 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>Tracking Timeline</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[...s.timeline].reverse().map((event, i, arr) => (
                <div key={event.id} style={{ display: 'flex', gap: 14 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: i === 0 ? '#2563eb' : '#cbd5e1', border: '2px solid #fff', boxShadow: i === 0 ? '0 0 0 3px #bfdbfe' : '0 0 0 2px #e2e8f0', marginTop: 2 }} />
                    {i < arr.length - 1 && <div style={{ width: 2, background: '#e2e8f0', flex: 1, marginTop: 4, marginBottom: 4 }} />}
                  </div>
                  <div style={{ paddingBottom: i < arr.length - 1 ? 20 : 0, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: i === 0 ? '#2563eb' : '#0f172a' }}>{event.status}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap', marginLeft: 8 }}>{fmtDate(event.timestamp)}</div>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{event.description}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>by {event.actor}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cost Summary */}
        <div>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, position: 'sticky', top: 76 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Cost Summary</h2>
            {[
              ['Estimated Cost', `₹${s.estimatedCost.toLocaleString('en-IN')}`],
              ...(s.revisedCost && s.revisedCost !== s.estimatedCost ? [['Revised Cost', `₹${s.revisedCost.toLocaleString('en-IN')}`]] : []),
              ['Wallet Balance', `₹${s.walletBalance.toLocaleString('en-IN')}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>{k}</span>
                <strong style={{ color: k === 'Wallet Balance' ? '#16a34a' : k === 'Revised Cost' ? '#b45309' : '#0f172a' }}>{v}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
