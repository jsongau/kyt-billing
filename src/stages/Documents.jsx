import React, { useState } from 'react'
import { useClaim } from '../store.jsx'
import { ATT_TYPES, ATT_FILES } from '../data.js'

const NARRATIVE_DRAFT =
  'Tooth #14 presented with a large failing restoration and insufficient coronal structure. A core build-up (D2950) ' +
  'was placed to restore retention, followed by a porcelain/ceramic crown (D2740). Pre-operative periapical radiograph ' +
  'supports the treatment; no periapical pathology noted. Tooth was not previously missing — restoration, not replacement. ' +
  '(Billing-support language — provider review required before sign-off.)'

export default function Documents() {
  const { state, update, advance, go, toast } = useClaim()
  const [type, setType] = useState(ATT_TYPES[0])
  const [file, setFile] = useState(ATT_FILES[0])

  const hasXray = state.attachments.some((a) => a.type === 'X-Rays')

  const addAttachment = () => {
    update({ attachments: [...state.attachments, { type, name: file }] })
  }
  const removeAttachment = (i) => {
    update({ attachments: state.attachments.filter((_, idx) => idx !== i) })
  }
  const generate = () => {
    update({ narrative: NARRATIVE_DRAFT })
    toast('Narrative drafted — review & sign', true)
  }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 4 · Attachments &amp; narrative</div>
        <h2>Attach the supporting documents</h2>
        <p>
          The crown on #14 needs an x-ray and a narrative. AI gives a billing-support review on each attachment
          (not a clinical diagnosis), and the provider signs the narrative.
        </p>
        <div className="replaces">
          Replaces: iDentalSoft attachment picker + Vyne. Stedi sends a <b>275</b> where supported, else references it on the claim.
        </div>
      </div>

      {!hasXray && (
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
          {state.attachments.length === 0 && (
            <li style={{ color: 'var(--muted)', fontSize: 12.5, padding: 8 }}>No attachments yet.</li>
          )}
          {state.attachments.map((a, i) => (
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

      <div className="card">
        <div className="card-h">Treatment narrative</div>
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }} onClick={generate}>⚡ Generate narrative</button>
        <textarea
          className="narr-box"
          placeholder="Narrative justifying the crown + build-up on #14…"
          value={state.narrative}
          onChange={(e) => update({ narrative: e.target.value })}
        />
        <label className="sign-row">
          <input type="checkbox" checked={state.signed} onChange={(e) => update({ signed: e.target.checked })} />
          Provider sign-off — Isaac Sun, DDS (required before submission)
        </label>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(3)}>← Claim form</button>
        <button className="btn btn-green" onClick={() => advance(5)}>Run Pre-Flight →</button>
      </div>
    </>
  )
}
