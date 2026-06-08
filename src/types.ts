export type ShipmentStatus =
  | 'created'
  | 'pickup_done'
  | 'in_hub'
  | 'pending_approval'
  | 'dispatched'
  | 'in_transit'
  | 'delivered'
  | 'rto_initiated'
  | 'returned'
  | 'manual_intervention'
  | 'cancelled'

export type QCStatus = 'pending' | 'passed' | 'failed'
export type CustomsStatus = 'pending' | 'cleared' | 'failed'

export interface Dimensions {
  length: number
  width: number
  height: number
}

export interface ProofFile {
  name: string
  type: string   // e.g. 'image/jpeg', 'application/pdf'
  url: string    // blob URL (createObjectURL)
  size: number   // bytes
}

export interface TimelineEvent {
  id: string
  status: string
  description: string
  actor: string
  timestamp: string
}

export interface Shipment {
  id: string
  seller: string
  sellerEmail: string
  origin: string
  destination: string
  country: string
  items: string
  shippingMode: 'business' | 'economy'

  declaredWeight: number
  declaredDimensions: Dimensions

  actualWeight?: number
  actualDimensions?: Dimensions

  estimatedCost: number
  revisedCost?: number
  walletBalance: number

  status: ShipmentStatus
  qcStatus?: QCStatus
  qcReason?: string
  qcRemarks?: string
  qcProofs?: ProofFile[]

  dimensionRemarks?: string
  dimensionProofs?: ProofFile[]

  customsStatus?: CustomsStatus

  vendor?: string
  vendorTrackingId?: string

  approvalDeadline?: string

  timeline: TimelineEvent[]
  createdAt: string
}
