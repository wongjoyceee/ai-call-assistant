import { getStore } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const store = getStore()
  const { calls } = store
  // lightweight summary for dashboard
  const summary = {
    calls: calls.length,
    connected: calls.filter((c) => c.action === 'CONNECT').length,
    rejected: calls.filter((c) => c.action === 'REJECT').length,
    messages: calls.filter((c) => c.action === 'TAKE_MESSAGE').length,
    escalated: calls.filter((c) => c.action === 'ESCALATE').length,
  }
  return Response.json({ calls, summary })
}
