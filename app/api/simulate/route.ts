import { processIncomingCall } from '@/lib/call-processor'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const scenario = body.scenario as string | undefined

  const call = await processIncomingCall({
    caller_number: body.caller_number,
    recipient_number: body.recipient_number || '+60 18 765 4321 (Mum)',
    scenario,
  })

  return Response.json({ call })
}
