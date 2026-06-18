import React from 'react'
import { useClaim } from '../store.jsx'
import { statusClass } from '../utils.js'

export default function Done() {
  const { state, go, reset } = useClaim()

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 9 · Posted</div>
        <h2>Cycle complete — billed entirely through KYT OS</h2>
        <p>
          Sarah's visit went from chart to paid without iDentalSoft data entry or Vyne — and because it was split,
          each claim stood on its own.
        </p>
      </div>

      <div className="card">
        <div className="confirm">
          <div className="ico">✓</div>
          <h3>Done</h3>
          <p>Here's how each claim from this visit ended up.</p>
        </div>
      </div>

      <div className="card">
        <div className="card-h">Claims from this visit</div>
        <table className="tbl">
          <thead><tr><th>Claim</th><th>Procedures</th><th>Status</th></tr></thead>
          <tbody>
            {state.claims.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.label}</td>
                <td style={{ color: 'var(--text2)', fontSize: 12.5 }}>{c.codes.join(', ')}</td>
                <td><span className={'spill ' + statusClass(c.status)}>{c.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ fontSize: 12.5, color: 'var(--text2)', marginTop: 12 }}>
          The split is why this works: the preventive claim forwards and pays on its own, so a rejected crown never
          clogs the simple cleaning. Each claim is tracked, corrected, and paid independently.
        </div>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost" onClick={reset}>↺ Run another patient</button>
        <button className="btn btn-green" onClick={() => go(1)}>Review from the start</button>
      </div>
    </>
  )
}
