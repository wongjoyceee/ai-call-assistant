'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { CallRecord, Action } from '@/lib/types'
import { seedCalls } from '@/lib/demo'

function buildFallbackCall(id: string): CallRecord {
  return (
    seedCalls().find((c) => c.id === id) || {
      id,
      callerNumber: '+60 12 345 6789',
      recipient: '+60 18 765 4321 (Mum)',
      timestamp: new Date().toISOString(),
      identity: 'Unknown caller',
      purpose: 'Call detail unavailable offline',
      category: 'Unknown',
      riskScore: 45,
      riskLevel: 'MEDIUM',
      action: 'TAKE_MESSAGE',
      status: 'completed',
      duration: 0,
      transcript: [],
      summary: 'Could not load call details. Showing placeholder data for demo.',
      reviewed: false,
    }
  )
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

export default function CallDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [call, setCall] = useState<CallRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    fetch(`/api/calls/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setCall(data?.call || buildFallbackCall(id)))
      .catch(() => setCall(buildFallbackCall(id)))
      .finally(() => setLoading(false))
  }, [id])

  const override = async (action: Action, notes?: string) => {
    try {
      const res = await fetch(`/api/calls/${id}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, notes }),
      })
      const data = await res.json()
      if (data.call) setCall(data.call)
    } catch {
      setCall((prev) => (prev ? { ...prev, action } : prev))
    }
  }

  if (loading) return <p className="text-zinc-500">Loading...</p>
  if (!call) return <p className="text-zinc-500">Call not found.</p>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-zinc-500">
        <Link href="/" className="hover:text-indigo-600">Dashboard</Link>
        <span>/</span>
        <span>Call detail</span>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{call.identity}</h1>
            <p className="text-zinc-500">{call.callerNumber}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusColor(call.riskLevel)}`}>{call.riskLevel} RISK</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Detail label="Purpose" value={call.purpose} />
          <Detail label="Category" value={call.category} />
          <Detail label="AI Action" value={call.action.replace('_', ' ')} />
          <Detail label="Duration" value={`${call.duration}s`} />
          <Detail label="Risk Score" value={call.riskScore.toString()} />
          <Detail label="Time" value={new Date(call.timestamp).toLocaleString()} />
        </div>

        {call.message && (
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800">
            <p className="text-sm font-medium text-zinc-500">Message</p>
            <p className="mt-1">{call.message}</p>
          </div>
        )}

        {call.escalationStatus && (
          <div className="rounded-lg bg-red-50 p-4 text-red-800 dark:bg-red-900/20 dark:text-red-300">
            <p className="text-sm font-medium">Escalation status</p>
            <p className="mt-1">{call.escalationStatus}</p>
          </div>
        )}

        <div>
          <p className="text-sm font-medium text-zinc-500">Summary</p>
          <p className="mt-1">{call.summary}</p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-lg font-semibold">Conversation</h2>
        <div className="space-y-3">
          {call.transcript.map((line, i) => (
            <div key={i} className={`flex ${line.speaker === 'AI' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${line.speaker === 'AI' ? 'rounded-tl-none bg-zinc-100 dark:bg-zinc-800' : 'rounded-tr-none bg-indigo-100 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-200'}`}>
                <p className="text-xs font-semibold opacity-70">{line.speaker}</p>
                <p>{line.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-lg font-semibold">Family override</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => override('CONNECT')} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">Connect</button>
          <button onClick={() => override('TAKE_MESSAGE', 'Family requested to take a message')} className="rounded-lg bg-zinc-600 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700">Take Message</button>
          <button onClick={() => override('ESCALATE')} className="rounded-lg bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700">Escalate</button>
          <button onClick={() => override('REJECT')} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">Reject</button>
        </div>
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}
