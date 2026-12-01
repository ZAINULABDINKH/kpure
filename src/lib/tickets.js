/**
 * Pure, client-safe service and support definitions for KPure Lahore Division.
 */

export const SERVICE_OPTIONS = [
  {
    id: 'filter_replacement',
    label: 'Cartridge & Membrane Change',
    shortLabel: 'Filter Change',
    desc: 'Scheduled PPF, GAC, CTO pre-filter, post-mineral, Bio Ceramic, or 100 GPD RO membrane swaps.',
  },
  {
    id: 'ro_maintenance',
    label: '7-Stage RO Tune-Up & Sanitization',
    shortLabel: 'RO Tune-Up',
    desc: 'Full housing sanitization, booster pump pressure check, tank air-charge calibration, and TDS verification.',
  },
  {
    id: 'other_issue',
    label: 'Diagnostics & Part Repair',
    shortLabel: 'Diagnostics',
    desc: 'On-site inspection for slow permeate flow, leakage, solenoid/pump noise, or elevated TDS output.',
  },
]

export const SUPPORT_TOPICS = [
  {
    id: 'delivery_dispatch',
    label: 'Delivery & Parcel Inquiry',
    desc: 'Dispatch updates, courier scheduling, or transit inspection for orders sent from Lahore.',
  },
  {
    id: 'warranty_claim',
    label: 'Pump & Electrical Warranty',
    desc: '1-year KPure booster pump, adapter, or pressure switch warranty support.',
  },
  {
    id: 'technical_help',
    label: 'Installation & Water Quality Help',
    desc: 'Raw water TDS guidance, setup assistance, or troubleshooting with our Lahore technicians.',
  },
]

export function makeRequestRef(kind = 'service') {
  const prefix = kind === 'support' ? 'SUP-KP' : 'SRV-KP'
  const dt = new Date(Date.now() + 5 * 60 * 60 * 1000)
  const yy = String(dt.getUTCFullYear()).slice(-2)
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(dt.getUTCDate()).padStart(2, '0')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')
  return `${prefix}-${yy}${mm}${dd}-${rand}`
}
