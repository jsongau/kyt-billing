import React from 'react'
import { useClaim } from '../store.jsx'
import { CDT, ALL_CODES, DOCTORS, todayISO } from '../data.js'
import { money, codesTotal } from '../utils.js'

const UPPER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
const LOWER = [32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17]
const TX_TEETH = { 14: 'Crown + build-up' }

function Tooth({ t }) {
  const tx = TX_TEETH[t]
  return (
    <div className={'tooth ' + (tx ? 'tx' : 'prev')}>
      <div className="box" title={tx || 'Exam / cleaning'}>{tx ? '★' : ''}</div>
      <div className="nm">{t}</div>
    </div>
  )
}

export default function Chart() {
  const { state, update, advance } = useClaim()

  const pickDoctor = (name) => {
    const doc = DOCTORS.find((dd) => dd.name === name) || DOCTORS[0]
    update({ provider: doc.name, providerNpi: doc.npi })
  }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 1 · Treatment chart</div>
        <h2>Completed treatment — mark codes &amp; send to billing</h2>
        <p>
          The visit is charted in iDentalSoft-style: an exam, full x-rays, a cleaning, plus a crown and
          build-up on tooth #14. When the provider marks the ADA codes complete, KYT OS drafts the claim automatically.
        </p>
        <div className="replaces">Replaces: iDentalSoft chart + treatment plan → now feeds <b>KYT OS Ready to Bill</b></div>
      </div>

      <div className="card">
        <div className="card-h">Visit setup</div>
        <div className="visit-setup">
          <div className="field">
            <span className="l">Date of service</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="date" value={state.dos} onChange={(e) => update({ dos: e.target.value })} />
              <button className="btn btn-ghost btn-sm" onClick={() => update({ dos: todayISO() })}>Today</button>
            </div>
          </div>
          <div className="field">
            <span className="l">Rendering doctor</span>
            <select value={state.provider} onChange={(e) => pickDoctor(e.target.value)}>
              {DOCTORS.map((dd) => <option key={dd.name}>{dd.name}</option>)}
            </select>
          </div>
          <div className="field">
            <span className="l">NPI</span>
            <input value={state.providerNpi} readOnly />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">Odontogram</div>
        <div className="arch-lab">Upper arch</div>
        <div className="arch">{UPPER.map((t) => <Tooth key={t} t={t} />)}</div>
        <div className="arch-lab">Lower arch</div>
        <div className="arch">{LOWER.map((t) => <Tooth key={t} t={t} />)}</div>
        <div className="legend">
          <span><i style={{ background: 'var(--gold)' }} />Tooth #14 — crown + build-up (needs x-ray + narrative)</span>
          <span><i style={{ background: 'var(--green-d)' }} />Full-mouth preventive (exam, FMX, cleaning)</span>
        </div>
      </div>

      <div className="card">
        <div className="card-h">Treatment plan — completed procedures</div>
        <table className="tbl">
          <thead>
            <tr><th>Code</th><th>Tooth</th><th>Description</th><th>Category</th><th className="num">Fee</th><th>Status</th></tr>
          </thead>
          <tbody>
            {ALL_CODES.map((c) => (
              <tr key={c}>
                <td><b>{c}</b></td>
                <td>{CDT[c].tooth || '—'}</td>
                <td>{CDT[c].d}</td>
                <td><span className={'pill ' + CDT[c].cat}>{CDT[c].cat === 'prev' ? 'Preventive' : 'Major'}</span></td>
                <td className="num">{money(CDT[c].fee)}</td>
                <td><span className="cstat C">C</span></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={4}>Total fee</td><td className="num">{money(codesTotal(ALL_CODES))}</td><td /></tr>
          </tfoot>
        </table>
      </div>

      <div className="nav-row">
        <button className="btn btn-green" onClick={() => advance(2)}>Mark complete → send to billing →</button>
      </div>
    </>
  )
}
