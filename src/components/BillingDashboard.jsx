import React from 'react'
import { DASHBOARD_PATIENTS, PROV } from '../data.js'
import { money, fmtDOS } from '../utils.js'

function bucketOf(days) {
  if (days <= 30) return '0–30'
  if (days <= 60) return '31–60'
  if (days <= 90) return '61–90'
  return '91+'
}
function rowBalance(p) { return p.patientPending + p.insurancePending }
function rowStatus(p) {
  if (rowBalance(p) === 0) return { t: 'Paid in full', c: 'ok' }
  if (p.ageDays > 90) return { t: 'Overdue 91+', c: 'bad' }
  if (p.insurancePending > 0 && p.patientPending === 0) return { t: 'Pending payer', c: 'warn' }
  if (p.patientPending > 0) return { t: 'Patient owes', c: 'warn' }
  return { t: 'Open', c: 'muted' }
}

export default function BillingDashboard() {
  const rows = DASHBOARD_PATIENTS
  const buckets = { '0–30': 0, '31–60': 0, '61–90': 0, '91+': 0 }
  rows.forEach((p) => { buckets[bucketOf(p.ageDays)] += rowBalance(p) })
  const balanceDue = rows.reduce((s, p) => s + rowBalance(p), 0)
  const patientBalance = rows.reduce((s, p) => s + p.patientPending, 0)
  const insBalance = rows.reduce((s, p) => s + p.insurancePending, 0)
  const totalCharges = rows.reduce((s, p) => s + p.charges, 0)

  return (
    <div className="wrap">
      <div className="stage-h">
        <div className="e">Insurance · accounts receivable</div>
        <h2>Billing Dashboard</h2>
        <p>{PROV.practice} — outstanding balances, aging, and the patient ledger across the practice. Mirrors the
          iDentalSoft statement view (aging buckets, patient vs insurance balance) inside KYT OS.</p>
      </div>

      {/* aging buckets */}
      <div className="ar-aging">
        <div className="ar-cell"><div className="ab">0–30 days</div><div className="av">{money(buckets['0–30'])}</div></div>
        <div className="ar-cell"><div className="ab">31–60 days</div><div className="av">{money(buckets['31–60'])}</div></div>
        <div className="ar-cell"><div className="ab">61–90 days</div><div className="av">{money(buckets['61–90'])}</div></div>
        <div className="ar-cell"><div className="ab">91+ days</div><div className="av neg">{money(buckets['91+'])}</div></div>
        <div className="ar-cell total"><div className="ab">Balance due</div><div className="av">{money(balanceDue)}</div></div>
      </div>

      {/* KPI cards */}
      <div className="ar-kpis">
        <div className="kpi"><div className="kb">Total charges (period)</div><div className="kv">{money(totalCharges)}</div></div>
        <div className="kpi"><div className="kb">Patient balance</div><div className="kv gold">{money(patientBalance)}</div></div>
        <div className="kpi"><div className="kb">Est. insurance balance</div><div className="kv cyan">{money(insBalance)}</div></div>
        <div className="kpi"><div className="kb">Accounts in 91+ aging</div><div className="kv neg">{rows.filter((p) => p.ageDays > 90 && rowBalance(p) > 0).length}</div></div>
      </div>

      {/* ledger */}
      <div className="card" style={{ padding: 0, marginTop: 18 }}>
        <div className="sect-h" style={{ padding: '14px 18px' }}>
          <div className="ttl">Patient ledger <span className="ct">({rows.length})</span></div>
          <div className="hint">Outstanding balances by patient · click-through would open each statement</div>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th>Patient</th><th>ID</th><th>Last DOS</th><th>Provider</th>
              <th className="num">Charges</th><th className="num">Patient pending</th><th className="num">Ins pending</th>
              <th className="num">Balance</th><th>Aging</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const st = rowStatus(p)
              const bal = rowBalance(p)
              return (
                <tr key={p.patientId}>
                  <td style={{ color: 'var(--green)', fontWeight: 600 }}>{p.name}</td>
                  <td style={{ color: 'var(--muted)' }}>{p.patientId}</td>
                  <td>{fmtDOS(p.dos)}</td>
                  <td style={{ color: 'var(--text2)' }}>{p.provider}</td>
                  <td className="num">{money(p.charges)}</td>
                  <td className="num" style={{ color: p.patientPending ? 'var(--gold)' : 'var(--muted)' }}>{money(p.patientPending)}</td>
                  <td className="num" style={{ color: p.insurancePending ? 'var(--cyan)' : 'var(--muted)' }}>{money(p.insurancePending)}</td>
                  <td className="num" style={{ fontWeight: 700 }}>{money(bal)}</td>
                  <td style={{ color: p.ageDays > 90 ? 'var(--pink)' : 'var(--text2)' }}>{p.ageDays}d · {bucketOf(p.ageDays)}</td>
                  <td><span className={'spill ' + st.c}>{st.t}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="split-note" style={{ marginTop: 16 }}>
        This is a direction-style dashboard for Dr. Sun. In production it reads live from the claims table — every claim
        the cycle posts (and its ERA reconciliation) feeds these balances and aging buckets automatically.
      </div>
    </div>
  )
}
