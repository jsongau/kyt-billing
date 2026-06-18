import React from 'react'
import { useClaim } from '../store.jsx'
import { PATIENT } from '../data.js'

export default function ReadyToBill() {
  const { state, go, advance } = useClaim()
  const procs = state.lines.map((l) => l.code + (l.tooth ? ' #' + l.tooth : '')).join(', ')
  return (
    <>
      <div className="stage-h">
        <div className="e">Step 2 · Ready to Bill</div>
        <h2>{PATIENT.name} is now in the Ready-to-Bill queue</h2>
        <p>Completed ADA codes auto-draft a claim. No re-keying into iDentalSoft — the claim is built from the chart.</p>
        <div className="replaces">Replaces: manual claim creation in iDentalSoft</div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>DOS</th><th>Patient</th><th>Procedures</th><th>Completed By</th>
              <th>Coverage</th><th>Progress Note</th><th>Perio</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>06/18/2026</td>
              <td style={{ color: 'var(--green)', fontWeight: 600 }}>{PATIENT.name}</td>
              <td style={{ color: 'var(--text2)', fontSize: 12.5 }}>{procs}</td>
              <td>Isaac Sun</td>
              <td style={{ color: 'var(--muted)' }}>Primary</td>
              <td><span className="cstat C" style={{ padding: '3px 9px' }}>✓ Note</span></td>
              <td style={{ color: '#3c4a60' }}>—</td>
              <td><button className="btn btn-green btn-sm" onClick={() => advance(3)}>Build claim →</button></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(1)}>← Chart</button>
        <button className="btn btn-green" onClick={() => advance(3)}>Build the claim →</button>
      </div>
    </>
  )
}
