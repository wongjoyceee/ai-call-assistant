'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CallRecord } from '@/lib/types'

const SCENARIOS = [
  { key: 'family', label: 'Family Member' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'bank_scam', label: 'Bank Scam' },
  { key: 'grandson_emergency', label: 'Grandson Emergency Scam' },
  { key: 'delivery', label: 'Delivery' },
  { key: 'telemarketer', label: 'Telemarketer' },
  { key: 'unknown', label: 'Unknown Caller' },
]

function buildMockCall(scenario: string): CallRecord {
  const isScam = scenario.includes('scam') || scenario === 'grandson_emergency' || scenario === 'telemarketer'
  const isUnknown = scenario === 'unknown'
  const riskLevel: CallRecord['riskLevel'] = isScam ? 'CRITICAL' : isUnknown ? 'MEDIUM' : 'LOW'
  const riskScore = isScam ? 100 : isUnknown ? 45 : 0
  const action: CallRecord['action'] = isScam ? 'REJECT' : isUnknown ? 'TAKE_MESSAGE' : 'CONNECT'
  const label = SCENARIOS.find((s) => s.key === scenario)?.label || 'Unknown Caller'
  return {
    id: `demo_${scenario}_${Date.now()}`,
    callerNumber: '+60 12 345 6789',
    recipient: '+60 18 765 4321 (Mum)',
    timestamp: new Date().toISOString(),
    identity: label,
    purpose: isScam ? 'Attempted fraud/scam' : 'Routine call',
    category: label,
    riskScore,
    riskLevel,
    action,
    status: 'completed',
    duration: 12,
    transcript: [],
    summary: isScam
      ? 'High-risk scam indicators detected.'
      : 'No suspicious patterns detected.',
    reviewed: false,
    message: isScam
      ? 'AI blocked the call and recorded the fraud attempt.'
      : 'AI verified the caller and connected the call.',
  }
}

function statusColor(risk: string) {
  switch (risk) {
    case 'CRITICAL':
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
    case 'HIGH':
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
    default:
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
  }
}

export default function SimulatePage() {
  const [scenario, setScenario] = useState('family')
  const [result, setResult] = useState<CallRecord | null>(null)
  const [running, setRunning] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const router = useRouter()

  const run = async () => {
    setRunning(true)
    setAudioUrl(null)
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      })
      const data = await res.json()
      setResult(data.call || buildMockCall(scenario))
    } catch {
      setResult(buildMockCall(scenario))
    }
    setRunning(false)
  }

  const playVoice = async () => {
    setPlaying(true)
    try {
      const res = await fetch('/api/simulate/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, speaker: 'caller' }),
      })
      if (!res.ok) throw new Error('voice unavailable')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)
      const audio = new Audio(url)
      audio.play()
      audio.onended = () => setPlaying(false)
    } catch {
      setPlaying(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Simulation Console</h1>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Scenario</label>
        <select
          value={scenario}
          onChange={(e) => setScenario(e.target.value)}
          className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
        >
          {SCENARIOS.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={run}
            disabled={running}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {running ? 'Simulating...' : 'Simulate Incoming Call'}
          </button>
          <button
            onClick={playVoice}
            disabled={playing}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800 disabled:opacity-50"
          >
            {playing ? 'Playing...' : 'Play caller voice'}
          </button>
        </div>
        {audioUrl && (
          <audio src={audioUrl} controls className="mt-4 w-full" />
        )}
      </div>

      {result && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Call Result</h2>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusColor(result.riskLevel)}`}>{result.riskLevel}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div><p className="text-sm text-zinc-500">Caller</p><p className="font-medium">{result.identity}</p></div>
            <div><p className="text-sm text-zinc-500">Number</p><p className="font-medium">{result.callerNumber}</p></div>
            <div><p className="text-sm text-zinc-500">Purpose</p><p className="font-medium">{result.purpose}</p></div>
            <div><p className="text-sm text-zinc-500">Category</p><p className="font-medium">{result.category}</p></div>
            <div><p className="text-sm text-zinc-500">Risk Score</p><p className="font-medium">{result.riskScore}</p></div>
            <div><p className="text-sm text-zinc-500">AI Action</p><p className="font-medium">{result.action.replace('_', ' ')}</p></div>
          </div>

          {result.message && (
            <div className="mt-4 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800">
              <p className="text-sm text-zinc-500">Message</p>
              <p>{result.message}</p>
            </div>
          )}

          <div className="mt-6 flex gap-2">
            <button onClick={() => router.push(`/call/${result.id}`)} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200">
              View details
            </button>
            <button onClick={() => router.push('/')} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
              Go to dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
