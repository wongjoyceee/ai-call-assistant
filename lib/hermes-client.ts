import { CallRecord } from './types'

export async function forwardTranscript(callId: string, transcript: string): Promise<boolean> {
  const url = process.env.HERMES_AGENT_URL
  if (!url) return false

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (process.env.HERMES_API_KEY) {
    headers['Authorization'] = `Bearer ${process.env.HERMES_API_KEY}`
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: 'transcript', call_id: callId, transcript }),
    })
    if (!res.ok) {
      console.error('[Hermes] transcript forward failed:', res.status, await res.text().catch(() => ''))
      return false
    }
    return true
  } catch (err) {
    console.error('[Hermes] transcript forward error:', err)
    return false
  }
}

export async function forwardToHermes(call: CallRecord): Promise<boolean> {
  const url = process.env.HERMES_AGENT_URL
  if (!url) {
    return false
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (process.env.HERMES_API_KEY) {
    headers['Authorization'] = `Bearer ${process.env.HERMES_API_KEY}`
  }

  const payload = {
    call_id: call.id,
    caller_number: call.callerNumber,
    recipient_number: call.recipient,
    timestamp: call.timestamp,
    identity: call.identity,
    purpose: call.purpose,
    category: call.category,
    risk_score: call.riskScore,
    risk_level: call.riskLevel,
    action: call.action,
    message: call.message,
    summary: call.summary,
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      console.error('[Hermes] forward failed:', res.status, await res.text().catch(() => ''))
      return false
    }
    return true
  } catch (err) {
    console.error('[Hermes] forward error:', err)
    return false
  }
}
