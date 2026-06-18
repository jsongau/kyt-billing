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

// Billing entity (the practice)
export const PROV = {
  billing: 'Isaac J Sun INC', billNpi: '1801777859', tin: '33-4876001', taxonomy: '1223G0001X',
  addr: '11180 Warner Ave #251, Fountain Valley, CA 92708',
  practice: 'KYT Dental Services', phone: '(714) 555-0188',
}

// Rendering providers the office can bill under
export const DOCTORS = [
  { name: 'Isaac Sun, DDS', npi: '1417403395' },
  { name: 'Andy Cheong, DDS', npi: '1538291746' },
  { name: 'Tony Montana, DDS', npi: '1629384750' },
  { name: 'Rice Gumball, DDS', npi: '1740582937' },
]

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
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

// Per-claim mock 835 remittances, keyed by claim kind.
// Each line: { code, billed, allowed, insPaid, writeoff, deductible, patient, adj }
// Identity per line: allowed = insPaid + writeoff(0 here is contractual) ... we track:
//   billed  = office fee
//   allowed = PPO-negotiated amount (billed - writeoff)
//   insPaid = what insurance paid
//   patient = patient responsibility (deductible + coinsurance)
// Preventive = 100% coverage, patient $0.
export const ERA_PREVENTIVE = {
  payer: 'GUARDIAN LIFE INSURANCE CO', check: '06/26/2026', trace: 'STDI-2398812',
  lines: [
    { code: 'D0150', billed: 11000, allowed: 11000, insPaid: 11000, writeoff: 0, deductible: 0, patient: 0, adj: '' },
    { code: 'D0210', billed: 13000, allowed: 13000, insPaid: 13000, writeoff: 0, deductible: 0, patient: 0, adj: '' },
    { code: 'D1110', billed: 15000, allowed: 15000, insPaid: 15000, writeoff: 0, deductible: 0, patient: 0, adj: '' },
  ],
}
// Major = 50% coverage on crowns. $50 deductible applied to the build-up.
//  D2950: billed $350, allowed $300 (write-off $50). Deductible $50, then 50% -> ins $125, patient $175.
//  D2740: billed $1,300, allowed $1,100 (write-off $200). 50% -> ins $550, patient $550.
//  Major patient responsibility = $175 + $550 = $725.
export const ERA_MAJOR = {
  payer: 'GUARDIAN LIFE INSURANCE CO', check: '07/02/2026', trace: 'STDI-2401140',
  lines: [
    { code: 'D2950', billed: 35000, allowed: 30000, insPaid: 12500, writeoff: 5000, deductible: 5000, patient: 17500, adj: 'CO-45' },
    { code: 'D2740', billed: 130000, allowed: 110000, insPaid: 55000, writeoff: 20000, deductible: 0, patient: 55000, adj: 'CO-45' },
  ],
}

// What the office estimated + collected from the patient at the time of service.
// The treatment-plan estimate used a rough 50% of the crown fee ($1,650 x 50% = $825),
// so the office collected $825 up front. The 835 later shows the patient truly owes $725
// (because the PPO write-offs lowered the allowed amount) -> the patient OVERPAID by $100.
export const PATIENT_ESTIMATE = 82500   // estimated patient portion shown on the treatment plan
export const DEFAULT_COLLECTED = 82500  // amount actually collected at the visit (editable)

export const STAGES = [
  'Chart', 'Ready to Bill', 'Claim Form', 'Documents', 'Pre-Flight',
  'Submit 837D', 'Track', 'ERA 835', 'Posted',
]

export const ATT_TYPES = [
  'X-Rays', 'Intra-Oral Photograph', 'Periodontal Charts', 'Explanation of Benefits',
  'Narrative', 'Radiology Reports', 'Diagnostic Report', 'Referral Form', 'Dental Models', 'Other Attachments',
]

export const ATT_FILES = ['PA_tooth14_preop.jpg', 'BW_right_posterior.jpg', 'perio_chart.pdf', 'primary_EOB.pdf']

// Practice-wide billing dashboard mock ledger (anonymized — patient IDs only).
// charges = insurancePaid + patientPaid + insurancePending + patientPending (ignoring write-offs).
// balance (outstanding) = insurancePending + patientPending. Aging computed from dos.
export const DASHBOARD_LEDGER = [
  { patientId: 799, dos: '2026-06-18', provider: 'Isaac Sun, DDS',    charges: 204000, insurancePaid: 0,     patientPaid: 82500, insurancePending: 106500, patientPending: 0 },
  { patientId: 820, dos: '2026-06-16', provider: 'Andy Cheong, DDS',  charges: 55000,  insurancePaid: 38000, patientPaid: 17000, insurancePending: 0,      patientPending: 0 },
  { patientId: 812, dos: '2026-06-12', provider: 'Tony Montana, DDS', charges: 140000, insurancePaid: 70000, patientPaid: 70000, insurancePending: 0,      patientPending: 0 },
  { patientId: 805, dos: '2026-06-05', provider: 'Isaac Sun, DDS',    charges: 22000,  insurancePaid: 22000, patientPaid: 0,     insurancePending: 0,      patientPending: 0 },
  { patientId: 800, dos: '2026-05-14', provider: 'Isaac Sun, DDS',    charges: 231230, insurancePaid: 0,     patientPaid: 60000, insurancePending: 0,      patientPending: 111230 },
  { patientId: 781, dos: '2026-04-10', provider: 'Andy Cheong, DDS',  charges: 25000,  insurancePaid: 0,     patientPaid: 0,     insurancePending: 25000,  patientPending: 0 },
  { patientId: 744, dos: '2026-03-09', provider: 'Rice Gumball, DDS', charges: 165000, insurancePaid: 60000, patientPaid: 0,     insurancePending: 25000,  patientPending: 80000 },
  { patientId: 777, dos: '2026-02-20', provider: 'Isaac Sun, DDS',    charges: 90000,  insurancePaid: 45000, patientPaid: 30000, insurancePending: 0,      patientPending: 15000 },
]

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
