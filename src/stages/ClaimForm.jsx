import React from 'react'
import { useClaim } from '../store.jsx'
import { CDT, PATIENT, SUB, PROV } from '../data.js'
import { money, claimTotal } from '../utils.js'

function KV({ k, v, green }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v" style={green ? { color: 'var(--green)' } : undefined}>{v}</span>
    </div>
  )
}

export default function ClaimForm() {
  const { state, update, go, advance } = useClaim()

  const toggleMissing = (t) => {
    const m = state.missing.includes(t)
      ? state.missing.filter((x) => x !== t)
      : [...state.missing, t]
    update({ missing: m })
  }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 3 · Claim form (ADA 2019 / 837D)</div>
        <h2>The full dental claim — built from the chart</h2>
        <p>
          Every field the payer needs, pre-filled. This is the ADA claim you used to fill in iDentalSoft + Vyne —
          now it maps straight to Stedi's 837D.
        </p>
        <div className="replaces">Replaces: iDentalSoft "Claim Info" + Vyne ADA form → maps to <b>Stedi 837D JSON</b></div>
      </div>

      <div className="grid2">
        <div className="card">
          <div className="card-h">Patient information</div>
          <KV k="Name" v={PATIENT.name} />
          <KV k="DOB / Sex" v={`${PATIENT.dob} · ${PATIENT.sex}`} />
          <KV k="Status" v={PATIENT.status} />
          <KV k="Address" v={PATIENT.addr} />
          <KV k="Chart #" v={PATIENT.chart} />
        </div>
        <div className="card">
          <div className="card-h">Insurance / subscriber</div>
          <KV k="Payer" v={`${SUB.payer} (${SUB.type})`} />
          <KV k="Payer ID (Stedi)" v={SUB.payerId} />
          <KV k="Relationship" v={SUB.rel} />
          <KV k="Member ID" v={SUB.memberId} />
          <KV k="Group #" v={SUB.group} />
        </div>
        <div className="card">
          <div className="card-h">Billing provider</div>
          <KV k="Name" v={PROV.billing} />
          <KV k="NPI" v={PROV.billNpi} />
          <KV k="Tax ID" v={PROV.tin} />
          <KV k="Taxonomy" v={PROV.taxonomy} />
          <KV k="Address" v={PROV.addr} />
        </div>
        <div className="card">
          <div className="card-h">Rendering provider</div>
          <KV k="Name" v={PROV.rendering} />
          <KV k="NPI" v={PROV.renderNpi} />
          <KV k="Place of service" v="11 — Office" />
          <KV k="Transmission" v="Stedi 837D (electronic)" green />
          <KV k="Claim frequency" v="1 — Original" />
        </div>
      </div>

      <div className="card">
        <div className="card-h">Treatment details</div>
        <table className="tbl">
          <thead>
            <tr>
              <th>#</th><th>Proc date</th><th>Area / quad</th><th>Tooth</th><th>Surface</th>
              <th>Code</th><th>Qty</th><th>Description</th><th className="num">Fee</th>
            </tr>
          </thead>
          <tbody>
            {state.lines.map((l, i) => (
              <tr key={i}>
                <td>{i + 1}</td><td>06/18/2026</td><td>{l.area || '—'}</td>
                <td>{l.tooth || '—'}</td><td>{l.surface || '—'}</td>
                <td><b>{l.code}</b></td><td>{l.qty}</td><td>{CDT[l.code].d}</td>
                <td className="num">{money(CDT[l.code].fee)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={8}>Total fee</td><td className="num">{money(claimTotal(state.lines))}</td></tr>
          </tfoot>
        </table>
      </div>

      <div className="card">
        <div className="card-h">Missing teeth (click to mark — affects missing-tooth clause)</div>
        <div className="mt-grid">
          {Array.from({ length: 32 }, (_, i) => i + 1).map((t) => (
            <button
              key={t}
              className={'mt' + (state.missing.includes(t) ? ' on' : '')}
              onClick={() => toggleMissing(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 9 }}>
          None marked missing — no missing-tooth-clause conflict for the #14 crown (tooth is being restored, not replaced).
        </div>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(2)}>← Ready to Bill</button>
        <button className="btn btn-green" onClick={() => advance(4)}>Continue to documents →</button>
      </div>
    </>
  )
}
