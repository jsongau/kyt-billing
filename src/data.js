// ====== Static data for the KYT OS billing prototype ======
// All mock. Real values come from the chart, eligibility (270/271), and Stedi.

export const CDT = {
  D0150: { d: 'Comprehensive oral evaluation — new patient', fee: 11000, cat: 'prev' },
  D0210: { d: 'Intraoral complete series (FMX)', fee: 13000, cat: 'prev' },
  D1110: { d: 'Prophylaxis — adult', fee: 15000, cat: 'prev' },
  D2950: { d: 'Core build-up, including any pins', fee: 35000, cat: 'major', tooth: '14', xray: true, narrative: true },
  D2740: { d: 'Crown — porcelain/ceramic', fee: 130000, cat: 'major', tooth: '14', xray: true, narrative: true },
}

// Procedure groups used by the split engine
export const PREVENTIVE_CODES = ['D0150', 'D0210', 'D1110']
export const MAJOR_CODES = ['D2950', 'D2740']
export const ALL_CODES = [...PREVENTIVE_CODES, ...MAJOR_CODES]

export const PATIENT = {
  name: 'Sarah Mitchell', dob: '07/22/1985', sex: 'Female', status: 'New patient',
  chart: 'KYT-04412', addr: '1820 Magnolia St, Fountain Valley, CA 92708', phone: '(714) 555-0142',
}

export const SUB = {
  rel: 'Self', name: 'Sarah Mitchell', dob: '07/22/1985',
  memberId: 'GRD884120773', group: '00471992',
}

export const PROV = {
  rendering: 'Isaac Sun, DDS', renderNpi: '1417403395',
  billing: 'Isaac J Sun INC', billNpi: '1801777859', tin: '33-4876001', taxonomy: '1223G0001X',
  addr: '11180 Warner Ave #251, Fountain Valley, CA 92708',
}

// Payers the office bills, with their Stedi IDs
export const PAYERS = [
  { name: 'Guardian', id: '64246' },
  { name: 'Delta Dental of California', id: 'CDCA1' },
  { name: 'Delta Dental (Texas)', id: 'CDTX1' },
  { name: 'Delta Dental (other state)', id: 'CDXX1' },
  { name: 'Ameritas', id: '47009' },
  { name: 'Aetna', id: '60054' },
  { name: 'Cigna', id: '62308' },
]

// KYT rule: Ameritas, and any Delta Dental that is NOT Delta Dental of California,
// require the primary subscriber's full information on the claim.
export function requiresPrimaryInfo(payerName) {
  if (!payerName) return false
  if (payerName === 'Ameritas') return true
  if (payerName.startsWith('Delta Dental') && !/California/i.test(payerName)) return true
  return false
}

// Per-claim mock 835 remittances, keyed by claim kind
export const ERA_PREVENTIVE = {
  payer: 'GUARDIAN LIFE INSURANCE CO', check: '06/26/2026', trace: 'STDI-2398812',
  lines: [
    ['D0150', 11000, 11000, ''],
    ['D0210', 13000, 13000, ''],
    ['D1110', 15000, 15000, ''],
  ],
  deductible: 0,
}
export const ERA_MAJOR = {
  payer: 'GUARDIAN LIFE INSURANCE CO', check: '07/02/2026', trace: 'STDI-2401140',
  lines: [
    ['D2950', 35000, 12500, 'CO-45'],
    ['D2740', 130000, 55000, 'CO-45'],
  ],
  deductible: 5000,
}

export const STAGES = [
  'Chart', 'Ready to Bill', 'Claim Form', 'Documents', 'Pre-Flight',
  'Submit 837D', 'Track', 'ERA 835', 'Posted',
]

export const ATT_TYPES = [
  'X-Rays', 'Intra-Oral Photograph', 'Periodontal Charts', 'Explanation of Benefits',
  'Narrative', 'Radiology Reports', 'Diagnostic Report', 'Referral Form', 'Dental Models', 'Other Attachments',
]

export const ATT_FILES = ['PA_tooth14_preop.jpg', 'BW_right_posterior.jpg', 'perio_chart.pdf', 'primary_EOB.pdf']

// Claim status vocabulary (mirrors iDentalSoft tabs + Stedi acks)
export const STATUS = {
  READY: 'Ready to Bill',
  ACCEPTED: 'Accepted by Stedi',     // 277CA from clearinghouse
  FORWARDED: 'Forwarded to carrier',  // In-Transit
  REJECTED: 'Rejected by carrier',    // Err/Rej/Denied
  OUTSTANDING: 'Pending payer',       // Outstanding / limbo
  PROCESSED: 'Processed',
  PAID: 'Paid',
}
