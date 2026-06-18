import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { ALL_CODES, PREVENTIVE_CODES, MAJOR_CODES, STATUS, DEFAULT_COLLECTED, DOCTORS, todayISO } from './data.js'

const KEY = 'kyt:billing:app:v2'

function newClaim(id, label, codes, kind) {
  return {
    id, label, codes, kind, // kind: 'full' | 'preventive' | 'major'
    attachments: [], narrative: '', signed: false,
    pcn: '', trace: '', submittedAt: '', status: STATUS.READY,
  }
}

function freshState() {
  return {
    stage: 1, max: 1,
    payer: 'Guardian',
    split: false,
    claims: [newClaim('full', 'Full visit — 5 procedures', ALL_CODES, 'full')],
    activeId: 'full',
    missing: [],
    collected: DEFAULT_COLLECTED, // amount collected from patient at the visit
    provider: DOCTORS[0].name,
    providerNpi: DOCTORS[0].npi,
    dos: todayISO(), // date of service (YYYY-MM-DD)
  }
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.stage && Array.isArray(s.claims)) return { ...freshState(), ...s }
  } catch (e) { /* ignore */ }
  return freshState()
}

const ClaimContext = createContext(null)

export function ClaimProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toastMsg, setToastMsg] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { /* ignore */ }
  }, [state])

  const [view, setView] = useState('cycle') // 'cycle' | 'dashboard'

  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), [])
  const go = useCallback((n) => setState((s) => (n < 1 || n > 9 || n > s.max ? s : { ...s, stage: n })), [])
  const advance = useCallback((n) => setState((s) => ({ ...s, stage: n, max: Math.max(s.max, n) })), [])
  const reset = useCallback(() => { localStorage.removeItem(KEY); setState(freshState()) }, [])
  const setActive = useCallback((id) => setState((s) => ({ ...s, activeId: id })), [])

  const updateClaim = useCallback((id, patch) => setState((s) => ({
    ...s,
    claims: s.claims.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  })), [])

  // Split the full visit into a Preventive claim and a Major (crown) claim
  const splitClaim = useCallback(() => setState((s) => ({
    ...s,
    split: true,
    activeId: 'A',
    claims: [
      newClaim('A', 'Preventive / Diagnostic', PREVENTIVE_CODES, 'preventive'),
      newClaim('B', 'Crown — Major · tooth #14', MAJOR_CODES, 'major'),
    ],
  })), [])

  const toast = useCallback((msg, info = false) => {
    setToastMsg({ msg, info })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600)
  }, [])

  const activeClaim = state.claims.find((c) => c.id === state.activeId) || state.claims[0]

  const value = {
    state, activeClaim, update, updateClaim, go, advance, reset, setActive, splitClaim, toast, toastMsg,
    view, setView,
  }
  return <ClaimContext.Provider value={value}>{children}</ClaimContext.Provider>
}

export function useClaim() {
  const ctx = useContext(ClaimContext)
  if (!ctx) throw new Error('useClaim must be used within ClaimProvider')
  return ctx
}
