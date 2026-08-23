import { processIncomingCall } from '@/lib/call-processor'
import { forwardToHermes } from '@/lib/hermes-client'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  if (!body.caller_number) {
    return Response.json({ error: 'Missing caller_number' }, { status: 400 })
  }

  const call = await processIncomingCall({
    call_id: body.call_id,
    caller_number: body.caller_number,
    recipient_number: body.recipient_number,
    timestamp: body.timestamp,
  })

  const hermes = await forwardToHermes(call)

  return Response.json({
    call_id: call.id,
    action: call.action,
    risk_score: call.riskScore,
    risk_level: call.riskLevel,
    summary: call.summary,
    message: call.message,
    forwarded: hermes.ok,
    hermes: hermes.hermes,
  })
}
