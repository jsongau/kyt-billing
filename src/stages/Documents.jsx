import React, { useState } from 'react'
import { useClaim } from '../store.jsx'
import { CDT, ATT_TYPES, ATT_FILES, requiresPrimaryInfo } from '../data.js'

const NARRATIVE_DRAFT =
  'Tooth #14 presented with a large failing restoration and insufficient coronal structure. A core build-up (D2950) ' +
  'was placed to restore retention, followed by a porcelain/ceramic crown (D2740). Pre-operative periapical radiograph ' +
  'supports the treatment; no periapical pathology noted. Tooth was not previously missing — restoration, not replacement. ' +
  '(Billing-support language — provider review required before sign-off.)'

export default function Documents() {
  const { state, activeClaim, updateClaim, advance, go, toast } = useClaim()
  const [type, setType] = useState(ATT_TYPES[0])
  const [file, setFile] = useState(ATT_FILES[0])

  const needsXray = activeClaim.codes.some((c) => CDT[c].xray)
  const needsNarr = activeClaim.codes.some((c) => CDT[c].narrative)
  const hasXray = activeClaim.attachments.some((a) => a.type === 'X-Rays')
  const needPrimary = requiresPrimaryInfo(state.payer)

  const addAttachment = () => updateClaim(activeClaim.id, { attachments: [...activeClaim.attachments, { type, name: file }] })
  const removeAttachment = (i) => updateClaim(activeClaim.id, { attachments: activeClaim.attachments.filter((_, idx) => idx !== i) })
  const generate = () => { updateClaim(activeClaim.id, { narrative: NARRATIVE_DRAFT }); toast('Narrative drafted — review & sign', true) }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 4 · Attachments &amp; narrative</div>
        <h2>Documents — {activeClaim.label}</h2>
        <p>
          {needsXray || needsNarr
            ? 'This claim has major procedures, so it needs an x-ray and a signed narrative. AI gives a billing-support review on each attachment (not a clinical diagnosis).'
            : 'This is a preventive / diagnostic claim — no x-ray or narrative is required, so it can submit right away.'}
        </p>
      </div>

      {needPrimary && (
        <div className="warn-banner">
          ⚠ <b>{state.payer}</b> is a payer that requires the <b>primary subscriber's information</b>. Make sure the
          subscriber block on the claim form is complete (name, DOB, member ID) — otherwise this carrier rejects the claim.
        </div>
      )}

      {needsXray && !hasXray && (
        <div className="req-hint">
          ⚠ A crown (D2740) and build-up (D2950) are billed on tooth #14 — attach a periapical X-ray before submitting.
        </div>
      )}

      <div className="card">
        <div className="card-h">Add attachment</div>
        <div className="att-add">
          <div className="field">
            <span className="l">Type</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {ATT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <span className="l">File</span>
            <select value={file} onChange={(e) => setFile(e.target.value)}>
              {ATT_FILES.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <button className="btn btn-ghost" onClick={addAttachment}>+ Attach</button>
        </div>
        <ul className="att-list">
          {activeClaim.attachments.length === 0 && (
            <li style={{ color: 'var(--muted)', fontSize: 12.5, padding: 8 }}>No attachments yet.</li>
          )}
          {activeClaim.attachments.map((a, i) => (
            <li key={i} className="att-item">
              <span className="ic">📎</span>
              <span className="meta"><span className="ty">{a.type}</span> · <span className="anm">{a.name}</span></span>
              {a.type === 'X-Rays'
                ? <span className="ai">AI: tooth visible · apex captured · diagnostic</span>
                : <span className="ai warn">billing-support review</span>}
              <button className="rm" onClick={() => removeAttachment(i)}>✕</button>
            </li>
          ))}
        </ul>
      </div>

      {needsNarr && (
        <div className="card">
          <div className="card-h">Treatment narrative</div>
          <button className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }} onClick={generate}>⚡ Generate narrative</button>
          <textarea
            className="narr-box"
            placeholder="Narrative justifying the crown + build-up on #14…"
            value={activeClaim.narrative}
            onChange={(e) => updateClaim(activeClaim.id, { narrative: e.target.value })}
          />
          <label className="sign-row">
            <input type="checkbox" checked={activeClaim.signed} onChange={(e) => updateClaim(activeClaim.id, { signed: e.target.checked })} />
            Provider sign-off — Isaac Sun, DDS (required before submission)
          </label>
        </div>
      )}

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(3)}>← Claim form</button>
        <button className="btn btn-green" onClick={() => advance(5)}>Run Pre-Flight →</button>
      </div>
    </>
  )
}
