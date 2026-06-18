import React from 'react'
import { useClaim } from '../store.jsx'
import { STATUS } from '../data.js'
import { statusClass } from '../utils.js'

// Where each status sits in iDentalSoft terms
const TAB_OF = {
  [STATUS.ACCEPTED]: 'Claim In-Transit',
  [STATUS.FORWARDED]: 'Claim In-Transit (Forwarded)',
  [STATUS.OUTSTANDING]: 'Claim Outstanding (limbo)',
  [STATUS.REJECTED]: 'Claim Err/Rej/Denied',
  [STATUS.PROCESSED]: 'Claim Processed',
  [STATUS.PAID]: 'Claim Processed (paid)',
}

function ClaimTrack({ claim, updateClaim, toast }) {
  const set = (status, msg) => { updateClaim(claim.id, { status }); toast(msg, true) }

  return (
    <div className="card">
      <div className="track-head">
        <div>
          <div className="track-title">{claim.label}</div>
          <div className="track-sub">PCN {claim.pcn || '—'} · trace {claim.trace || '—'}</div>
        </div>
        <span className={'spill ' + statusClass(claim.status)}>{claim.status}</span>
      </div>
      <div className="track-tab">iDentalSoft tab: <b>{TAB_OF[claim.status] || '—'}</b></div>

      <ul className="tl" style={{ marginTop: 12 }}>
        <li className="done"><div className="dot"><div className="c" /><div className="ln" /></div>
          <div className="body"><div className="t">Submitted<span className="x12">837D</span></div><div className="m">Sent to Stedi</div></div></li>
        <li className="done"><div className="dot"><div className="c" /><div className="ln" /></div>
          <div className="body"><div className="t">Accepted by Stedi<span className="x12">277CA</span></div><div className="m">Passed clearinghouse edits</div></div></li>
        <li className={[STATUS.FORWARDED, STATUS.PROCESSED, STATUS.PAID].includes(claim.status) ? 'done' : claim.status === STATUS.REJECTED ? 'bad-step' : 'cur'}>
          <div className="dot"><div className="c" /><div className="ln" /></div>
          <div className="body">
            <div className="t">
              {claim.status === STATUS.REJECTED ? 'Rejected by carrier' : 'Forwarded to carrier'}
              <span className="x12">277</span>
            </div>
            <div className="m">{claim.status === STATUS.REJECTED ? 'Carrier rejected at intake — needs correction/resubmit' : 'Carrier acknowledged / processing'}</div>
          </div>
        </li>
        <li className={[STATUS.PROCESSED, STATUS.PAID].includes(claim.status) ? 'done' : ''}>
          <div className="dot"><div className="c" /><div className="ln" /></div>
          <div className="body"><div className="t">Processed<span className="x12">835</span></div><div className="m">Adjudication complete — ERA issued</div></div></li>
      </ul>

      <div className="track-actions">
        {claim.status === STATUS.ACCEPTED && (
          <>
            <button className="btn btn-green btn-sm" onClick={() => set(STATUS.FORWARDED, claim.label + ' forwarded to carrier')}>▶ Carrier forwarded</button>
            <button className="btn btn-ghost btn-sm" onClick={() => set(STATUS.OUTSTANDING, claim.label + ' marked outstanding')}>⏳ No response yet (limbo)</button>
            <button className="btn btn-red btn-sm" onClick={() => set(STATUS.REJECTED, claim.label + ' rejected by carrier')}>✕ Carrier rejected</button>
          </>
        )}
        {claim.status === STATUS.OUTSTANDING && (
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => toast('276/277 status request sent to carrier', true)}>↻ Run 276/277 status check</button>
            <button className="btn btn-green btn-sm" onClick={() => set(STATUS.FORWARDED, claim.label + ' now forwarded')}>▶ Carrier forwarded</button>
            <button className="btn btn-red btn-sm" onClick={() => set(STATUS.REJECTED, claim.label + ' rejected by carrier')}>✕ Carrier rejected</button>
          </>
        )}
        {claim.status === STATUS.FORWARDED && (
          <button className="btn btn-green btn-sm" onClick={() => set(STATUS.PROCESSED, claim.label + ' processed — ERA issued')}>▶ Simulate adjudication (835)</button>
        )}
        {claim.status === STATUS.REJECTED && (
          <span className="track-hint bad">Rejected — fix &amp; resubmit a corrected claim. The other claim is unaffected.</span>
        )}
        {[STATUS.PROCESSED, STATUS.PAID].includes(claim.status) && (
          <span className="track-hint ok">✓ ERA received — post it on the ERA screen.</span>
        )}
      </div>
    </div>
  )
}

export default function Track() {
  const { state, updateClaim, go, advance, toast } = useClaim()
  const submitted = state.claims.filter((c) => c.status !== STATUS.READY)
  const unbuilt = state.claims.filter((c) => c.status === STATUS.READY)
  const anyProcessed = state.claims.some((c) => [STATUS.PROCESSED, STATUS.PAID].includes(c.status))

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 7 · Track</div>
        <h2>Claim status — live from Stedi</h2>
        <p>
          Each claim is tracked on its own. Every status is an event from Stedi's 277CA / 277 / 835 — so you always
          know whether a claim was <b>forwarded to the carrier</b>, <b>rejected/denied</b>, or sitting in <b>limbo</b>.
          Because the visit was split, the preventive claim can pay even if the crown is rejected.
        </p>
      </div>

      {submitted.length === 0 && (
        <div className="card"><div className="empty">No claims submitted yet — build a claim first.</div></div>
      )}
      {submitted.map((c) => <ClaimTrack key={c.id} claim={c} updateClaim={updateClaim} toast={toast} />)}

      {unbuilt.length > 0 && (
        <div className="split-note">
          ⏳ Still to bill: {unbuilt.map((c) => c.label).join(', ')}. Go back to <b>Ready to Bill</b> to build them — each
          is independent.
        </div>
      )}

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(2)}>← Ready to Bill</button>
        <button className="btn btn-green" disabled={!anyProcessed} onClick={() => advance(8)}>Open the ERA →</button>
      </div>
    </>
  )
}
