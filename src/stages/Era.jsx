import React from 'react'
import { useClaim } from '../store.jsx'
import { ERA, CDT } from '../data.js'
import { money } from '../utils.js'

export default function Era() {
  const { state, update, go, advance, toast } = useClaim()

  const billed = ERA.lines.reduce((s, l) => s + l[1], 0)
  const paid = ERA.lines.reduce((s, l) => s + l[2], 0)
  const writeoff = ERA.lines.reduce((s, l) => s + (l[3] === 'CO-45' ? l[1] - l[2] : 0), 0)
  const patResp = billed - paid - writeoff + ERA.deductible

  const post = () => {
    update({ posted: true, status: 'Paid' })
    toast('Payment posted — claim Paid')
  }

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 8 · ERA (835)</div>
        <h2>Remittance — match, review, post</h2>
        <p>
          Stedi auto-received Guardian's 835 and matched it to Sarah's claim by Patient Control Number. Preventive paid
          100%; the crown and build-up paid at 50% with a contractual write-off.
        </p>
        <div className="replaces">Replaces: manual EOB entry → <b>Stedi 835 auto-posts</b></div>
      </div>

      <div className="card">
        <div className="era-pay">
          <div><div className="b">Payer</div><div className="v">{ERA.payer}</div></div>
          <div><div className="b">Check / EFT date</div><div className="v">{ERA.check}</div></div>
          <div><div className="b">Amount</div><div className="v amt">{money(ERA.amount)}</div></div>
          <div><div className="b">Trace #</div><div className="v">{ERA.trace}</div></div>
          <div><div className="b">Matched</div><div className="v" style={{ color: 'var(--green)' }}>✓ Sarah Mitchell (PCN {state.pcn || '—'})</div></div>
        </div>

        <table className="era-tbl">
          <thead>
            <tr><th>Code</th><th className="num">Billed</th><th className="num">Allowed/Paid</th><th>Adjustment</th></tr>
          </thead>
          <tbody>
            {ERA.lines.map(([c, b, p, r], i) => (
              <tr key={i}>
                <td><b>{c}</b> <span style={{ color: 'var(--muted)' }}>{CDT[c].d}</span></td>
                <td className="num">{money(b)}</td>
                <td className={'num ' + (p > 0 ? 'paid' : 'zero')}>{money(p)}</td>
                <td>
                  {r
                    ? <><span className="carc">{r}</span>{r === 'CO-45' ? 'Charge exceeds fee schedule (write-off)' : r}</>
                    : <span style={{ color: 'var(--green)' }}>Paid in full</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="sumbar">
          <div className="c"><div className="b">Billed</div><div className="v">{money(billed)}</div></div>
          <div className="c"><div className="b">Insurance paid</div><div className="v pos">{money(paid)}</div></div>
          <div className="c"><div className="b">Write-off</div><div className="v">{money(writeoff)}</div></div>
          <div className="c"><div className="b">Deductible</div><div className="v">{money(ERA.deductible)}</div></div>
          <div className="c"><div className="b">Patient balance</div><div className="v neg">{money(patResp)}</div></div>
        </div>

        <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginTop: 16 }}>
          <button className="btn btn-green btn-sm" onClick={post}>Post payment → claim Paid</button>
          <button className="btn btn-ghost btn-sm" onClick={() => toast('Moved to Write-off Review')}>Write-off review</button>
          <button className="btn btn-ghost btn-sm" onClick={() => toast(`Patient balance ${money(patResp)} statement generated`)}>Generate patient balance</button>
        </div>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost back" onClick={() => go(7)}>← Track</button>
        <button className="btn btn-green" disabled={!state.posted} onClick={() => advance(9)}>Finish cycle →</button>
      </div>
    </>
  )
}
