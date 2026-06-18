import React from 'react'
import { useClaim } from '../store.jsx'
import { CDT, PATIENT, SUB, PROV, PAYERS, requiresPrimaryInfo } from '../data.js'
import { money, codesTotal } from '../utils.js'

function KV({ k, v, green }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v" style={green ? { color: 'var(--green)' } : undefined}>{v}</span>
    </div>
  )
}

export default function ClaimForm() {
  const { state, activeClaim, update, go, advance } = useClaim()
  const payer = PAYERS.find((p) => p.name === state.payer)
  const needPrimary = requiresPrimaryInfo(state.payer)

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 3 · Claim form (ADA 2019 / 837D)</div>
        <h2>{activeClaim.label}</h2>
        <p>
          Every field the payer needs, pre-filled. This is the ADA claim you used to fill in iDentalSoft + Vyne —
          now it maps straight to Stedi's 837D.
        </p>
      </div>

      <div className="card">
        <div className="card-h">Payer</div>
        <div className="field" style={{ maxWidth: 360, marginBottom: 0 }}>
          <span className="l">Insurance carrier</span>
          <select value={state.payer} onChange={(e) => update({ payer: e.target.value })}>
            {PAYERS.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
        </div>
        {needPrimary && (
          <div className="warn-banner" style={{ marginTop: 12 }}>
            ⚠ <b>{state.payer}</b> requires the <b>primary subscriber's full information</b> (name, DOB, member ID) on the
            claim — not just the patient. Confirm the subscriber block below is complete before submitting, or the
            carrier will reject it.
          </div>
        )}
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
        <div className={'card' + (needPrimary ? ' card-flag' : '')}>
          <div className="card-h">Primary subscriber {needPrimary && <span className="req-tag">required by {state.payer}</span>}</div>
          <KV k="Payer" v={`${state.payer}`} />
          <KV k="Payer ID (Stedi)" v={payer ? payer.id : '—'} />
          <KV k="Relationship" v={SUB.rel} />
          <KV k="Subscriber name" v={SUB.name} />
          <KV k="Subscriber DOB" v={SUB.dob} />
          <KV k="Member ID" v={SUB.memberId} />
          <KV k="Group #" v={SUB.group} />
        </div>
        <div className="card">
          <div className="card-h">Billing provider</div>
          <KV k="Name" v={PROV.billing} />
          <KV k="NPI" v={PROV.billNpi} />
          <KV k="Tax ID" v={PROV.tin} />
          <KV k="Taxonomy" v={PROV.taxonomy} />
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
        <div className="card-h">Treatment details — {activeClaim.label}</div>
        <table className="tbl">
          <thead>
            <tr><th>#</th><th>Proc date</th><th>Tooth</th><th>Code</th><th>Qty</th><th>Description</th><th className="num">Fee</th></tr>
          </thead>
          <tbody>
            {activeClaim.codes.map((c, i) => (
              <tr key={c}>
                <td>{i + 1}</td><td>06/18/2026</td><td>{CDT[c].tooth || '—'}</td>
                <td><b>{c}</b></td><td>1</td><td>{CDT[c].d}</td>
                <td className="num">{money(CDT[c].fee)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={6}>Total fee</td><td className="num">{money(codesTotal(activeClaim.codes))}</td></tr>
          </tfoot>
        </table>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(2)}>← Ready to Bill</button>
        <button className="btn btn-green" onClick={() => advance(4)}>Continue to documents →</button>
      </div>
    </>
  )
}
