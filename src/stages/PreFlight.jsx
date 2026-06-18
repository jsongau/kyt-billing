import React from 'react'
import { useClaim } from '../store.jsx'
import { preflight } from '../preflight.js'
import { dialColor } from '../utils.js'

export default function PreFlight() {
  const { state, go, advance } = useClaim()
  const pf = preflight(state)
  const col = dialColor(pf.score)

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 5 · Pre-Flight</div>
        <h2>Readiness check before it leaves the building</h2>
        <p>
          KYT OS scores the claim and catches problems here — cheap to fix — instead of as a payer denial weeks later.
          Stedi will run its own edits too; this pre-empts them.
        </p>
        <div className="replaces">New step you never had with Vyne — <b>catches denials before submission</b></div>
      </div>

      <div className="card">
        <div className="card-h">Pre-Flight score</div>
        <div className="pfrow">
          <div className="dial" style={{ background: `conic-gradient(${col} ${pf.score * 3.6}deg, var(--panel2) 0)` }}>
            <div className="in">
              <div>
                <div className="n" style={{ color: col }}>{pf.score}</div>
                <div className="b" style={{ color: col }}>{pf.band}</div>
              </div>
            </div>
          </div>
          <ul className="issues">
            {pf.issues.map((i, idx) => (
              <li key={idx}>
                <span className={'mk ' + i.sev}>{i.sev === 'pass' ? '✓' : i.sev === 'warn' ? '!' : '✕'}</span>
                <span>{i.m}</span>
              </li>
            ))}
          </ul>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 14, borderTop: '1px solid var(--border-soft)', paddingTop: 11 }}>
          Bands: 100 Ready · 80–99 Minor warning · 50–79 Needs review · &lt;50 Blocked. Hard gaps (tooth #, payer ID, perio chart) cap below 50 and block submission.
        </div>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(4)}>← Documents</button>
        <button className="btn btn-green" disabled={!pf.canSubmit} onClick={() => advance(6)}>
          {pf.canSubmit ? 'Looks good → Submit 837D →' : 'Resolve blockers in Documents'}
        </button>
      </div>
    </>
  )
}
