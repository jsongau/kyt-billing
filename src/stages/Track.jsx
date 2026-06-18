import React from 'react'
import { useClaim } from '../store.jsx'
import { SUB } from '../data.js'

export default function Track() {
  const { state, update, go, advance, toast } = useClaim()

  const steps = [
    ['Submitted', '837D sent to Stedi', '837D', true],
    ['Accepted by Stedi', 'Passed clearinghouse edits', '277CA', true],
    ['Accepted by Payer', 'Guardian acknowledged the claim', '277CA', state.status !== 'Accepted by Stedi'],
    ['Pending Payer', 'Guardian adjudicating', '276/277', ['Pending Payer', 'Processed', 'Paid'].includes(state.status)],
    ['Processed', 'Adjudication complete — ERA issued', '835', ['Processed', 'Paid'].includes(state.status)],
  ]
  let curIdx = steps.findIndex((s) => !s[3])
  if (curIdx < 0) curIdx = steps.length

  const adjudicate = () => {
    update({ status: 'Processed' })
    toast('835 ERA received from Guardian', true)
  }

  const eraReady = state.status === 'Processed' || state.status === 'Paid'

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 7 · Track</div>
        <h2>Claim status — live from Stedi</h2>
        <p>
          Every status change is an event from Stedi's 277CA / 277 / 835. No more calling the payer blind — you see
          exactly where the claim is and what's next.
        </p>
        <div className="replaces">Replaces: manual Vyne status checks + phone calls</div>
      </div>

      <div className="card">
        <div className="card-h">Status timeline — Sarah Mitchell · {SUB.payer}</div>
        <ul className="tl">
          {steps.map((s, i) => (
            <li key={i} className={(s[3] ? 'done' : '') + (i === curIdx ? ' cur' : '')}>
              <div className="dot"><div className="c" /><div className="ln" /></div>
              <div className="body">
                <div className="t">{s[0]}<span className="x12">{s[2]}</span></div>
                <div className="m">{s[1]}</div>
              </div>
            </li>
          ))}
        </ul>
        {state.status === 'Accepted by Stedi' ? (
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 6 }} onClick={adjudicate}>
            ▶ Simulate payer adjudication (835 returns)
          </button>
        ) : (
          <div style={{ fontSize: 12.5, color: 'var(--green)', marginTop: 6 }}>✓ ERA received — ready to post.</div>
        )}
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(6)}>← Submit</button>
        <button className="btn btn-green" disabled={!eraReady} onClick={() => advance(8)}>Open the ERA →</button>
      </div>
    </>
  )
}
