import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { DASHBOARD_LEDGER, PROV, todayISO } from '../data.js'
import { money, fmtDOS } from '../utils.js'

const sorted = [...DASHBOARD_LEDGER].sort((a, b) => a.dos.localeCompare(b.dos))
const EARLIEST = sorted[0].dos

function ageDaysOf(dos) {
  return Math.max(0, Math.floor((Date.now() - new Date(dos).getTime()) / 86400000))
}
function bucketOf(days) {
  if (days <= 30) return '0–30'
  if (days <= 60) return '31–60'
  if (days <= 90) return '61–90'
  return '91+'
}
function balanceOf(r) { return r.insurancePending + r.patientPending }
function statusOf(r) {
  if (balanceOf(r) === 0) return { t: 'Paid in full', c: 'ok' }
  if (ageDaysOf(r.dos) > 90) return { t: 'Overdue 91+', c: 'bad' }
  if (r.insurancePending > 0 && r.patientPending === 0) return { t: 'Pending payer', c: 'warn' }
  if (r.patientPending > 0) return { t: 'Patient owes', c: 'warn' }
  return { t: 'Open', c: 'muted' }
}
const totalsOf = (rows) => rows.reduce((t, r) => ({
  charges: t.charges + r.charges,
  insPaid: t.insPaid + r.insurancePaid,
  patPaid: t.patPaid + r.patientPaid,
  insPending: t.insPending + r.insurancePending,
  patPending: t.patPending + r.patientPending,
}), { charges: 0, insPaid: 0, patPaid: 0, insPending: 0, patPending: 0 })

function firstOfMonth() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10) }

