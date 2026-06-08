import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, calcCost } from '../context/AppContext'
import type { Dimensions } from '../types'

const inp: React.CSSProperties = {
  width: '100%', border: '1px solid #e2e8f0', borderRadius: 6, padding: '9px 12px', fontSize: 14,
  color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#fff',
}

const label: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5, display: 'block' }

const card: React.CSSProperties = {
  background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10,
  padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
}

const DESTINATIONS = [
  { label: 'New York, USA', country: 'United States' },
  { label: 'London, UK', country: 'United Kingdom' },
  { label: 'Dubai, UAE', country: 'United Arab Emirates' },
  { label: 'Singapore', country: 'Singapore' },
  { label: 'Toronto, Canada', country: 'Canada' },
  { label: 'Sydney, Australia', country: 'Australia' },
]

export function CreateShipment() {
  const navigate = useNavigate()
  const { createShipment } = useApp()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    seller: 'Priya Crafts',
    sellerEmail: 'priya@crafts.in',
    origin: 'Mumbai, Maharashtra',
    destination: 'New York, USA',
    country: 'United States',
    items: '',
    shippingMode: 'business' as 'business' | 'economy',
    declaredWeight: '',
    length: '',
    width: '',
    height: '',
    walletBalance: 9000,
  })

  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }))

  const weight = parseFloat(form.declaredWeight) || 0
  const dims: Dimensions = {
    length: parseFloat(form.length) || 0,
    width: parseFloat(form.width) || 0,
    height: parseFloat(form.height) || 0,
  }
  const estimatedCost = weight > 0 ? calcCost(weight, form.shippingMode) : 0

  const canStep2 = form.items && weight > 0 && dims.length > 0 && dims.width > 0 && dims.height > 0
  const canConfirm = estimatedCost <= form.walletBalance

  const handleConfirm = () => {
    const dest = DESTINATIONS.find(d => d.label === form.destination) ?? DESTINATIONS[0]
    const id = createShipment({
      seller: form.seller,
      sellerEmail: form.sellerEmail,
      origin: form.origin,
      destination: dest.label,
      country: dest.country,
      items: form.items,
      shippingMode: form.shippingMode,
      declaredWeight: weight,
      declaredDimensions: dims,
      walletBalance: form.walletBalance - estimatedCost,
    })
    navigate(`/seller/shipment/${id}`)
  }

  return (
    <div style={{ maxWidth: 660, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button onClick={() => navigate('/seller')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 14 }}>← Back</button>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0f172a' }}>Create Shipment</h1>
        </div>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 28 }}>
        {[1, 2, 3].map(n => (
          <div key={n} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700,
              background: n < step ? '#16a34a' : n === step ? '#2563eb' : '#e2e8f0',
              color: n <= step ? '#fff' : '#94a3b8',
            }}>
              {n < step ? '✓' : n}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: n === step ? '#2563eb' : '#94a3b8', marginTop: 4 }}>
              {['Package Details', 'Shipping Options', 'Review & Confirm'][n - 1]}
            </div>
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div style={card}>
          <h2 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700 }}>Package Details</h2>
          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={label}>Items Description *</label>
              <input style={inp} placeholder="e.g. Leather bags (4 pcs)" value={form.items} onChange={e => set('items', e.target.value)} />
            </div>
            <div>
              <label style={label}>Declared Weight (kg) *</label>
              <input style={inp} type="number" placeholder="e.g. 2.5" min="0.1" step="0.1" value={form.declaredWeight} onChange={e => set('declaredWeight', e.target.value)} />
            </div>
            <div>
              <label style={label}>Package Dimensions (cm) *</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div>
                  <input style={inp} type="number" placeholder="Length" value={form.length} onChange={e => set('length', e.target.value)} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Length</div>
                </div>
                <div>
                  <input style={inp} type="number" placeholder="Width" value={form.width} onChange={e => set('width', e.target.value)} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Width</div>
                </div>
                <div>
                  <input style={inp} type="number" placeholder="Height" value={form.height} onChange={e => set('height', e.target.value)} />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Height</div>
                </div>
              </div>
            </div>
            <div>
              <label style={label}>Pickup Address</label>
              <input style={{ ...inp, background: '#f8fafc', color: '#64748b' }} value={form.origin} readOnly />
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Using default address on file</div>
            </div>
          </div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              disabled={!canStep2}
              onClick={() => setStep(2)}
              style={{ background: canStep2 ? '#2563eb' : '#e2e8f0', color: canStep2 ? '#fff' : '#94a3b8', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: canStep2 ? 'pointer' : 'not-allowed' }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div style={card}>
          <h2 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700 }}>Shipping Options</h2>
          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={label}>Destination *</label>
              <select
                style={inp}
                value={form.destination}
                onChange={e => {
                  const dest = DESTINATIONS.find(d => d.label === e.target.value)
                  set('destination', e.target.value)
                  if (dest) set('country', dest.country)
                }}
              >
                {DESTINATIONS.map(d => <option key={d.label} value={d.label}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label style={label}>Shipping Mode *</label>
              <div style={{ display: 'flex', gap: 12 }}>
                {(['business', 'economy'] as const).map(mode => (
                  <div
                    key={mode}
                    onClick={() => set('shippingMode', mode)}
                    style={{
                      flex: 1, border: `2px solid ${form.shippingMode === mode ? '#2563eb' : '#e2e8f0'}`,
                      borderRadius: 8, padding: '14px 16px', cursor: 'pointer',
                      background: form.shippingMode === mode ? '#eff6ff' : '#fff',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 14, color: form.shippingMode === mode ? '#2563eb' : '#0f172a', textTransform: 'capitalize' }}>{mode}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                      {mode === 'business' ? '₹1,200/kg · 3–5 days' : '₹800/kg · 7–10 days'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
            <button onClick={() => setStep(1)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer', color: '#374151' }}>Back</button>
            <button onClick={() => setStep(3)} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>Review Order</button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div>
          <div style={card}>
            <h2 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700 }}>Review & Confirm</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 14 }}>
              {[
                ['Items', form.items],
                ['Destination', form.destination],
                ['Shipping Mode', form.shippingMode.charAt(0).toUpperCase() + form.shippingMode.slice(1)],
                ['Weight', `${weight} kg`],
                ['Dimensions', `${form.length} × ${form.width} × ${form.height} cm`],
                ['Pickup Address', form.origin],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '10px 14px', background: '#f8fafc', borderRadius: 8 }}>
                  <div style={{ color: '#64748b', fontSize: 12, marginBottom: 3 }}>{k}</div>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, padding: '16px', background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: '#64748b' }}>Estimated Shipping Cost</span>
                <strong style={{ color: '#0f172a' }}>₹{estimatedCost.toLocaleString('en-IN')}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: '#64748b' }}>Wallet Balance</span>
                <span style={{ color: '#16a34a', fontWeight: 600 }}>₹{form.walletBalance.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ borderTop: '1px solid #bfdbfe', marginTop: 10, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: '#64748b' }}>Balance after booking</span>
                <strong style={{ color: canConfirm ? '#16a34a' : '#dc2626' }}>
                  ₹{(form.walletBalance - estimatedCost).toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            {!canConfirm && (
              <div style={{ marginTop: 12, padding: '10px 14px', background: '#fee2e2', borderRadius: 8, fontSize: 13, color: '#dc2626', fontWeight: 600 }}>
                ✗ Insufficient wallet balance. Please add funds to proceed.
              </div>
            )}

            <div style={{ marginTop: 10, fontSize: 12, color: '#94a3b8' }}>
              Note: Final cost may change after hub processing. You will be notified and can approve or reject before dispatch.
            </div>
          </div>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
            <button onClick={() => setStep(2)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer', color: '#374151' }}>Back</button>
            <button
              disabled={!canConfirm}
              onClick={handleConfirm}
              style={{ background: canConfirm ? '#16a34a' : '#e2e8f0', color: canConfirm ? '#fff' : '#94a3b8', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, fontSize: 14, cursor: canConfirm ? 'pointer' : 'not-allowed' }}
            >
              Confirm & Book Shipment
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
