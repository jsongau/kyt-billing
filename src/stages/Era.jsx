import React from 'react'
import { useClaim } from '../store.jsx'
import { ERA_PREVENTIVE, ERA_MAJOR, CDT, STATUS } from '../data.js'
import { money } from '../utils.js'

function eraForClaim(claim) {
  if (claim.kind === 'preventive') return ERA_PREVENTIVE
  if (claim.kind === 'major') return ERA_MAJOR
  // full claim: merge both
  return {
    payer: ERA_PREVENTIVE.payer, check: ERA_MAJOR.check, trace: ERA_MAJOR.trace,
    lines: [...ERA_PREVENTIVE.lines, ...ERA_MAJOR.lines], deductible: ERA_MAJOR.deductible,
  }
}

function EraCard({ claim, post, toast }) {
  const era = eraForClaim(claim)
  const billed = era.lines.reduce((s, l) => s + l[1], 0)
  const paid = era.lines.reduce((s, l) => s + l[2], 0)
  const writeoff = era.lines.reduce((s, l) => s + (l[3] === 'CO-45' ? l[1] - l[2] : 0), 0)
  const patResp = billed - paid - writeoff + era.deductible

  return (
    <div className="card">
      <div className="track-head">
        <div>
          <div className="track-title">{claim.label}</div>
          <div className="track-sub">{era.payer} · trace {era.trace} · matched by PCN {claim.pcn}</div>
        </div>
        <span className={'spill ' + (claim.status === STATUS.PAID ? 'ok' : 'warn')}>{claim.status}</span>
      </div>

      <table className="era-tbl" style={{ marginTop: 12 }}>
        <thead><tr><th>Code</th><th className="num">Billed</th><th className="num">Paid</th><th>Adjustment</th></tr></thead>
        <tbody>
          {era.lines.map(([c, b, p, r], i) => (
            <tr key={i}>
              <td><b>{c}</b> <span style={{ color: 'var(--muted)' }}>{CDT[c].d}</span></td>
              <td className="num">{money(b)}</td>
              <td className={'num ' + (p > 0 ? 'paid' : 'zero')}>{money(p)}</td>
              <td>{r ? <><span className="carc">{r}</span>{r === 'CO-45' ? 'fee-schedule write-off' : r}</> : <span style={{ color: 'var(--green)' }}>Paid in full</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="sumbar">
        <div className="c"><div className="b">Billed</div><div className="v">{money(billed)}</div></div>
        <div className="c"><div className="b">Insurance paid</div><div className="v pos">{money(paid)}</div></div>
        <div className="c"><div className="b">Write-off</div><div className="v">{money(writeoff)}</div></div>
        <div className="c"><div className="b">Deductible</div><div className="v">{money(era.deductible)}</div></div>
        <div className="c"><div className="b">Patient balance</div><div className="v neg">{money(patResp)}</div></div>
      </div>

      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginTop: 14 }}>
        <button className="btn btn-green btn-sm" disabled={claim.status === STATUS.PAID} onClick={() => post(claim.id)}>
          {claim.status === STATUS.PAID ? '✓ Posted' : 'Post payment → Paid'}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => toast(`Patient balance ${money(patResp)} statement generated`)}>Generate patient balance</button>
      </div>
    </div>
  )
}

export default function Era() {
  const { state, updateClaim, go, advance, toast } = useClaim()
  const processed = state.claims.filter((c) => [STATUS.PROCESSED, STATUS.PAID].includes(c.status))
  const rejected = state.claims.filter((c) => c.status === STATUS.REJECTED)
  const allPaid = processed.length > 0 && processed.every((c) => c.status === STATUS.PAID)

  const post = (id) => { updateClaim(id, { status: STATUS.PAID }); toast('Payment posted — claim Paid') }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 8 · ERA (835)</div>
        <h2>Remittance — match, review, post</h2>
        <p>Stedi auto-received each carrier 835 and matched it to the claim by Patient Control Number. Post each one.</p>
      </div>

      {processed.length === 0 && <div className="card"><div className="empty">No ERAs yet — advance a claim to "Processed" on the Track screen.</div></div>}
      {processed.map((c) => <EraCard key={c.id} claim={c} post={post} toast={toast} />)}

      {rejected.length > 0 && (
        <div className="split-note" style={{ borderColor: 'var(--red)' }}>
          ✕ Rejected (no ERA): {rejected.map((c) => c.label).join(', ')}. These need a corrected claim — but notice the
          processed claims above <b>still paid</b>. That's the whole point of splitting.
        </div>
      )}

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(7)}>← Track</button>
        <button className="btn btn-green" disabled={!allPaid} onClick={() => advance(9)}>Finish cycle →</button>
      </div>
    </>
  )
}
