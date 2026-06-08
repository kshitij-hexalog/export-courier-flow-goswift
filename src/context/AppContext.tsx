import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Shipment, QCStatus, CustomsStatus, Dimensions, ProofFile } from '../types'
import { seedShipments } from '../data/mockData'

const RATE = { business: 1200, economy: 800 }

export function calcCost(weight: number, mode: 'business' | 'economy') {
  return Math.round(weight * RATE[mode])
}

interface AppContextType {
  shipments: Shipment[]
  getShipment: (id: string) => Shipment | undefined
  createShipment: (data: Omit<Shipment, 'id' | 'status' | 'timeline' | 'createdAt' | 'estimatedCost'>) => string
  updateQC: (id: string, status: QCStatus, reason?: string, remarks?: string, proofs?: ProofFile[]) => void
  updateDimensions: (id: string, weight: number, dims: Dimensions, remarks?: string, proofs?: ProofFile[]) => void
  sellerDecide: (id: string, accept: boolean) => void
  updateCustoms: (id: string, status: CustomsStatus) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [shipments, setShipments] = useState<Shipment[]>(seedShipments)

  const mutate = (id: string, updater: (s: Shipment) => Shipment) =>
    setShipments(prev => prev.map(s => s.id === id ? updater(s) : s))

  const cast = (x: unknown) => x as Shipment
  const addEvent = (s: Shipment, status: string, description: string, actor: string): Shipment => ({
    ...s,
    timeline: [
      ...s.timeline,
      { id: `t${Date.now()}`, status, description, actor, timestamp: new Date().toISOString() },
    ],
  })

  const getShipment = (id: string) => shipments.find(s => s.id === id)

  const createShipment = (data: Omit<Shipment, 'id' | 'status' | 'timeline' | 'createdAt' | 'estimatedCost'>) => {
    const maxNum = shipments
      .map(s => parseInt(s.id.replace('GSW-', ''), 10))
      .filter(n => !isNaN(n))
      .reduce((a, b) => Math.max(a, b), 2500)
    const id = `GSW-${maxNum + 1}`
    const estimatedCost = calcCost(data.declaredWeight, data.shippingMode)
    const newShipment: Shipment = {
      ...data,
      id,
      estimatedCost,
      status: 'created',
      createdAt: new Date().toISOString(),
      timeline: [
        {
          id: 't1',
          status: 'Shipment Created',
          description: `Shipment created. ₹${estimatedCost.toLocaleString('en-IN')} blocked from wallet.`,
          actor: 'Seller',
          timestamp: new Date().toISOString(),
        },
      ],
    }
    setShipments(prev => [newShipment, ...prev])
    return id
  }

  const updateQC = (id: string, status: QCStatus, reason?: string, remarks?: string, proofs?: ProofFile[]) => {
    mutate(id, s => {
      if (status === 'failed') {
        const rtoCost = 550
        let updated = cast({ ...s, qcStatus: status, qcReason: reason, qcRemarks: remarks, qcProofs: proofs ?? [], status: 'rto_initiated' as const })
        updated = addEvent(updated, 'QC Failed', `QC failed: ${reason}. Remarks: ${remarks || '—'}. RTO initiated.`, 'Hexalog Team')
        updated = addEvent(updated, 'RTO Initiated', `First-mile & RTO costs (₹${rtoCost}) deducted. Remaining balance refunded to wallet.`, 'System')
        return cast({ ...updated, walletBalance: s.walletBalance - rtoCost })
      }
      let updated = cast({ ...s, qcStatus: status, qcRemarks: remarks, qcProofs: proofs ?? [] })
      updated = addEvent(updated, 'QC Passed', `Quality check passed. Remarks: ${remarks || '—'}`, 'Hexalog Team')
      return updated
    })
  }

  const updateDimensions = (id: string, weight: number, dims: Dimensions, remarks?: string, proofs?: ProofFile[]) => {
    mutate(id, s => {
      const revisedCost = calcCost(weight, s.shippingMode)
      const deadline = new Date(Date.now() + 48 * 3_600_000).toISOString()
      let updated = cast({
        ...s,
        actualWeight: weight,
        actualDimensions: dims,
        revisedCost,
        dimensionRemarks: remarks,
        dimensionProofs: proofs ?? [],
        status: 'pending_approval' as const,
        approvalDeadline: deadline,
      })
      updated = addEvent(
        updated,
        'Dimensions Updated',
        `Revised weight: ${weight} kg, ${dims.length}×${dims.width}×${dims.height} cm. Revised cost: ₹${revisedCost.toLocaleString('en-IN')}. Seller notified via email.`,
        'Hexalog Team',
      )
      return updated
    })
  }

  const sellerDecide = (id: string, accept: boolean) => {
    mutate(id, s => {
      if (accept) {
        const delta = (s.revisedCost ?? s.estimatedCost) - s.estimatedCost
        let updated = cast({
          ...s,
          status: 'dispatched' as const,
          vendor: 'TPL',
          vendorTrackingId: `TPL${Math.floor(Math.random() * 90000000 + 10000000)}`,
          walletBalance: s.walletBalance - Math.max(0, delta),
          approvalDeadline: undefined,
        })
        updated = addEvent(updated, 'Seller Approved', delta > 0 ? `Seller accepted revised cost. Additional ₹${delta.toLocaleString('en-IN')} deducted.` : 'Seller accepted. No additional charge.', 'Seller')
        updated = addEvent(updated, 'Dispatched', 'Shipment allocated to TPL and dispatched internationally.', 'TPL')
        return updated
      } else {
        const rtoCost = 550
        let updated = cast({ ...s, status: 'rto_initiated' as const, approvalDeadline: undefined })
        updated = addEvent(updated, 'Seller Rejected', 'Seller rejected revised cost. RTO initiated.', 'Seller')
        updated = addEvent(updated, 'RTO Initiated', `First-mile & RTO costs (₹${rtoCost}) deducted. Remaining balance refunded.`, 'System')
        return cast({ ...updated, walletBalance: s.walletBalance - rtoCost })
      }
    })
  }

  const updateCustoms = (id: string, status: CustomsStatus) => {
    mutate(id, s => {
      if (status === 'cleared') {
        let updated = cast({ ...s, customsStatus: status, status: 'in_transit' as const })
        updated = addEvent(updated, 'Customs Cleared', 'Origin customs clearance successful. Shipment in international transit.', 'TPL / Customs')
        return updated
      } else {
        let updated = cast({ ...s, customsStatus: status, status: 'manual_intervention' as const })
        updated = addEvent(updated, 'Customs Failed', 'Customs clearance failed. Manual intervention by Hexalog ops team required. No automatic RTO.', 'Hexalog Ops')
        return updated
      }
    })
  }

  return (
    <AppContext.Provider value={{ shipments, getShipment, createShipment, updateQC, updateDimensions, sellerDecide, updateCustoms }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
