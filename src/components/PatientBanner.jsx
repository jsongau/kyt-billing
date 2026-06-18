import React from 'react'
import { PATIENT } from '../data.js'
import { useClaim } from '../store.jsx'
import { fmtDOS } from '../utils.js'

export default function PatientBanner() {
  const { state } = useClaim()
  const initials = PATIENT.name.split(' ').map((n) => n[0]).join('')
  return (
    <div className="pat-banner">
      <div className="av">{initials}</div>
      <div>
        <div className="nm">
          {PATIENT.name} <span className="new">NEW PATIENT</span>
        </div>
        <div className="mt">
          DOB {PATIENT.dob} · {state.payer} · DOS {fmtDOS(state.dos)}
        </div>
      </div>
    </div>
  )
}
