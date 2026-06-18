import React from 'react'
import { STAGES } from '../data.js'
import { useClaim } from '../store.jsx'

export default function Stepper() {
  const { state, go } = useClaim()
  return (
    <div className="stepper">
      {STAGES.map((label, i) => {
        const n = i + 1
        const reached = n <= state.max
        const cls =
          n === state.stage ? 'cur' : n < state.stage ? 'done' : reached ? 'reached' : ''
        return (
          <div
            key={label}
            className={`stp ${cls} ${reached ? 'reached' : ''}`}
            onClick={() => reached && go(n)}
          >
            <span className="num">{n < state.stage ? '✓' : n}</span>
            {label}
          </div>
        )
      })}
    </div>
  )
}
