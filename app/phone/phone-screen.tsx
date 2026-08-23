'use client'

import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'

type CallState = 'incoming' | 'connected' | 'ended'

interface HermesResponse {
  call_id: string
  action: string
  risk_score: number
  risk_level: string
  summary?: string
  message?: string
  forwarded?: boolean
  hermes?: { fraud_detected: boolean; confidence: number; reason: string }
}

function buildMockAnalysis(name: string, number: string): HermesResponse {
  const lower = `${name} ${number}`.toLowerCase()
  const isScam = /scam|bank|otp|pin|police|irs|loan|win|prize|urgent|emergency/.test(lower)
  const riskLevel = isScam ? 'CRITICAL' : /unknown|private|blocked/.test(lower) ? 'MEDIUM' : 'LOW'
  const riskScore = isScam ? 100 : riskLevel === 'MEDIUM' ? 45 : 0
  const action = isScam ? 'REJECT' : riskLevel === 'MEDIUM' ? 'TAKE_MESSAGE' : 'CONNECT'
  return {
    call_id: 'demo',
    action,
    risk_score: riskScore,
    risk_level: riskLevel,
    summary: isScam
      ? 'Caller requested sensitive information and used urgency. High-risk scam.'
      : 'No suspicious patterns detected.',
    forwarded: true,
    hermes: {
      fraud_detected: isScam,
      confidence: isScam ? 0.94 : 0.08,
      reason: isScam
        ? 'Scam patterns detected in caller context (urgency, OTP request, impersonation).'
        : 'No suspicious patterns detected.',
    },
  }
}

