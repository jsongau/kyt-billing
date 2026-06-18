import { CDT } from './data.js'

export function money(cents) {
  return '$' + (cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function codesTotal(codes) {
  return codes.reduce((s, c) => s + (CDT[c]?.fee || 0), 0)
}

export function dialColor(score) {
  return score >= 100 ? 'var(--green)' : score >= 50 ? 'var(--gold)' : 'var(--red)'
}

// YYYY-MM-DD -> MM/DD/YYYY for display
export function fmtDOS(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${m}/${d}/${y}`
}

// Color class for a status pill
export function statusClass(status) {
  switch (status) {
    case 'Paid':
    case 'Processed':
    case 'Forwarded to carrier':
    case 'Accepted by Stedi':
      return 'ok'
    case 'Rejected by carrier':
      return 'bad'
    case 'Pending payer':
      return 'warn'
    default:
      return 'muted'
  }
}
