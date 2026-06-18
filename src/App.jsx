import React, { useState } from 'react'
import { ClaimProvider, useClaim } from './store.jsx'
import Sidebar from './components/Sidebar.jsx'
import PatientBanner from './components/PatientBanner.jsx'
import Stepper from './components/Stepper.jsx'
import Invoice from './components/Invoice.jsx'
import BillingDashboard from './components/BillingDashboard.jsx'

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
  const { state, toastMsg, reset, view } = useClaim()
  const [showInvoice, setShowInvoice] = useState(false)
  const StageView = STAGE_COMPONENTS[state.stage] || Chart
  const isDashboard = view === 'dashboard'

  const onReset = () => {
    if (window.confirm('Reset the whole billing cycle back to the start? This clears the current claim progress.')) reset()
  }

  return (
    <>
      <div className="app">
        <Sidebar />
        <main className="main">
          <div className="head">
            <div>
              <h1>{isDashboard ? 'Billing' : 'Billing Cycle'}</h1>
              <div className="sub">
                {isDashboard
                  ? 'Accounts receivable across the practice'
                  : <>One claim, end to end — chart to payment · <b style={{ color: 'var(--green)' }}>KYT OS → Stedi → Payer</b></>}
              </div>
            </div>
            <div className="head-right">
              <div className="head-actions">
                <button className="hbtn" onClick={() => setShowInvoice(true)}>🖨 Invoice</button>
                <button className="hbtn reset" onClick={onReset}>↺ Reset</button>
              </div>
              {!isDashboard && <PatientBanner />}
            </div>
          </div>
          {isDashboard ? (
            <BillingDashboard />
          ) : (
            <>
              <Stepper />
              <div className="wrap">
                <StageView />
              </div>
            </>
          )}
        </main>
        {toastMsg && <div className={'toast' + (toastMsg.info ? ' info' : '')}>{toastMsg.msg}</div>}
      </div>
      {showInvoice && <Invoice onClose={() => setShowInvoice(false)} />}
    </>
  )
}

export default function App() {
  return (
    <ClaimProvider>
      <Shell />
    </ClaimProvider>
  )
}
