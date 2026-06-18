import React from 'react'
import { useClaim } from '../store.jsx'
import { CDT, ALL_CODES, PATIENT, SUB, PROV } from '../data.js'
import { money, fmtDOS } from '../utils.js'

// Point-of-service invoice. Shows what the patient paid today and the
// balance still pending from the insurance EOB (835), before it arrives.
export default function Invoice({ onClose }) {
  const { state } = useClaim()

  // Estimate: preventive covered 100%, crowns 50%.
  let estIns = 0
  ALL_CODES.forEach((c) => { estIns += CDT[c].cat === 'prev' ? CDT[c].fee : Math.round(CDT[c].fee * 0.5) })
  const total = ALL_CODES.reduce((s, c) => s + CDT[c].fee, 0)
  const estPatient = total - estIns
  const paidToday = state.collected
  const patientRemaining = Math.max(0, estPatient - paidToday)
  const invoiceNo = 'INV-' + state.dos.replace(/-/g, '') + '-' + (PATIENT.chart.split('-')[1] || '0001')

  return (
    <div className="invoice-scrim" onClick={(e) => e.target.classList.contains('invoice-scrim') && onClose()}>
      <div className="invoice">
        <div className="inv-actions no-print">
          <button className="btn btn-green btn-sm" onClick={() => window.print()}>🖨 Print invoice</button>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>

        <div className="inv-head">
          <div>
            <div className="inv-practice">{PROV.practice}</div>
            <div className="inv-sub">{PROV.addr}</div>
            <div className="inv-sub">{PROV.phone} · TIN {PROV.tin}</div>
          </div>
          <div className="inv-meta">
            <div className="inv-title">PATIENT INVOICE</div>
            <div>Invoice #: <b>{invoiceNo}</b></div>
            <div>Date of service: <b>{fmtDOS(state.dos)}</b></div>
            <div>Provider: <b>{state.provider}</b></div>
          </div>
        </div>

        <div className="inv-bill">
          <div><span className="inv-lbl">Bill to</span><b>{PATIENT.name}</b> · DOB {PATIENT.dob} · Chart {PATIENT.chart}</div>
          <div><span className="inv-lbl">Insurance</span>{state.payer} · Member {SUB.memberId}</div>
        </div>

        <table className="inv-tbl">
          <thead><tr><th>Code</th><th>Description</th><th>Tooth</th><th className="r">Fee</th></tr></thead>
          <tbody>
            {ALL_CODES.map((c) => (
              <tr key={c}>
                <td>{c}</td><td>{CDT[c].d}</td><td>{CDT[c].tooth || '—'}</td>
                <td className="r">{money(CDT[c].fee)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={3}>Total charges</td><td className="r">{money(total)}</td></tr></tfoot>
        </table>

        <div className="inv-summary">
          <div className="inv-line"><span>Total charges</span><span>{money(total)}</span></div>
          <div className="inv-line"><span>Estimated insurance portion (pending)</span><span>({money(estIns)})</span></div>
          <div className="inv-line"><span>Estimated patient portion</span><span>{money(estPatient)}</span></div>
          <div className="inv-line paid"><span>Paid by patient today</span><span>− {money(paidToday)}</span></div>
          <div className="inv-line total"><span>Patient balance remaining</span><span>{money(patientRemaining)}</span></div>
          <div className="inv-line pending"><span>Balance pending from insurance (EOB / 835)</span><span>{money(estIns)}</span></div>
        </div>

        <div className="inv-note">
          <b>This is an estimate.</b> The patient paid {money(paidToday)} today toward their estimated portion. The
          remaining <b>{money(estIns)}</b> is pending the insurance carrier's payment. When the EOB (835) is received,
          the account is reconciled — any overpayment is refunded to the patient and any underpayment is billed.
        </div>
        <div className="inv-foot">Thank you. Questions about this invoice? Call {PROV.phone}.</div>
      </div>
    </div>
  )
}
