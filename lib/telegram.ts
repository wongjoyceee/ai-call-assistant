import { Action, CallRecord } from './types'

export function formatTelegramMessage(call: CallRecord): string {
  const icon = call.riskLevel === 'CRITICAL' ? '🚨' : call.riskLevel === 'HIGH' ? '⚠️' : call.riskLevel === 'MEDIUM' ? '⚠️' : '🟢'
  const title = call.riskLevel === 'CRITICAL' ? 'Immediate Attention Required' : call.riskLevel === 'HIGH' ? 'Suspicious Call Detected' : call.action === 'TAKE_MESSAGE' ? 'New Message for Mum' : 'Call Screened'
  const lines = [
    `${icon} ${title}`,
    ``,
    `Mum received a call from ${call.identity}.`,
    `Number: ${call.callerNumber}`,
    `Purpose: ${call.purpose}`,
    `Risk: ${call.riskLevel} (${call.riskScore})`,
    `Action: ${call.action.replace('_', ' ')}`,
    `Time: ${new Date(call.timestamp).toLocaleString()}`,
  ]
  if (call.message) lines.push(`Message: ${call.message}`)
  return lines.join('\n')
}

export async function sendTelegramNotification(call: CallRecord): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) {
    console.log('[Telegram] Skipped (no TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID)')
    return false
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`
  const actions: Action[] = ['CONNECT', 'REJECT', 'TAKE_MESSAGE', 'ESCALATE']
  const inlineKeyboard = actions.map((a) => ({
    text: a.replace('_', ' '),
    callback_data: `${call.id}:${a}`,
  }))

  const body = {
    chat_id: chatId,
    text: formatTelegramMessage(call),
    reply_markup: {
      inline_keyboard: [inlineKeyboard],
    },
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!data.ok) {
      console.error('[Telegram] send failed:', data)
      return false
    }
    return true
  } catch (err) {
    console.error('[Telegram] error:', err)
    return false
  }
}

export async function answerCallback(callbackQueryId: string, text?: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) return false
  const url = `https://api.telegram.org/bot${token}/answerCallbackQuery`
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback_query_id: callbackQueryId, text }),
    })
    return res.ok
  } catch {
    return false
  }
}
