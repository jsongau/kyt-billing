// ====== Static data for the KYT OS billing prototype ======
// All mock. Real values come from the chart, eligibility (270/271), and Stedi.

export const CDT = {
  D0150: { d: 'Comprehensive oral evaluation — new patient', fee: 11000, cat: 'prev' },
  D0210: { d: 'Intraoral complete series (FMX)', fee: 13000, cat: 'prev' },
  D1110: { d: 'Prophylaxis — adult', fee: 15000, cat: 'prev' },
  D2950: { d: 'Core build-up, including any pins', fee: 35000, cat: 'major', tooth: true, xray: true, narrative: true },
  D2740: { d: 'Crown — porcelain/ceramic', fee: 130000, cat: 'major', tooth: true, xray: true, narrative: true },
}

export const PATIENT = {
  name: 'Sarah Mitchell', dob: '07/22/1985', sex: 'Female', status: 'New patient',
  chart: 'KYT-04412', addr: '1820 Magnolia St, Fountain Valley, CA 92708', phone: '(714) 555-0142',
}

export const SUB = {
  rel: 'Self', name: 'Sarah Mitchell', dob: '07/22/1985',
  memberId: 'GRD884120773', group: '00471992', payer: 'Guardian', payerId: '64246', type: 'PPO',
}

export const PROV = {
  rendering: 'Isaac Sun, DDS', renderNpi: '1417403395',
  billing: 'Isaac J Sun INC', billNpi: '1801777859', tin: '33-4876001', taxonomy: '1223G0001X',
  addr: '11180 Warner Ave #251, Fountain Valley, CA 92708',
}

export const LINES = [
  { code: 'D0150', tooth: '', surface: '', area: '', qty: 1 },
  { code: 'D0210', tooth: '', surface: '', area: '', qty: 1 },
  { code: 'D1110', tooth: '', surface: '', area: '', qty: 1 },
  { code: 'D2950', tooth: '14', surface: '', area: '', qty: 1 },
  { code: 'D2740', tooth: '14', surface: '', area: '', qty: 1 },
]

// Mock 835 remittance returned for Sarah's claim
export const ERA = {
  payer: 'GUARDIAN LIFE INSURANCE CO', check: '06/26/2026', amount: 106500, trace: 'STDI-2398812',
  lines: [
    ['D0150', 11000, 11000, ''],
    ['D0210', 13000, 13000, ''],
    ['D1110', 15000, 15000, ''],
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
