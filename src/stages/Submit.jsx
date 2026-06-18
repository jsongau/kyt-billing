import React from 'react'
import { useClaim } from '../store.jsx'
import { PATIENT, SUB } from '../data.js'
import { money, claimTotal } from '../utils.js'

export default function Submit() {
  const { state, update, go, advance, toast } = useClaim()
  const submitted = !!state.pcn

  const doSubmit = () => {
    const pcn = Math.random().toString(36).slice(2, 10)
    const trace = 'STDI-' + Math.floor(2390000 + Math.random() * 9000)
    update({ pcn, trace, submittedAt: new Date().toLocaleString(), status: 'Accepted by Stedi' })
    toast('837D accepted by Stedi — 277CA Accepted', true)
  }

  if (!submitted) {
    return (
      <>
        <div className="stage-h">
          <div className="e">Step 6 · Submit</div>
          <h2>Send the 837D to Stedi</h2>
          <p>
            This is the step that replaces Vyne's "iClaim sent." KYT OS serializes the claim to Stedi's 837D JSON,
            attaches an idempotency key, and submits. Stedi validates, returns a 277CA, and routes to Guardian.
          </p>
          <div className="replaces">Replaces: Vyne "iClaim sent · status Billed" → now <b>Stedi 837D + 277CA</b></div>
        </div>

        <div className="card">
          <div className="card-h">Final review</div>
          <div className="kv"><span className="k">Patient</span><span className="v">{PATIENT.name}</span></div>
          <div className="kv"><span className="k">Payer</span><span className="v">{SUB.payer} · {SUB.payerId}</span></div>
          <div className="kv"><span className="k">Procedures</span><span className="v">{state.lines.length} lines · {money(claimTotal(state.lines))}</span></div>
          <div className="kv"><span className="k">Attachments</span><span className="v">{state.attachments.length} ({state.attachments.map((a) => a.type).join(', ') || 'none'})</span></div>
          <div className="kv"><span className="k">Narrative</span><span className="v">{state.signed ? 'Signed ✓' : 'Unsigned'}</span></div>
          <div className="kv"><span className="k">Transmission</span><span className="v" style={{ color: 'var(--green)' }}>Stedi 837D · usageIndicator P</span></div>
        </div>

        <div className="nav-row">
          <button className="btn btn-ghost back" onClick={() => go(5)}>← Pre-Flight</button>
          <button className="btn btn-green" onClick={doSubmit}>Submit 837D to Stedi →</button>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 6 · Submitted</div>
        <h2>Accepted by Stedi</h2>
      </div>
      <div className="card">
        <div className="confirm">
          <div className="ico">✓</div>
          <h3>837D accepted · 277CA returned</h3>
          <p>
            Stedi validated the claim against the 837D spec, passed its claim edits, and forwarded it to Guardian.
            You'll receive the 835 ERA when Guardian adjudicates.
          </p>
          <div className="trace-box">
            <div><div className="b">Status</div><div className="v" style={{ color: 'var(--green)' }}>Accepted by Stedi</div></div>
            <div><div className="b">PCN</div><div className="v">{state.pcn}</div></div>
            <div><div className="b">Stedi trace</div><div className="v">{state.trace}</div></div>
            <div><div className="b">Submitted</div><div className="v">{state.submittedAt}</div></div>
          </div>
        </div>
      </div>
      <div className="nav-row">
        <button className="btn btn-green" onClick={() => advance(7)}>Track this claim →</button>
      </div>
    </>
  )
}
