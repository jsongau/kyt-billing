import React from 'react'

const STATIONS = ['Dashboard', 'Patients', 'Insurance', 'Schedule', 'HR', 'Training', 'Inventory', 'Account']

export default function Sidebar() {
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
      <div className="side-sec">Stations</div>
      {STATIONS.map((s) => (
        <button key={s} className={'snav' + (s === 'Insurance' ? ' on' : '')}>
          {s}
        </button>
      ))}
    </aside>
  )
}
