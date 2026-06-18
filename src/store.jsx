import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { LINES } from './data.js'

const KEY = 'kyt:billing:app:v1'

function freshState() {
  return {
    stage: 1, max: 1,
    attachments: [], narrative: '', signed: false, missing: [],
    pcn: '', trace: '', submittedAt: '', status: 'Ready to Bill', posted: false,
    lines: JSON.parse(JSON.stringify(LINES)),
  }
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.stage) return { ...freshState(), ...s }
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

  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), [])
  const go = useCallback((n) => setState((s) => (n < 1 || n > 9 || n > s.max ? s : { ...s, stage: n })), [])
  const advance = useCallback((n) => setState((s) => ({ ...s, stage: n, max: Math.max(s.max, n) })), [])
  const reset = useCallback(() => { localStorage.removeItem(KEY); setState(freshState()) }, [])

  const toast = useCallback((msg, info = false) => {
    setToastMsg({ msg, info })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400)
  }, [])

  const value = { state, update, go, advance, reset, toast, toastMsg }
  return <ClaimContext.Provider value={value}>{children}</ClaimContext.Provider>
}

export function useClaim() {
  const ctx = useContext(ClaimContext)
  if (!ctx) throw new Error('useClaim must be used within ClaimProvider')
  return ctx
}
