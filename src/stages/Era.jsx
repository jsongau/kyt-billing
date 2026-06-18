import React from 'react'
import { useClaim } from '../store.jsx'
import { ERA_PREVENTIVE, ERA_MAJOR, PATIENT_ESTIMATE, CDT, STATUS } from '../data.js'
import { money } from '../utils.js'

function eraForClaim(claim) {
  if (claim.kind === 'preventive') return ERA_PREVENTIVE
  if (claim.kind === 'major') return ERA_MAJOR
  return { // full claim: merge both
    payer: ERA_PREVENTIVE.payer, check: ERA_MAJOR.check, trace: ERA_MAJOR.trace,
    lines: [...ERA_PREVENTIVE.lines, ...ERA_MAJOR.lines],
  }
}
const sum = (lines, key) => lines.reduce((s, l) => s + l[key], 0)

function EraCard({ claim, post }) {
  const era = eraForClaim(claim)
  const billed = sum(era.lines, 'billed')
  const allowed = sum(era.lines, 'allowed')
  const insPaid = sum(era.lines, 'insPaid')
  const writeoff = sum(era.lines, 'writeoff')
  const deductible = sum(era.lines, 'deductible')
  const patient = sum(era.lines, 'patient')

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
        <thead>
          <tr>
            <th>Code</th><th className="num">Billed (UCR)</th><th className="num">Allowed</th>
            <th className="num">Ins paid</th><th className="num">Write-off</th><th className="num">Patient</th><th>Adj</th>
          </tr>
        </thead>
        <tbody>
          {era.lines.map((l) => (
            <tr key={l.code}>
              <td><b>{l.code}</b> <span style={{ color: 'var(--muted)' }}>{CDT[l.code].d}</span></td>
              <td className="num">{money(l.billed)}</td>
              <td className="num">{money(l.allowed)}</td>
              <td className="num paid">{money(l.insPaid)}</td>
              <td className="num" style={{ color: 'var(--muted)' }}>{money(l.writeoff)}</td>
              <td className="num" style={{ color: l.patient > 0 ? 'var(--gold)' : 'var(--muted)' }}>{money(l.patient)}</td>
              <td>{l.adj ? <span className="carc">{l.adj}</span> : <span style={{ color: 'var(--green)' }}>100%</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="sumbar">
        <div className="c"><div className="b">Billed</div><div className="v">{money(billed)}</div></div>
        <div className="c"><div className="b">Allowed</div><div className="v">{money(allowed)}</div></div>
        <div className="c"><div className="b">Insurance paid</div><div className="v pos">{money(insPaid)}</div></div>
        <div className="c"><div className="b">Write-off + deductible</div><div className="v">{money(writeoff)} / {money(deductible)}</div></div>
        <div className="c"><div className="b">Patient balance</div><div className="v neg">{money(patient)}</div></div>
      </div>

      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginTop: 14 }}>
        <button className="btn btn-green btn-sm" disabled={claim.status === STATUS.PAID} onClick={() => post(claim.id)}>
          {claim.status === STATUS.PAID ? '✓ Posted' : 'Post payment → Paid'}
        </button>
      </div>
    </div>
  )
}

function Reconciliation({ processed }) {
  const { state, update } = useClaim()

  // Actual patient responsibility from the posted ERAs
  const actualOwed = processed.reduce((s, c) => s + sum(eraForClaim(c).lines, 'patient'), 0)
  const collected = state.collected
  const variance = collected - actualOwed // + = overpaid, - = underpaid

  let result, cls, action
  if (variance === 0) { result = 'Matched'; cls = 'ok'; action = 'The patient paid exactly what they owe. Nothing to do.' }
  else if (variance > 0) { result = `Overpaid by ${money(variance)}`; cls = 'over'; action = `Issue the patient a ${money(variance)} refund.` }
  else { result = `Underpaid by ${money(-variance)}`; cls = 'under'; action = `Collect ${money(-variance)} more from the patient.` }

  return (
    <div className={'recon recon-' + cls}>
      <div className="recon-h">Patient out-of-pocket reconciliation</div>
      <p className="recon-sub">
        Compare what the office <b>collected</b> at the visit (from the treatment-plan estimate) against what the patient
        <b> actually owes</b> per the 835. This catches over- and under-collection so you refund or bill the difference.
      </p>

      <div className="recon-grid">
        <div className="recon-cell">
          <div className="rb">Estimated at treatment plan</div>
          <div className="rv">{money(PATIENT_ESTIMATE)}</div>
          <div className="rn">rough 50% of crown fee</div>
        </div>
        <div className="recon-cell">
          <div className="rb">Collected at visit</div>
          <div className="rv">
            <span className="dollar">$</span>
            <input
              className="recon-input"
              type="number" step="1" min="0"
              value={(collected / 100).toString()}
              onChange={(e) => update({ collected: Math.round((parseFloat(e.target.value) || 0) * 100) })}
            />
          </div>
          <div className="rn">editable — try 725 or 700</div>
        </div>
        <div className="recon-cell">
          <div className="rb">Actually owed (835)</div>
          <div className="rv gold">{money(actualOwed)}</div>
          <div className="rn">deductible + coinsurance</div>
        </div>
        <div className={'recon-cell result ' + cls}>
          <div className="rb">Result</div>
          <div className="rv">{result}</div>
          <div className="rn">{cls === 'ok' ? 'collected = owed' : cls === 'over' ? 'collected > owed' : 'collected < owed'}</div>
        </div>
      </div>

      <div className="recon-action">
        {cls === 'over' && '↩ '}{cls === 'under' && '➕ '}{cls === 'ok' && '✓ '}{action}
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
        <h2>Remittance — match, post, reconcile</h2>
        <p>
          Stedi auto-received each carrier 835 and matched it by Patient Control Number. Preventive paid 100%; the crown
          and build-up paid at 50% of the allowed amount. Post each one, then reconcile the patient's out-of-pocket.
        </p>
      </div>

      {processed.length === 0 && <div className="card"><div className="empty">No ERAs yet — advance a claim to "Processed" on the Track screen.</div></div>}
      {processed.map((c) => <EraCard key={c.id} claim={c} post={post} />)}

      {rejected.length > 0 && (
        <div className="split-note" style={{ borderColor: 'var(--red)' }}>
          ✕ Rejected (no ERA): {rejected.map((c) => c.label).join(', ')}. These need a corrected claim — but the processed
          claims above <b>still paid</b>. That's the whole point of splitting.
        </div>
      )}

      {processed.length > 0 && <Reconciliation processed={processed} />}

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(7)}>← Track</button>
        <button className="btn btn-green" disabled={!allPaid} onClick={() => advance(9)}>Finish cycle →</button>
      </div>
    </>
  )
}
