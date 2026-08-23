import { getStore, updateCall } from '@/lib/store'
import { Action } from '@/lib/types'
import { answerCallback, sendTelegramNotification } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

const VALID_ACTIONS: Action[] = ['CONNECT', 'REJECT', 'TAKE_MESSAGE', 'ESCALATE']

export async function POST(request: Request) {
  const update = await request.json().catch(() => ({}))
  const callback = update.callback_query
  if (!callback?.data) {
    return Response.json({ ok: true })
  }

  const [callId, action] = callback.data.split(':') as [string, string]
  if (!VALID_ACTIONS.includes(action as Action)) {
    await answerCallback(callback.id, 'Invalid action')
    return Response.json({ ok: true })
  }

  const existing = getStore().calls.find((c) => c.id === callId)
  if (!existing) {
    await answerCallback(callback.id, 'Call not found')
    return Response.json({ ok: true })
  }

  const call = updateCall(callId, {
    action: action as Action,
    reviewed: true,
    escalationStatus: `Overridden to ${action} via Telegram by family`,
  })

  if (call) {
    await answerCallback(callback.id, `Action updated to ${action.replace('_', ' ')}`)
    sendTelegramNotification(call).catch(() => {})
  }

  return Response.json({ ok: true })
}