export default function PhoneScreen() {
  const search = useSearchParams()
  const name = search.get('name') || 'Unknown Caller'
  const number = search.get('number') || '+60 12 345 6789'

  const [state, setState] = useState<CallState>('incoming')
  const [seconds, setSeconds] = useState(0)
  const [time, setTime] = useState('')

  const [analysis, setAnalysis] = useState<HermesResponse | null>(null)
  const analysisRef = useRef<HermesResponse | null>(null)
  const [logs, setLogs] = useState<string[]>([])
  const transcriptRef = useRef<HTMLDivElement>(null)

  const saveAnalysis = (data: HermesResponse) => {
    analysisRef.current = data
    setAnalysis(data)
  }

  // Clock
  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [])

  // Call timer
  useEffect(() => {
    if (state !== 'connected') return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [state])

  // Analyze caller on incoming
  useEffect(() => {
    const fallback = setTimeout(() => {
      if (!analysisRef.current) saveAnalysis(buildMockAnalysis(name, number))
    }, 1500)

    fetch('/api/hermes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caller_number: number }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) saveAnalysis(data)
      })
      .catch(() => {
        saveAnalysis(buildMockAnalysis(name, number))
      })

    return () => clearTimeout(fallback)
  }, [name, number])

  // Stream transcript once connected
  useEffect(() => {
    if (state !== 'connected') return

    const isScam =
      analysis?.risk_score && analysis.risk_score > 60
    const isFamily = analysis?.action === 'CONNECT'

    const lines = isFamily
      ? [
          'Hello?',
          'Hi, just checking in. Are you free?',
          'Yes, I am. Is everything okay?',
          'Yeah, just wanted to say hi.',
        ]
      : isScam
      ? [
          'Hello, this is Bank Negara security.',
          'We noticed suspicious activity on your account.',
          'Please provide your OTP to secure your account.',
          'Urgent — your account will be frozen in 10 minutes.',
        ]
      : [
          'Hello, am I speaking with the account holder?',
          'We have a special promotion for loyal customers.',
          'Would you be interested in a free upgrade?',
        ]

    let i = 0
    setLogs([])
    const push = () => {
      if (i >= lines.length) return
      const line = lines[i]
      setLogs((prev) => [...prev, line])
      i += 1
      const delay = 1500 + Math.random() * 1500
      timeout = setTimeout(push, delay)
    }
    let timeout = setTimeout(push, 800)

    return () => clearTimeout(timeout)
  }, [state, analysis])

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight
    }
  }, [logs])

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, '0')
    const sec = (s % 60).toString().padStart(2, '0')
    return `${m}:${sec}`
  }

  const riskColor = (level?: string) => {
    switch (level) {
      case 'LOW':
        return 'bg-green-100 text-green-700'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-700'
      case 'HIGH':
      case 'CRITICAL':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-zinc-100 text-zinc-700'
    }
  }

  const handleReset = () => {
    setState('incoming')
    setSeconds(0)
    setLogs([])
  }

  return (
    <div className="flex min-h-[calc(100vh-90px)] flex-col items-center justify-center gap-8 p-6 lg:flex-row lg:items-start lg:justify-center lg:pt-10">
      {/* Phone */}
      <div className="relative h-[720px] w-[360px] shrink-0 overflow-hidden rounded-[3rem] border-[10px] border-zinc-900 bg-black shadow-2xl">
        {/* Notch */}
        <div className="absolute left-1/2 top-0 z-20 h-7 w-32 -translate-x-1/2 rounded-b-2xl bg-zinc-900" />

        {/* Screen */}
        <div className="flex h-full flex-col bg-gradient-to-b from-zinc-800 to-zinc-950 p-6 text-white">
          {/* Status bar */}
          <div className="flex items-center justify-between pt-2 text-xs font-medium">
            <span>{time}</span>
            <div className="flex items-center gap-1">
              <span>5G</span>
              <div className="flex gap-px">
                <div className="h-3 w-1 rounded-sm bg-white" />
                <div className="h-3 w-1 rounded-sm bg-white" />
                <div className="h-3 w-1 rounded-sm bg-white" />
                <div className="h-3 w-1 rounded-sm bg-white/40" />
              </div>
            </div>
          </div>

          {/* Caller info */}
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="mb-2 text-sm text-zinc-300">
              {state === 'incoming' ? 'Incoming call...' : state === 'connected' ? 'Connected' : 'Call ended'}
            </p>
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-3xl font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
            <h1 className="text-2xl font-semibold">{name}</h1>
            <p className="mt-1 text-zinc-400">{number}</p>
            {state === 'connected' && (
              <p className="mt-3 text-lg font-medium tabular-nums">{formatDuration(seconds)}</p>
            )}
          </div>

          {/* Actions */}
          <div className="mb-8 flex flex-col items-center gap-8">
            {state === 'incoming' && (
              <div className="flex w-full justify-between px-6">
                <button onClick={() => setState('ended')} className="flex flex-col items-center gap-2">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-2xl shadow-lg ring-4 ring-red-500/20 transition active:scale-95">
                    ✕
                  </span>
                  <span className="text-sm">Decline</span>
                </button>
                <button onClick={() => setState('connected')} className="flex flex-col items-center gap-2">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-2xl shadow-lg ring-4 ring-green-500/20 transition active:scale-95">
                    ✓
                  </span>
                  <span className="text-sm">Accept</span>
                </button>
              </div>
            )}

            {state === 'connected' && (
              <button onClick={() => setState('ended')} className="flex flex-col items-center gap-2">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-2xl shadow-lg ring-4 ring-red-500/20 transition active:scale-95">
                  ✕
                </span>
                <span className="text-sm">End call</span>
              </button>
            )}

            {state === 'ended' && (
              <div className="text-center">
                <p className="mb-6 text-zinc-400">Call ended</p>
                <button
                  onClick={handleReset}
                  className="rounded-full bg-zinc-800 px-6 py-2 text-sm font-medium text-white hover:bg-zinc-700"
                >
                  Reset demo
                </button>
              </div>
            )}
          </div>

          {/* Home bar */}
          <div className="mx-auto h-1 w-32 rounded-full bg-white/30" />
        </div>
      </div>

      {/* AI status / transcript panel */}
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">AI Assistant</h2>

        {analysis ? (
          <div className="mb-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500">Suggested action</span>
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                {analysis.action}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500">Risk score</span>
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${riskColor(analysis.risk_level)}`}>
                {analysis.risk_score} — {analysis.risk_level}
              </span>
            </div>
            {analysis.summary && (
              <p className="text-sm text-zinc-600 dark:text-zinc-300">{analysis.summary}</p>
            )}
            {analysis.forwarded && (
              <div className="flex items-center justify-between rounded-lg bg-zinc-50 p-2 dark:bg-zinc-950">
                <span className="text-sm text-zinc-500">Hermes fraud check</span>
                <span className={`text-sm font-medium ${analysis.hermes?.fraud_detected ? 'text-red-600' : 'text-green-600'}`}>
                  {analysis.hermes?.fraud_detected
                    ? `Fraud (${Math.round((analysis.hermes.confidence || 0) * 100)}%)`
                    : `Clean (${Math.round((analysis.hermes?.confidence || 0) * 100)}%)`}
                </span>
              </div>
            )}
          </div>
        ) : (
          <p className="mb-4 text-sm text-zinc-400">Analyzing caller…</p>
        )}

        <div
          ref={transcriptRef}
          className="h-64 overflow-y-auto rounded-xl bg-zinc-50 p-4 text-sm dark:bg-zinc-950"
        >
          {logs.length === 0 ? (
            <p className="text-zinc-400">Transcript will appear once the call is connected.</p>
          ) : (
            <div className="space-y-3">
              {logs.map((line, i) => (
                <div key={i} className="rounded-lg bg-white p-3 shadow-sm dark:bg-zinc-900">
                  {line}
                </div>
              ))}
              {state === 'connected' && (
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