export default function BillingDashboard() {
  const [from, setFrom] = useState(EARLIEST)
  const [to, setTo] = useState(todayISO())
  const [showStatement, setShowStatement] = useState(false)

  const rows = sorted.filter((r) => r.dos >= from && r.dos <= to)
  const t = totalsOf(rows)
  const balanceDue = t.insPending + t.patPending

  const buckets = { '0–30': 0, '31–60': 0, '61–90': 0, '91+': 0 }
  rows.forEach((r) => { buckets[bucketOf(ageDaysOf(r.dos))] += balanceOf(r) })

  return (
    <div className="wrap">
      <div className="stage-h">
        <div className="e">Insurance · accounts receivable</div>
        <h2>Billing Dashboard</h2>
        <p>{PROV.practice} — filter by date to see insurance paid vs. patient collected, outstanding balances, and aging.
          Print a statement for any day, month, or span.</p>
      </div>

      {/* date filter */}
      <div className="card ar-filter">
        <div className="field"><span className="l">From</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div className="field"><span className="l">To</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        <div className="ar-quick">
          <button className="btn btn-ghost btn-sm" onClick={() => { setFrom(todayISO()); setTo(todayISO()) }}>Today</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { setFrom(firstOfMonth()); setTo(todayISO()) }}>This month</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { setFrom(EARLIEST); setTo(todayISO()) }}>All</button>
        </div>
        <button className="btn btn-green btn-sm ar-print" onClick={() => setShowStatement(true)}>🖨 Print statement</button>
      </div>

      {/* paid summary */}
      <div className="ar-kpis">
        <div className="kpi"><div className="kb">Charges (range)</div><div className="kv">{money(t.charges)}</div></div>
        <div className="kpi"><div className="kb">Paid by insurance</div><div className="kv cyan">{money(t.insPaid)}</div></div>
        <div className="kpi"><div className="kb">Collected from patient</div><div className="kv green">{money(t.patPaid)}</div></div>
        <div className="kpi"><div className="kb">Balance due</div><div className="kv neg">{money(balanceDue)}</div></div>
      </div>

      {/* aging */}
      <div className="ar-aging" style={{ marginTop: 14 }}>
        <div className="ar-cell"><div className="ab">0–30 days</div><div className="av">{money(buckets['0–30'])}</div></div>
        <div className="ar-cell"><div className="ab">31–60 days</div><div className="av">{money(buckets['31–60'])}</div></div>
        <div className="ar-cell"><div className="ab">61–90 days</div><div className="av">{money(buckets['61–90'])}</div></div>
        <div className="ar-cell"><div className="ab">91+ days</div><div className="av neg">{money(buckets['91+'])}</div></div>
        <div className="ar-cell total"><div className="ab">Patient / Insurance pending</div><div className="av">{money(t.patPending)} / {money(t.insPending)}</div></div>
      </div>

      {/* ledger (anonymized) */}
      <div className="card" style={{ padding: 0, marginTop: 18 }}>
        <div className="sect-h" style={{ padding: '14px 18px' }}>
          <div className="ttl">Ledger <span className="ct">({rows.length} in range)</span></div>
          <div className="hint">{fmtDOS(from)} – {fmtDOS(to)} · anonymized to patient ID</div>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th>Patient ID</th><th>DOS</th><th>Provider</th>
              <th className="num">Charges</th><th className="num">Ins paid</th><th className="num">Patient paid</th>
              <th className="num">Balance</th><th>Aging</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={9} className="empty">No visits in this date range.</td></tr>}
            {rows.map((r) => {
              const st = statusOf(r); const bal = balanceOf(r); const age = ageDaysOf(r.dos)
              return (
                <tr key={r.patientId}>
                  <td style={{ fontWeight: 600 }}>#{r.patientId}</td>
                  <td>{fmtDOS(r.dos)}</td>
                  <td style={{ color: 'var(--text2)' }}>{r.provider}</td>
                  <td className="num">{money(r.charges)}</td>
                  <td className="num" style={{ color: r.insurancePaid ? 'var(--cyan)' : 'var(--muted)' }}>{money(r.insurancePaid)}</td>
                  <td className="num" style={{ color: r.patientPaid ? 'var(--green)' : 'var(--muted)' }}>{money(r.patientPaid)}</td>
                  <td className="num" style={{ fontWeight: 700 }}>{money(bal)}</td>
                  <td style={{ color: age > 90 ? 'var(--pink)' : 'var(--text2)' }}>{age}d · {bucketOf(age)}</td>
                  <td><span className={'spill ' + st.c}>{st.t}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showStatement && createPortal(
        <Statement rows={rows} from={from} to={to} totals={t} balanceDue={balanceDue} onClose={() => setShowStatement(false)} />,
        document.body,
      )}
    </div>
  )
}

function Statement({ rows, from, to, totals, balanceDue, onClose }) {
  return (
    <div className="invoice-scrim" onClick={(e) => e.target.classList.contains('invoice-scrim') && onClose()}>
      <div className="invoice">
        <div className="inv-actions no-print">
          <button className="btn btn-green btn-sm" onClick={() => window.print()}>🖨 Print</button>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
        <div className="inv-head">
          <div>
            <div className="inv-practice">{PROV.practice}</div>
            <div className="inv-sub">{PROV.addr}</div>
            <div className="inv-sub">{PROV.phone} · TIN {PROV.tin}</div>
          </div>
          <div className="inv-meta">
            <div className="inv-title">BILLING STATEMENT</div>
            <div>Period: <b>{fmtDOS(from)} – {fmtDOS(to)}</b></div>
            <div>Visits: <b>{rows.length}</b></div>
          </div>
        </div>

        <table className="inv-tbl">
          <thead><tr><th>Patient ID</th><th>DOS</th><th>Provider</th><th className="r">Charges</th><th className="r">Ins paid</th><th className="r">Patient paid</th><th className="r">Balance</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.patientId}>
                <td>#{r.patientId}</td><td>{fmtDOS(r.dos)}</td><td>{r.provider}</td>
                <td className="r">{money(r.charges)}</td><td className="r">{money(r.insurancePaid)}</td>
                <td className="r">{money(r.patientPaid)}</td><td className="r">{money(r.insurancePending + r.patientPending)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={3}>Totals</td><td className="r">{money(totals.charges)}</td><td className="r">{money(totals.insPaid)}</td><td className="r">{money(totals.patPaid)}</td><td className="r">{money(balanceDue)}</td></tr></tfoot>
        </table>

        <div className="inv-summary">
          <div className="inv-line"><span>Paid by insurance</span><span>{money(totals.insPaid)}</span></div>
          <div className="inv-line paid"><span>Collected from patient</span><span>{money(totals.patPaid)}</span></div>
          <div className="inv-line total"><span>Balance due</span><span>{money(balanceDue)}</span></div>
        </div>
        <div className="inv-foot">Generated by KYT OS · {fmtDOS(from)} – {fmtDOS(to)} · Questions? {PROV.phone}</div>
      </div>
    </div>
  )
}
