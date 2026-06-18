import { CDT, SUB, PAYERS, requiresPrimaryInfo } from './data.js'
import { codesTotal, money } from './utils.js'

// Pure function: a claim + payer -> { score, band, issues, canSubmit }
export function preflight(claim, payerName) {
  const issues = []
  let hard = false
  const push = (sev, m, h) => { issues.push({ sev, m }); if (h) hard = true }

  const payer = PAYERS.find((p) => p.name === payerName)

  push('pass', 'Patient demographics complete (Sarah Mitchell, DOB 07/22/1985)')
  push('pass', `Subscriber + member ID present (${SUB.memberId})`)
  if (payer) push('pass', `Payer ID selected — Stedi ${payer.id} (${payer.name})`)
  else push('fail', 'Payer not selected', true)

  // Payer rule: Ameritas / Delta non-CA require primary subscriber info
  if (requiresPrimaryInfo(payerName)) {
    push('warn', `${payerName} requires the PRIMARY subscriber's full info (name, DOB, member ID) — confirm before submitting`)
  }

  push('pass', 'Billing + rendering provider, NPI, Tax ID present')
  push('pass', 'Date of service valid (06/18/2026)')
  push('pass', `${claim.codes.length} procedure line(s) with fees (${money(codesTotal(claim.codes))})`)

  const needsTooth = claim.codes.filter((c) => CDT[c].tooth)
  if (needsTooth.length) push('pass', 'Tooth number present on major procedures (#14)')

  const needsXray = claim.codes.some((c) => CDT[c].xray)
  if (needsXray) {
    const hasXray = claim.attachments.some((a) => a.type === 'X-Rays')
    if (hasXray) push('pass', 'X-ray attached for crown/build-up')
    else push('warn', 'X-ray required for D2740/D2950 (crown) — attach before submitting')
  } else {
    push('pass', 'No x-ray required for this claim (preventive/diagnostic)')
  }

  const needsNarr = claim.codes.some((c) => CDT[c].narrative)
  if (needsNarr) {
    if (claim.narrative && claim.signed) push('pass', 'Narrative written and provider-signed')
    else if (claim.narrative) push('warn', 'Narrative present but not provider-signed')
    else push('warn', 'Narrative required for major procedures')
  } else {
    push('pass', 'No narrative required for this claim (preventive/diagnostic)')
  }

  let score = 100 - issues.filter((i) => i.sev === 'fail').length * 22 - issues.filter((i) => i.sev === 'warn').length * 7
  if (hard) score = Math.min(score, 45)
  score = Math.max(0, Math.min(100, score))

  const band = score >= 100 ? 'Ready' : score >= 80 ? 'Minor warning' : score >= 50 ? 'Needs review' : 'Blocked'
  return { score, band, issues, canSubmit: score >= 80 && !hard }
}
