import React from 'react'
import { useClaim } from '../store.jsx'
import { PATIENT, PAYERS, STATUS } from '../data.js'
import { money, codesTotal } from '../utils.js'

export default function Submit() {
  const { state, activeClaim, updateClaim, go, advance, setActive, toast } = useClaim()
  const payer = PAYERS.find((p) => p.name === state.payer)
  const submitted = !!activeClaim.pcn

  const doSubmit = () => {
    const pcn = Math.random().toString(36).slice(2, 10)
    const trace = 'STDI-' + Math.floor(2390000 + Math.random() * 9000)
    updateClaim(activeClaim.id, { pcn, trace, submittedAt: new Date().toLocaleString(), status: STATUS.ACCEPTED })
    toast('837D accepted by Stedi — 277CA Accepted', true)
  }

  // Is there another unsubmitted claim to build next?
  const nextClaim = state.claims.find((c) => c.status === STATUS.READY && c.id !== activeClaim.id)

  if (!submitted) {
    return (
      <>
        <div className="stage-h">
          <div className="e">Step 6 · Submit</div>
          <h2>Send the 837D to Stedi — {activeClaim.label}</h2>
          <p>
            This replaces Vyne's "iClaim sent." KYT OS serializes the claim to Stedi's 837D JSON, attaches an
            idempotency key, and submits. Stedi validates, returns a 277CA, and routes to the carrier.
          </p>
        </div>

        <div className="card">
          <div className="card-h">Final review</div>
          <div className="kv"><span className="k">Patient</span><span className="v">{PATIENT.name}</span></div>
          <div className="kv"><span className="k">Claim</span><span className="v">{activeClaim.label}</span></div>
          <div className="kv"><span className="k">Payer</span><span className="v">{state.payer} · {payer ? payer.id : '—'}</span></div>
          <div className="kv"><span className="k">Procedures</span><span className="v">{activeClaim.codes.length} lines · {money(codesTotal(activeClaim.codes))}</span></div>
          <div className="kv"><span className="k">Attachments</span><span className="v">{activeClaim.attachments.length} ({activeClaim.attachments.map((a) => a.type).join(', ') || 'none'})</span></div>
          <div className="kv"><span className="k">Narrative</span><span className="v">{activeClaim.signed ? 'Signed ✓' : activeClaim.narrative ? 'Unsigned' : 'n/a'}</span></div>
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
        <h2>Accepted by Stedi — {activeClaim.label}</h2>
      </div>
      <div className="card">
        <div className="confirm">
          <div className="ico">✓</div>
          <h3>837D accepted · 277CA returned</h3>
          <p>Stedi passed its claim edits and forwarded this claim to the carrier. Track it on the next screen.</p>
          <div className="trace-box">
            <div><div className="b">Status</div><div className="v" style={{ color: 'var(--green)' }}>Accepted by Stedi</div></div>
            <div><div className="b">PCN</div><div className="v">{activeClaim.pcn}</div></div>
            <div><div className="b">Stedi trace</div><div className="v">{activeClaim.trace}</div></div>
          </div>
        </div>
      </div>

      <div className="nav-row">
        {nextClaim && (
          <button className="btn btn-gold back" onClick={() => { setActive(nextClaim.id); go(3) }}>
            ← Build next claim: {nextClaim.label}
          </button>
        )}
        <button className="btn btn-green" onClick={() => advance(7)}>Track claims →</button>
      </div>
    </>
  )
}
