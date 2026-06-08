import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp, calcCost } from '../context/AppContext'
import { StatusBadge, QCBadge } from '../components/StatusBadge'
import { FileUpload } from '../components/Proofs'
import type { QCStatus, CustomsStatus, ProofFile } from '../types'

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

const inp: React.CSSProperties = {
  width: '100%', border: '1px solid #e2e8f0', borderRadius: 6, padding: '9px 12px', fontSize: 14,
  color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#fff',
}
const lbl: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5, display: 'block' }

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 12, padding: 28, width: 480, maxWidth: '90vw', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', width: 28, height: 28, borderRadius: 6, fontSize: 14, color: '#64748b' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function AdminShipmentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getShipment, updateQC, updateDimensions, updateCustoms } = useApp()

  const [modal, setModal] = useState<'qc' | 'dims' | 'customs' | null>(null)
  const [toast, setToast] = useState('')

  // QC form
  const [qcResult, setQcResult] = useState<QCStatus>('passed')
  const [qcReason, setQcReason] = useState('X-ray Rejection')
  const [qcRemarks, setQcRemarks] = useState('')
  const [qcProofs, setQcProofs] = useState<ProofFile[]>([])

  // Dims form
  const [actWeight, setActWeight] = useState('')
  const [actL, setActL] = useState('')
  const [actW, setActW] = useState('')
  const [actH, setActH] = useState('')
  const [dimsRemarks, setDimsRemarks] = useState('')
  const [dimsProofs, setDimsProofs] = useState<ProofFile[]>([])

  // Customs form
  const [customsResult, setCustomsResult] = useState<CustomsStatus>('cleared')

  const s = getShipment(id ?? '')
  if (!s) return <div style={{ padding: 40, color: '#64748b' }}>Shipment not found.</div>

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 4000)
  }

  const handleQCSubmit = () => {
    updateQC(s.id, qcResult, qcResult === 'failed' ? qcReason : undefined, qcRemarks || undefined, qcProofs)
    setModal(null)
    setQcRemarks('')
    setQcProofs([])
    showToast(qcResult === 'passed' ? 'QC marked as passed.' : `QC failed — RTO initiated for ${s.id}.`)
  }

  const handleDimsSubmit = () => {
    const w = parseFloat(actWeight)
    const dims = { length: parseFloat(actL), width: parseFloat(actW), height: parseFloat(actH) }
    if (!w || !dims.length || !dims.width || !dims.height) return
    updateDimensions(s.id, w, dims, dimsRemarks || undefined, dimsProofs)
    setModal(null)
    setDimsRemarks('')
    setDimsProofs([])
    showToast(`Dimensions updated. Seller notified for approval.`)
  }

  const handleCustomsSubmit = () => {
    updateCustoms(s.id, customsResult)
    setModal(null)
    showToast(customsResult === 'cleared' ? 'Customs cleared. Shipment now in transit.' : 'Customs failed. Manual intervention required.')
  }

  const revisedCost = actWeight ? calcCost(parseFloat(actWeight) || 0, s.shippingMode) : null
  const delta = revisedCost ? revisedCost - s.estimatedCost : 0

  const canQC = s.status === 'in_hub' && s.qcStatus === 'pending'
  const canDims = s.status === 'in_hub' && s.qcStatus === 'passed'
  const canCustoms = s.status === 'dispatched'

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, background: '#0f172a', color: '#fff', padding: '12px 20px', borderRadius: 10, zIndex: 600, fontSize: 13, fontWeight: 600, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
          ✓ {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 14 }}>← Back</button>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0f172a' }}>{s.id}</h1>
        <StatusBadge status={s.status} />
        <QCBadge status={s.qcStatus} />
        <div style={{ marginLeft: 'auto', fontSize: 13, color: '#64748b' }}>{s.seller} · {s.sellerEmail}</div>
      </div>

      {/* Actions Bar */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#64748b', display: 'flex', alignItems: 'center', marginRight: 8 }}>Hub Actions:</div>
        <button
          disabled={!canQC}
          onClick={() => canQC && setModal('qc')}
          style={{ background: canQC ? '#fff' : '#f8fafc', border: `1px solid ${canQC ? '#2563eb' : '#e2e8f0'}`, color: canQC ? '#2563eb' : '#94a3b8', borderRadius: 7, padding: '7px 16px', fontSize: 13, fontWeight: 600, cursor: canQC ? 'pointer' : 'not-allowed' }}
        >
          ✓ Update QC Result {!canQC && s.qcStatus && s.qcStatus !== 'pending' ? `(${s.qcStatus})` : ''}
        </button>
        <button
          disabled={!canDims}
          onClick={() => {
            if (!canDims) return
            setActWeight(String(s.declaredWeight))
            setActL(String(s.declaredDimensions.length))
            setActW(String(s.declaredDimensions.width))
            setActH(String(s.declaredDimensions.height))
            setModal('dims')
          }}
          style={{ background: canDims ? '#fff' : '#f8fafc', border: `1px solid ${canDims ? '#f59e0b' : '#e2e8f0'}`, color: canDims ? '#b45309' : '#94a3b8', borderRadius: 7, padding: '7px 16px', fontSize: 13, fontWeight: 600, cursor: canDims ? 'pointer' : 'not-allowed' }}
        >
          📏 Update Dimensions
        </button>
        <button
          disabled={!canCustoms}
          onClick={() => canCustoms && setModal('customs')}
          style={{ background: canCustoms ? '#fff' : '#f8fafc', border: `1px solid ${canCustoms ? '#8b5cf6' : '#e2e8f0'}`, color: canCustoms ? '#7c3aed' : '#94a3b8', borderRadius: 7, padding: '7px 16px', fontSize: 13, fontWeight: 600, cursor: canCustoms ? 'pointer' : 'not-allowed' }}
        >
          🛃 Update Customs Status
        </button>
        {!canQC && !canDims && !canCustoms && (
          <span style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
            No actions available in current status.
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Left: Details + Timeline */}
        <div>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 24, marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Shipment Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
              {[
                ['Seller', s.seller],
                ['Seller Email', s.sellerEmail],
                ['Origin', s.origin],
                ['Destination', s.destination],
                ['Items', s.items],
                ['Shipping Mode', s.shippingMode.charAt(0).toUpperCase() + s.shippingMode.slice(1)],
                ['Declared Weight', `${s.declaredWeight} kg`],
                ['Declared Dimensions', `${s.declaredDimensions.length}×${s.declaredDimensions.width}×${s.declaredDimensions.height} cm`],
                ...(s.actualWeight ? [
                  ['Actual Weight', `${s.actualWeight} kg`],
                  ['Actual Dimensions', `${s.actualDimensions?.length}×${s.actualDimensions?.width}×${s.actualDimensions?.height} cm`],
                ] : []),
                ['Vendor', s.vendor ?? '—'],
                ['Vendor Tracking', s.vendorTrackingId ?? '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: 6 }}>
                  <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, marginBottom: 3 }}>{k.toUpperCase()}</div>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 24 }}>
            <h2 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>Activity Timeline</h2>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {[...s.timeline].reverse().map((event, i, arr) => (
                <div key={event.id} style={{ display: 'flex', gap: 14 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: i === 0 ? '#2563eb' : '#cbd5e1', border: '2px solid #fff', boxShadow: i === 0 ? '0 0 0 3px #bfdbfe' : '0 0 0 2px #e2e8f0', marginTop: 2 }} />
                    {i < arr.length - 1 && <div style={{ width: 2, background: '#e2e8f0', flex: 1, marginTop: 4, marginBottom: 4 }} />}
                  </div>
                  <div style={{ paddingBottom: i < arr.length - 1 ? 20 : 0, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: i === 0 ? '#2563eb' : '#0f172a' }}>{event.status}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{fmtDate(event.timestamp)}</div>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{event.description}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>by {event.actor}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cost summary */}
        <div>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, position: 'sticky', top: 76 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Financials</h2>
            {[
              ['Estimated Cost', `₹${s.estimatedCost.toLocaleString('en-IN')}`],
              ...(s.revisedCost ? [['Revised Cost', `₹${s.revisedCost.toLocaleString('en-IN')}`]] : []),
              ['Seller Wallet Balance', `₹${s.walletBalance.toLocaleString('en-IN')}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>{k}</span>
                <strong style={{ color: k === 'Seller Wallet Balance' ? '#16a34a' : k === 'Revised Cost' ? '#b45309' : '#0f172a' }}>{v}</strong>
              </div>
            ))}
            {s.status === 'pending_approval' && (
              <div style={{ marginTop: 12, padding: '10px 12px', background: '#fffbeb', borderRadius: 8, fontSize: 12, color: '#b45309', fontWeight: 600 }}>
                ⏳ Awaiting seller approval
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QC Modal */}
      {modal === 'qc' && (
        <Modal title={`QC Check — ${s.id}`} onClose={() => setModal(null)}>
          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={lbl}>QC Result *</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {(['passed', 'failed'] as QCStatus[]).map(v => (
                  <div
                    key={v}
                    onClick={() => setQcResult(v)}
                    style={{
                      flex: 1, border: `2px solid ${qcResult === v ? (v === 'passed' ? '#16a34a' : '#dc2626') : '#e2e8f0'}`,
                      borderRadius: 8, padding: '12px 16px', cursor: 'pointer', textAlign: 'center',
                      background: qcResult === v ? (v === 'passed' ? '#f0fdf4' : '#fef2f2') : '#fff',
                    }}
                  >
                    <div style={{ fontSize: 16, marginBottom: 4 }}>{v === 'passed' ? '✅' : '❌'}</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: v === 'passed' ? '#16a34a' : '#dc2626', textTransform: 'capitalize' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {qcResult === 'failed' && (
              <div>
                <label style={lbl}>Failure Reason *</label>
                <select style={inp} value={qcReason} onChange={e => setQcReason(e.target.value)}>
                  <option>X-ray Rejection</option>
                  <option>Bad Packaging</option>
                  <option>Prohibited Item</option>
                  <option>Mismatch with declared items</option>
                </select>
              </div>
            )}

            <div>
              <label style={lbl}>Remarks {qcResult === 'failed' ? '*' : '(recommended)'}</label>
              <textarea
                style={{ ...inp, minHeight: 72, resize: 'vertical' }}
                placeholder={qcResult === 'passed' ? 'e.g. All items match declaration. Package in good condition.' : 'Describe the issue in detail...'}
                value={qcRemarks}
                onChange={e => setQcRemarks(e.target.value)}
              />
            </div>

            <div>
              <label style={lbl}>Proof (photos / documents)</label>
              <FileUpload files={qcProofs} onChange={setQcProofs} />
            </div>

            {qcResult === 'failed' && (
              <div style={{ padding: '10px 14px', background: '#fee2e2', borderRadius: 8, fontSize: 13, color: '#dc2626', fontWeight: 600 }}>
                ⚠ This will immediately trigger RTO for this shipment.
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button
                onClick={handleQCSubmit}
                disabled={qcResult === 'failed' && !qcRemarks}
                style={{
                  flex: 1, background: qcResult === 'passed' ? '#16a34a' : '#dc2626',
                  color: '#fff', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: 14,
                  opacity: qcResult === 'failed' && !qcRemarks ? 0.5 : 1,
                }}
              >
                Submit QC Result
              </button>
              <button onClick={() => setModal(null)} style={{ background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Dimensions Modal */}
      {modal === 'dims' && (
        <Modal title={`Update Dimensions — ${s.id}`} onClose={() => setModal(null)}>
          <div style={{ marginBottom: 16, padding: '10px 14px', background: '#f8fafc', borderRadius: 8, fontSize: 13 }}>
            <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>DECLARED BY SELLER</div>
            <div style={{ color: '#0f172a' }}>{s.declaredWeight} kg · {s.declaredDimensions.length}×{s.declaredDimensions.width}×{s.declaredDimensions.height} cm</div>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            <div>
              <label style={lbl}>Actual Weight (kg) *</label>
              <input style={inp} type="number" step="0.1" min="0.1" value={actWeight} onChange={e => setActWeight(e.target.value)} />
            </div>
            <div>
              <label style={lbl}>Actual Dimensions (cm) *</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div>
                  <input style={inp} type="number" placeholder="L" value={actL} onChange={e => setActL(e.target.value)} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>Length</div>
                </div>
                <div>
                  <input style={inp} type="number" placeholder="W" value={actW} onChange={e => setActW(e.target.value)} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>Width</div>
                </div>
                <div>
                  <input style={inp} type="number" placeholder="H" value={actH} onChange={e => setActH(e.target.value)} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>Height</div>
                </div>
              </div>
            </div>
          </div>

          {revisedCost !== null && (
            <div style={{ marginTop: 16, padding: '12px 16px', background: '#fffbeb', borderRadius: 8, border: '1px solid #fde68a' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>Original Cost</span>
                <span style={{ fontWeight: 600 }}>₹{s.estimatedCost.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>Revised Cost</span>
                <span style={{ fontWeight: 700, color: '#b45309' }}>₹{revisedCost.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, borderTop: '1px solid #fde68a', paddingTop: 6 }}>
                <span style={{ color: '#64748b' }}>Difference</span>
                <span style={{ fontWeight: 700, color: delta > 0 ? '#dc2626' : '#16a34a' }}>
                  {delta > 0 ? '+' : ''}₹{Math.abs(delta).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <label style={lbl}>Remarks *</label>
            <textarea
              style={{ ...inp, minHeight: 72, resize: 'vertical' }}
              placeholder="e.g. Scale reading: 1.8 kg. Dimensions measured with calibrated tape."
              value={dimsRemarks}
              onChange={e => setDimsRemarks(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 14 }}>
            <label style={lbl}>Proof (photos / documents)</label>
            <FileUpload files={dimsProofs} onChange={setDimsProofs} />
          </div>

          <div style={{ marginTop: 10, fontSize: 12, color: '#94a3b8' }}>
            Seller will be notified via email and has 48 hours to accept or reject.
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button
              onClick={handleDimsSubmit}
              disabled={!actWeight || !actL || !actW || !actH || !dimsRemarks}
              style={{ flex: 1, background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: 14, opacity: (!actWeight || !actL || !actW || !actH || !dimsRemarks) ? 0.5 : 1 }}
            >
              Save & Notify Seller
            </button>
            <button onClick={() => setModal(null)} style={{ background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
          </div>
        </Modal>
      )}

      {/* Customs Modal */}
      {modal === 'customs' && (
        <Modal title={`Customs Status — ${s.id}`} onClose={() => setModal(null)}>
          <div style={{ marginBottom: 16, color: '#64748b', fontSize: 13 }}>
            Update origin customs clearance status for this shipment.
          </div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            {(['cleared', 'failed'] as CustomsStatus[]).map(v => (
              <div
                key={v}
                onClick={() => setCustomsResult(v)}
                style={{
                  flex: 1, border: `2px solid ${customsResult === v ? (v === 'cleared' ? '#16a34a' : '#ea580c') : '#e2e8f0'}`,
                  borderRadius: 8, padding: '14px 16px', cursor: 'pointer', textAlign: 'center',
                  background: customsResult === v ? (v === 'cleared' ? '#f0fdf4' : '#fff7ed') : '#fff',
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 6 }}>{v === 'cleared' ? '✅' : '⚠️'}</div>
                <div style={{ fontWeight: 700, fontSize: 13, color: v === 'cleared' ? '#16a34a' : '#ea580c', textTransform: 'capitalize' }}>{v}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  {v === 'cleared' ? 'Proceeds to international transit' : 'Manual intervention required · No RTO'}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleCustomsSubmit}
              style={{ flex: 1, background: customsResult === 'cleared' ? '#16a34a' : '#ea580c', color: '#fff', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}
            >
              Submit Customs Status
            </button>
            <button onClick={() => setModal(null)} style={{ background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
