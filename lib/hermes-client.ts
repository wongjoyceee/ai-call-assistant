import { CallRecord } from './types'
import { isDemoMode, mockHermesResponse } from './demo'

export async function forwardTranscript(callId: string, transcript: string): Promise<boolean> {
  const url = process.env.HERMES_AGENT_URL

  const payload = { type: 'transcript', call_id: callId, transcript }

  if (!url) {
    if (isDemoMode()) {
      console.log('[Hermes] Demo mode — transcript accepted by mock agent', payload)
      return true
    }
    return false
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (process.env.HERMES_API_KEY) {
    headers['Authorization'] = `Bearer ${process.env.HERMES_API_KEY}`
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      console.error('[Hermes] transcript forward failed:', res.status, await res.text().catch(() => ''))
      if (isDemoMode()) return true
      return false
    }
    return true
  } catch (err) {
    console.error('[Hermes] transcript forward error:', err)
    if (isDemoMode()) return true
    return false
  }
}

export async function forwardToHermes(call: CallRecord): Promise<{ ok: boolean; hermes?: { fraud_detected: boolean; confidence: number; reason: string } }> {
  const url = process.env.HERMES_AGENT_URL
  const fallback = mockHermesResponse(call)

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

  if (!url) {
    if (isDemoMode()) {
      console.log('[Hermes] Demo mode — decision accepted by mock agent', { payload, hermes: fallback })
      return { ok: true, hermes: fallback }
    }
    return { ok: false }
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (process.env.HERMES_API_KEY) {
    headers['Authorization'] = `Bearer ${process.env.HERMES_API_KEY}`
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      console.error('[Hermes] forward failed:', res.status, await res.text().catch(() => ''))
      return isDemoMode() ? { ok: true, hermes: fallback } : { ok: false }
    }
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
    return {
      ok: true,
      hermes: data && typeof data.fraud_detected === 'boolean'
        ? (data as { fraud_detected: boolean; confidence: number; reason: string })
        : fallback,
    }
  } catch (err) {
    console.error('[Hermes] forward error:', err)
    return isDemoMode() ? { ok: true, hermes: fallback } : { ok: false }
  }
}
