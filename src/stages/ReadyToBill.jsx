import React from 'react'
import { useClaim } from '../store.jsx'
import { CDT, STATUS } from '../data.js'
import { money, codesTotal, statusClass, fmtDOS } from '../utils.js'

function ClaimRow({ claim, onBuild, dos }) {
  const submitted = claim.status !== STATUS.READY
  const needsDocs = claim.codes.some((c) => CDT[c].xray || CDT[c].narrative)
  return (
    <tr>
      <td>{dos}</td>
      <td style={{ fontWeight: 600 }}>{claim.label}</td>
      <td style={{ color: 'var(--text2)', fontSize: 12.5 }}>
        {claim.codes.map((c) => c + (CDT[c].tooth ? ' #' + CDT[c].tooth : '')).join(', ')}
      </td>
      <td className="num">{money(codesTotal(claim.codes))}</td>
      <td>
        {needsDocs
          ? <span className="tagdoc">needs x-ray + narrative</span>
          : <span className="tagok">no attachments</span>}
      </td>
      <td><span className={'spill ' + statusClass(claim.status)}>{claim.status}</span></td>
      <td>
        {submitted
          ? <span style={{ color: 'var(--green)', fontSize: 12 }}>✓ submitted</span>
          : <button className="btn btn-green btn-sm" onClick={() => onBuild(claim.id)}>Build →</button>}
      </td>
    </tr>
  )
}

export default function ReadyToBill() {
  const { state, go, advance, setActive, splitClaim, toast } = useClaim()

  const build = (id) => { setActive(id); advance(3) }
  const doSplit = () => { splitClaim(); toast('Split into 2 claims — preventive can bill on its own', true) }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 2 · Ready to Bill</div>
        <h2>Sarah's visit is ready — split it before you bill</h2>
        <p>Completed ADA codes auto-draft a claim. No re-keying into iDentalSoft.</p>
        <div className="replaces">Replaces: manual claim creation in iDentalSoft</div>
      </div>

      {!state.split && (
        <div className="split-rec">
          <div className="split-rec-h">⚠ Mixed visit — split recommended</div>
          <p>
            A <b>crown + build-up on #14</b> (needs an x-ray and a narrative) was done the <b>same day</b> as the exam
            and cleaning. If you bill them as one claim and the crown gets rejected, the whole claim — including the
            simple cleaning — sits in limbo.
          </p>
          <p style={{ marginBottom: 14 }}>
            <b>Split into two claims</b> so the preventive work forwards and pays right away, and the crown is worked
            separately. The cleaning never waits on the crown.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-gold" onClick={doSplit}>✂ Split into 2 claims (recommended)</button>
            <button className="btn btn-ghost" onClick={() => build('full')}>Bill as one claim anyway</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <table className="tbl">
          <thead>
            <tr><th>DOS</th><th>Claim</th><th>Procedures</th><th className="num">Charge</th><th>Documents</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {state.claims.map((c) => <ClaimRow key={c.id} claim={c} onBuild={build} dos={fmtDOS(state.dos)} />)}
          </tbody>
        </table>
      </div>

      {state.split && (
        <div className="split-note">
          ✓ Split done. Build the <b>Preventive</b> claim first — it has no attachments, so it forwards immediately. Then
          handle the <b>Crown</b> claim with its x-ray + narrative. If the crown is later rejected, the preventive is
          already paid.
        </div>
      )}

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(1)}>← Chart</button>
        <button className="btn btn-green" onClick={() => build(state.claims[0].id)}>
          Build {state.split ? 'the preventive claim' : 'the claim'} →
        </button>
      </div>
    </>
  )
}
