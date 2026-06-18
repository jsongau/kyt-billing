import React from 'react'
import { useClaim } from '../store.jsx'
import { ERA } from '../data.js'
import { money } from '../utils.js'

const RECAP = [
  'Chart — ADA codes complete',
  'Ready to Bill — auto-drafted',
  'Claim form — 837D mapped',
  'Documents — x-ray + signed narrative',
  'Pre-Flight — 100 Ready',
  'Submit — Stedi 837D + 277CA',
  'Track — status from Stedi',
  'ERA 835 — auto-matched',
  'Posted — paid + patient balance',
]

export default function Done() {
  const { go, reset } = useClaim()

  const billed = ERA.lines.reduce((s, l) => s + l[1], 0)
  const paid = ERA.lines.reduce((s, l) => s + l[2], 0)
  const writeoff = ERA.lines.reduce((s, l) => s + (l[3] === 'CO-45' ? l[1] - l[2] : 0), 0)
  const patResp = billed - paid - writeoff + ERA.deductible

  return (
    <>
      <div className="stage-h">
        <div className="e">Step 9 · Posted</div>
        <h2>Cycle complete — billed entirely through KYT OS</h2>
        <p>
          Sarah's claim went from chart to paid without iDentalSoft data entry or Vyne. This is the full loop you'll
          run for every patient.
        </p>
      </div>

      <div className="card">
        <div className="confirm">
          <div className="ico">✓</div>
          <h3>Paid &amp; posted</h3>
          <p>
            Guardian paid {money(paid)} of {money(billed)}. {money(writeoff)} contractual write-off,
            {' '}{money(patResp)} patient balance generated.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-h">The cycle you just ran</div>
        <ul className="tl">
          {RECAP.map((t, i) => (
            <li key={i} className="done">
              <div className="dot"><div className="c" /><div className="ln" /></div>
              <div className="body"><div className="t" style={{ fontSize: 13 }}>{t}</div></div>
            </li>
          ))}
        </ul>
      </div>

      <div className="nav-row">
        <button className="btn btn-ghost" onClick={reset}>↺ Run another patient</button>
        <button className="btn btn-green" onClick={() => go(1)}>Review from the start</button>
      </div>
    </>
  )
}
