import React from 'react'
import { useClaim } from '../store.jsx'

const OTHER_STATIONS = ['Patients', 'Schedule', 'HR', 'Training', 'Inventory', 'Account']

export default function Sidebar() {
  const { view, setView } = useClaim()
  return (
    <aside className="side">
      <div className="side-top">
        <b>KYT OS</b>
        <button className="logout">Log out</button>
      </div>
      <div className="office">
        <div className="lab">Office</div>
        <div className="nm">KYT Dental Services</div>
        <div className="meta">Fountain Valley</div>
        <div className="meta s">Supervisor</div>
      </div>

      <div className="side-sec">Billing</div>
      <button className={'snav' + (view === 'cycle' ? ' on' : '')} onClick={() => setView('cycle')}>Billing Cycle</button>
      <button className={'snav' + (view === 'dashboard' ? ' on' : '')} onClick={() => setView('dashboard')}>Billing Dashboard</button>

      <div className="side-sec">Stations</div>
      {OTHER_STATIONS.map((s) => (
        <button key={s} className="snav">{s}</button>
      ))}
    </aside>
  )
}
