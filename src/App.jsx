import React from 'react'
import { ClaimProvider, useClaim } from './store.jsx'
import Sidebar from './components/Sidebar.jsx'
import PatientBanner from './components/PatientBanner.jsx'
import Stepper from './components/Stepper.jsx'

import Chart from './stages/Chart.jsx'
import ReadyToBill from './stages/ReadyToBill.jsx'
import ClaimForm from './stages/ClaimForm.jsx'
import Documents from './stages/Documents.jsx'
import PreFlight from './stages/PreFlight.jsx'
import Submit from './stages/Submit.jsx'
import Track from './stages/Track.jsx'
import Era from './stages/Era.jsx'
import Done from './stages/Done.jsx'

const STAGE_COMPONENTS = {
  1: Chart, 2: ReadyToBill, 3: ClaimForm, 4: Documents, 5: PreFlight,
  6: Submit, 7: Track, 8: Era, 9: Done,
}

function Shell() {
  const { state, toastMsg } = useClaim()
  const StageView = STAGE_COMPONENTS[state.stage] || Chart

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <div className="head">
          <div>
            <h1>Billing Cycle</h1>
            <div className="sub">
              One claim, end to end — chart to payment ·{' '}
              <b style={{ color: 'var(--green)' }}>KYT OS → Stedi → Payer</b>
            </div>
          </div>
          <PatientBanner />
        </div>
        <Stepper />
        <div className="wrap">
          <StageView />
        </div>
      </main>
      {toastMsg && (
        <div className={'toast' + (toastMsg.info ? ' info' : '')}>{toastMsg.msg}</div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <ClaimProvider>
      <Shell />
    </ClaimProvider>
  )
}
