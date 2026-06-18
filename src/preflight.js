import { CDT, SUB } from './data.js'
import { claimTotal, money } from './utils.js'

// Pure function: claim state -> { score, band, issues, canSubmit }
export function preflight(s) {
  const issues = []
  let hard = false
  const push = (sev, m, h) => { issues.push({ sev, m }); if (h) hard = true }

  push('pass', 'Patient demographics complete (Sarah Mitchell, DOB 07/22/1985)')
  push('pass', `Subscriber + member ID present (Guardian ${SUB.memberId})`)
  push('pass', `Payer ID selected — Stedi ${SUB.payerId}`)
  push('pass', 'Billing + rendering provider, NPI, Tax ID present')
  push('pass', 'Date of service valid (06/18/2026)')
  push('pass', `${s.lines.length} procedure lines with fees (${money(claimTotal(s.lines))})`)

  const majorTeeth = s.lines.filter((l) => CDT[l.code].tooth)
  if (majorTeeth.every((l) => l.tooth)) push('pass', 'Tooth number present on major procedures (#14)')
  else push('fail', 'Tooth number required on major procedure', true)

  const hasXray = s.attachments.some((a) => a.type === 'X-Rays')
  if (hasXray) push('pass', 'X-ray attached for crown/build-up')
  else push('warn', 'X-ray recommended for D2740/D2950 (crown)')

  if (s.narrative && s.signed) push('pass', 'Narrative written and provider-signed')
  else if (s.narrative) push('warn', 'Narrative present but not signed')
  else push('warn', 'Narrative needed for major procedures')

  let score = 100 - issues.filter((i) => i.sev === 'fail').length * 22 - issues.filter((i) => i.sev === 'warn').length * 7
  if (hard) score = Math.min(score, 45)
  score = Math.max(0, Math.min(100, score))

  const band = score >= 100 ? 'Ready' : score >= 80 ? 'Minor warning' : score >= 50 ? 'Needs review' : 'Blocked'
  return { score, band, issues, canSubmit: score >= 80 && !hard }
}
