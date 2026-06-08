import type { Node, Edge } from '@xyflow/react'

export type FlowNodeType = 'process' | 'decision' | 'success' | 'rto' | 'manual'

export interface NodeData extends Record<string, unknown> {
  title: string
  actor: string
  description: string
  details: string[]
  nodeType: FlowNodeType
}

const p = (x: number, y: number) => ({ x, y })

export const initialNodes: Node<NodeData>[] = [
  {
    id: 'shipment_creation',
    type: 'shipmentNode',
    position: p(300, 0),
    data: {
      title: 'Shipment Creation',
      actor: 'Seller',
      description: 'Seller creates an international shipment request. System generates Shipment ID.',
      details: [
        'Seller initiates shipment on GoSwift',
        'Enters item/SKU details, shipping & billing addresses',
        'Selects shipping mode (business / economy) and package dimensions',
        'System generates unique Shipment ID',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'cost_estimation',
    type: 'shipmentNode',
    position: p(300, 130),
    data: {
      title: 'Cost Estimation & Wallet Hold',
      actor: 'System',
      description: 'Full journey cost calculated and amount blocked from seller wallet.',
      details: [
        'Entire journey cost shown at shipment creation (first mile + international + last mile)',
        'Full amount blocked/deducted from seller wallet upfront',
        'Shipment proceeds only if sufficient balance is available',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'first_mile_pickup',
    type: 'shipmentNode',
    position: p(300, 260),
    data: {
      title: 'First Mile Pickup',
      actor: 'Origin Vendor',
      description: 'Pickup partner collects shipment from seller and delivers to origin hub.',
      details: [
        'Manual allocation for Hexalog partnership regions (e.g. Wayfinder in Rajasthan)',
        'Auto-allocation by GoSwift for other regions',
        'FM App captures pickup scan and pushes tracking to GoSwift',
        'Shipment transported to origin hub',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'origin_processing',
    type: 'shipmentNode',
    position: p(300, 390),
    data: {
      title: 'Origin Hub Processing',
      actor: 'Hexalog Team',
      description: 'QC inspection, X-ray screening, re-weighing and re-dimensioning at origin hub.',
      details: [
        'Sorting & X-ray screening performed',
        'Final weight & dimensions measured',
        'QC failures: X-ray rejection or bad packaging → triggers RTO immediately',
        'Remarks + file upload (image/PDF) required for QC or dimension changes',
        'Hub team updates system via Hexalog dashboard (manual; bulk approval flow required)',
        'Revised cost calculated for the complete journey',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'seller_approval',
    type: 'decisionNode',
    position: p(300, 520),
    data: {
      title: 'Seller Approval',
      actor: 'Seller',
      description: 'Seller notified by email with revised weight/dimensions and updated cost delta. Must respond within 48 hours.',
      details: [
        'Seller receives email with revised weight/dimensions and cost delta',
        'Additional cost amount put on hold before approval',
        '48-hour response window',
        'No response within 48 hours = treated as rejection → RTO',
      ],
      nodeType: 'decision',
    },
  },
  {
    id: 'cost_adjusted',
    type: 'shipmentNode',
    position: p(300, 680),
    data: {
      title: 'Cost Adjusted',
      actor: 'System',
      description: 'Wallet adjusted. Additional charges deducted or excess refunded.',
      details: [
        'Additional amount (if any) deducted from wallet',
        'Excess amount (if any) refunded to wallet',
        'All mile costs recalculated on acceptance',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'vendor_allocation',
    type: 'shipmentNode',
    position: p(300, 810),
    data: {
      title: 'Vendor Allocation',
      actor: 'System',
      description: 'Vendor assigned based on allocation logic. Currently TPL is the only integrated vendor.',
      details: [
        'Serviceability check performed at shipment creation time',
        'TPL (Transit Point Logistics) is currently the only integrated vendor — allocated by default',
        'Shipment details pushed to vendor via API',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'origin_dispatch',
    type: 'shipmentNode',
    position: p(300, 940),
    data: {
      title: 'Origin Dispatch',
      actor: 'Origin Vendor (TPL)',
      description: 'Shipment dispatched internationally via TPL.',
      details: [
        'Shipment created with TPL via API',
        'International dispatch initiated',
        'Tracking updates start flowing from vendor',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'origin_customs',
    type: 'decisionNode',
    position: p(300, 1070),
    data: {
      title: 'Origin Customs Clearance',
      actor: 'Vendor / Customs',
      description: 'Customs clearance attempted at origin. Status received via TPL scans.',
      details: [
        'Clearance status received via TPL scans',
        'Cleared → proceeds to international transit',
        'Failed → manual intervention by Hexalog ops (no automatic RTO)',
      ],
      nodeType: 'decision',
    },
  },
  {
    id: 'intl_transit',
    type: 'shipmentNode',
    position: p(300, 1220),
    data: {
      title: 'International Transit',
      actor: 'Vendor',
      description: 'Shipment in international transit toward destination country.',
      details: [
        'Shipment moves through international line-haul',
        'Vendor provides tracking scan updates',
        'Seller status: In Transit',
        'Mid-route or last-mile failure → shipment destroyed, ops updates status, no refund (no RTO)',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'dest_vendor',
    type: 'shipmentNode',
    position: p(300, 1350),
    data: {
      title: 'Destination Vendor Allocation',
      actor: 'System',
      description: 'Destination vendor assigned for customs clearance and last mile delivery.',
      details: [
        'Destination vendor handles customs clearance',
        'Same vendor responsible for last mile delivery',
        'Destination customs failure → shipment destroyed, ops updates status, no refund',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'last_mile',
    type: 'shipmentNode',
    position: p(300, 1480),
    data: {
      title: 'Last Mile Delivery',
      actor: 'Destination Vendor',
      description: 'Vendor performs last mile delivery to the recipient.',
      details: [
        'Destination vendor delivers to recipient',
        'Seller status: In Transit',
        'Failure → shipment destroyed, manual ops intervention, no refund',
      ],
      nodeType: 'process',
    },
  },
  {
    id: 'delivered',
    type: 'shipmentNode',
    position: p(300, 1610),
    data: {
      title: 'Delivered',
      actor: '—',
      description: 'Shipment successfully delivered to the recipient.',
      details: [
        'Delivery confirmed by destination vendor',
        'Seller status updated to: Delivered',
      ],
      nodeType: 'success',
    },
  },
  // RTO flow
  {
    id: 'rto_initiated',
    type: 'shipmentNode',
    position: p(720, 680),
    data: {
      title: 'RTO Initiated',
      actor: 'System',
      description: 'Return to Origin triggered by seller rejection or timeout.',
      details: [
        'Triggered when seller rejects revised weight/dimensions',
        'Also triggered if no response within 48 hours',
        'QC failure (X-ray / bad packaging) at origin also triggers RTO',
        'Shipment not dispatched internationally',
      ],
      nodeType: 'rto',
    },
  },
  {
    id: 'rto_financial',
    type: 'shipmentNode',
    position: p(720, 810),
    data: {
      title: 'Financial Adjustment',
      actor: 'System',
      description: 'First-mile and RTO costs deducted. Remaining balance refunded.',
      details: [
        'First-mile cost deducted',
        'RTO cost deducted',
        'Return charges based on final/updated weights',
        'Remaining balance refunded to seller wallet',
      ],
      nodeType: 'rto',
    },
  },
  {
    id: 'rto_shipment',
    type: 'shipmentNode',
    position: p(720, 940),
    data: {
      title: 'RTO Shipment Created',
      actor: 'System',
      description: 'New RTO shipment created and linked to original. Domestic courier allocated.',
      details: [
        'New RTO Shipment ID generated',
        'Linked to original shipment',
        'Domestic courier allocated for reverse logistics',
      ],
      nodeType: 'rto',
    },
  },
  {
    id: 'rto_reverse',
    type: 'shipmentNode',
    position: p(720, 1070),
    data: {
      title: 'Reverse Logistics',
      actor: 'Domestic Courier',
      description: 'Shipment routed back to seller via domestic courier.',
      details: [
        'Domestic courier picks up from hub',
        'Routes back to seller address',
        'Tracking updates provided',
      ],
      nodeType: 'rto',
    },
  },
  {
    id: 'rto_done',
    type: 'shipmentNode',
    position: p(720, 1200),
    data: {
      title: 'Returned to Seller',
      actor: '—',
      description: 'Shipment successfully returned to seller. Status: Cancelled.',
      details: [
        'Shipment delivered back to seller',
        'Seller status updated to: Cancelled',
      ],
      nodeType: 'success',
    },
  },
  // Manual intervention
  {
    id: 'manual_intervention',
    type: 'shipmentNode',
    position: p(960, 1220),
    data: {
      title: 'Manual Intervention',
      actor: 'Hexalog Ops',
      description: 'Ops team intervenes after customs clearance failure. No automatic RTO.',
      details: [
        'Triggered on origin customs clearance failure',
        'Hexalog ops team reviews and decides next action',
        'If discarded: ops updates status on the panel',
        'No wallet refund on any previously deducted cost',
        'No automatic RTO in this scenario',
      ],
      nodeType: 'manual',
    },
  },
]

export const initialEdges: Edge[] = [
  // Main flow
  { id: 'e1', source: 'shipment_creation', target: 'cost_estimation', type: 'smoothstep' },
  { id: 'e2', source: 'cost_estimation', target: 'first_mile_pickup', type: 'smoothstep' },
  { id: 'e3', source: 'first_mile_pickup', target: 'origin_processing', type: 'smoothstep' },
  { id: 'e4', source: 'origin_processing', target: 'seller_approval', type: 'smoothstep' },
  {
    id: 'e5-accept',
    source: 'seller_approval',
    target: 'cost_adjusted',
    sourceHandle: 'source-bottom',
    type: 'smoothstep',
    label: 'Accepts',
    labelStyle: { fill: '#16a34a', fontWeight: 700, fontSize: 11 },
    style: { stroke: '#16a34a', strokeWidth: 2 },
  },
  {
    id: 'e5-reject',
    source: 'seller_approval',
    target: 'rto_initiated',
    sourceHandle: 'source-right',
    type: 'smoothstep',
    label: 'Rejects / Timeout',
    labelStyle: { fill: '#dc2626', fontWeight: 700, fontSize: 11 },
    style: { stroke: '#dc2626', strokeWidth: 2, strokeDasharray: '6 3' },
  },
  { id: 'e6', source: 'cost_adjusted', target: 'vendor_allocation', type: 'smoothstep' },
  { id: 'e7', source: 'vendor_allocation', target: 'origin_dispatch', type: 'smoothstep' },
  { id: 'e8', source: 'origin_dispatch', target: 'origin_customs', type: 'smoothstep' },
  {
    id: 'e9-cleared',
    source: 'origin_customs',
    target: 'intl_transit',
    sourceHandle: 'source-bottom',
    type: 'smoothstep',
    label: 'Cleared',
    labelStyle: { fill: '#16a34a', fontWeight: 700, fontSize: 11 },
    style: { stroke: '#16a34a', strokeWidth: 2 },
  },
  {
    id: 'e9-failed',
    source: 'origin_customs',
    target: 'manual_intervention',
    sourceHandle: 'source-right',
    type: 'smoothstep',
    label: 'Clearance Failed',
    labelStyle: { fill: '#ea580c', fontWeight: 700, fontSize: 11 },
    style: { stroke: '#ea580c', strokeWidth: 2, strokeDasharray: '6 3' },
  },
  { id: 'e10', source: 'intl_transit', target: 'dest_vendor', type: 'smoothstep' },
  { id: 'e11', source: 'dest_vendor', target: 'last_mile', type: 'smoothstep' },
  { id: 'e12', source: 'last_mile', target: 'delivered', type: 'smoothstep' },
  // RTO chain
  { id: 'r1', source: 'rto_initiated', target: 'rto_financial', type: 'smoothstep', style: { stroke: '#ef4444', strokeWidth: 2 } },
  { id: 'r2', source: 'rto_financial', target: 'rto_shipment', type: 'smoothstep', style: { stroke: '#ef4444', strokeWidth: 2 } },
  { id: 'r3', source: 'rto_shipment', target: 'rto_reverse', type: 'smoothstep', style: { stroke: '#ef4444', strokeWidth: 2 } },
  { id: 'r4', source: 'rto_reverse', target: 'rto_done', type: 'smoothstep', style: { stroke: '#ef4444', strokeWidth: 2 } },
]
