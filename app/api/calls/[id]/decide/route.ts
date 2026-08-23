import { updateCall, getStore } from '@/lib/store'
import { Action, CallRecord } from '@/lib/types'
import { sendTelegramNotification } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

const VALID_ACTIONS: Action[] = ['CONNECT', 'REJECT', 'TAKE_MESSAGE', 'ESCALATE']

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const body = await request.json().catch(() => ({}))
  const action = body.action as Action
  const notes = body.notes as string | undefined

  if (!VALID_ACTIONS.includes(action)) {
    return Response.json({ error: 'Invalid action' }, { status: 400 })
  }

  const existing = getStore().calls.find((c) => c.id === id)
  if (!existing) {
    return Response.json({ error: 'Call not found' }, { status: 404 })
  }

  const updates: Partial<CallRecord> = { action, reviewed: true }
  if (action === 'TAKE_MESSAGE') {
    updates.message = notes || 'Family requested a message be taken.'
  }
  if (action === 'ESCALATE' || action === 'REJECT') {
    updates.escalationStatus = `Manually overridden to ${action} by family`
  }
  if (action === 'CONNECT') {
    updates.escalationStatus = 'Family approved connection'
  }

  const call = updateCall(id, updates)
  if (!call) {
    return Response.json({ error: 'Update failed' }, { status: 500 })
  }

  sendTelegramNotification(call).catch(() => {})

  return Response.json({ call })
}
