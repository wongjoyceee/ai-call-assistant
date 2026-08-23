'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CallRecord } from '@/lib/types'
import { seedCalls } from '@/lib/demo'

function summaryFrom(calls: CallRecord[]) {
  return {
    calls: calls.length,
    connected: calls.filter((c) => c.action === 'CONNECT').length,
    rejected: calls.filter((c) => c.action === 'REJECT').length,
    messages: calls.filter((c) => c.action === 'TAKE_MESSAGE').length,
    escalated: calls.filter((c) => c.action === 'ESCALATE').length,
  }
}

type Summary = {
  calls: number
  connected: number
  rejected: number
  messages: number
  escalated: number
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

function actionBadge(action: string) {
  const map: Record<string, string> = {
    CONNECT: 'Connected',
    REJECT: 'Rejected',
    TAKE_MESSAGE: 'Message',
    ESCALATE: 'Escalated',
  }
  return map[action] || action
}

export default function DashboardPage() {
  const [calls, setCalls] = useState<CallRecord[]>([])
  const [summary, setSummary] = useState<Summary>({ calls: 0, connected: 0, rejected: 0, messages: 0, escalated: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fallback = seedCalls()
    fetch('/api/calls')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list = data?.calls || fallback
        setCalls(list)
        setSummary(data?.summary || summaryFrom(list))
      })
      .catch(() => {
        setCalls(fallback)
        setSummary(summaryFrom(fallback))
      })
      .finally(() => setLoading(false))
  }, [])

  const protectedStatus = summary.calls > 0 && summary.escalated === 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-zinc-500">Mum &middot; {protectedStatus ? '🟢 Protected' : '⚠️ Needs attention'}</p>
        </div>
        <Link
          href="/simulate"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Simulate call
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Metric label="Calls" value={summary.calls} />
        <Metric label="Connected" value={summary.connected} />
        <Metric label="Rejected" value={summary.rejected} />
        <Metric label="Messages" value={summary.messages} />
        <Metric label="Escalated" value={summary.escalated} colSpan />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Call History</h2>
        {loading ? (
          <p className="text-zinc-500">Loading...</p>
        ) : calls.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
            No calls yet. Run a simulation to see how the AI screens calls.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {calls.map((call) => (
              <Link key={call.id} href={`/call/${call.id}`} className="flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                <div className="space-y-1">
                  <p className="font-medium">{call.identity}</p>
                  <p className="text-sm text-zinc-500">{call.purpose} &middot; {call.category}</p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className={`rounded-full px-2.5 py-1 font-medium ${statusColor(call.riskLevel)}`}>{call.riskLevel}</span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{actionBadge(call.action)}</span>
                  <span className="hidden text-zinc-400 sm:inline">{new Date(call.timestamp).toLocaleTimeString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function Metric({ label, value, colSpan }: { label: string; value: number; colSpan?: boolean }) {
  return (
    <div className={`rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 ${colSpan ? 'md:col-span-1' : ''}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-zinc-500">{label}</p>
    </div>
  )
}
