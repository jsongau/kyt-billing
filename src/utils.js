import { CDT } from './data.js'

export function money(cents) {
  return '$' + (cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function claimTotal(lines) {
  return lines.reduce((s, l) => s + (CDT[l.code]?.fee || 0), 0)
}

export function dialColor(score) {
  return score >= 100 ? 'var(--green)' : score >= 50 ? 'var(--gold)' : 'var(--red)'
}
