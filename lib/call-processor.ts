import { CallRecord, Contact } from './types'
import { getStore, getContactByNumber, addCall } from './store'
import { assessRisk, detectCategory, determineAction, generateSummary } from './engine'
import { getScenario, getScenarioByNumber, Scenario } from './scenarios'
import { sendTelegramNotification } from './telegram'

function makeCallId(): string {
  return `call_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function findContact(number: string): Contact | undefined {
  return getContactByNumber(number)
}

export async function processIncomingCall(payload: {
  call_id?: string
  caller_number: string
  recipient_number?: string
  timestamp?: string
  scenario?: string
}): Promise<CallRecord> {
  const store = getStore()
  const number = payload.caller_number || ''
  const scenario = payload.scenario
    ? getScenario(payload.scenario)
    : getScenarioByNumber(number) || getScenario()
  const contact = findContact(number || scenario.callerNumber)

  const identity = contact ? `${contact.name}${contact.organisation ? ` (${contact.organisation})` : contact.relationship ? ` (${contact.relationship})` : ''}` : scenario.identity
  const purpose = scenario.purpose
  const category = contact?.relationship ? 'Family' : scenario.category

  const transcript = scenario.transcript.map((t) => ({ ...t }))
  if (scenario.key === 'telemarketer' || scenario.key === 'unknown') {
    transcript.push({ speaker: 'AI', text: 'May I take a message for Madam Lim?' })
    if (scenario.key === 'telemarketer') {
      transcript.push({ speaker: 'Caller', text: 'Please ask her to call back about the holiday prize.' })
    }
  }

  const { score, level } = assessRisk(transcript, purpose, identity, scenario.baseRisk)

  // Adjust score for trusted contacts
  let finalScore = score
  if (contact?.trust === 'trusted') finalScore = Math.max(0, finalScore - 25)
  if (contact?.trust === 'blocked') finalScore = 100
  finalScore = Math.min(100, Math.max(0, finalScore))
  const riskLevel: CallRecord['riskLevel'] = finalScore <= 25 ? 'LOW' : finalScore <= 50 ? 'MEDIUM' : finalScore <= 75 ? 'HIGH' : 'CRITICAL'

  let action = determineAction(finalScore, store.settings.protectionLevel, contact)
  let message: string | undefined
  let escalationStatus: string | undefined

  if (store.settings.unknownCalls.autoBlockUnknown && !contact && action !== 'REJECT') {
    action = 'REJECT'
    escalationStatus = 'Unknown number automatically blocked'
  }

  const duration = transcript.length * 8

  if (action === 'TAKE_MESSAGE') {
    message = scenario.message || `Please call ${identity} regarding ${purpose.toLowerCase()}.`
  }
  if (action === 'ESCALATE' || action === 'REJECT') {
    escalationStatus = action === 'ESCALATE' ? 'Family notified, awaiting response' : 'Call rejected, family alerted'
  }

  const call: CallRecord = {
    id: payload.call_id || makeCallId(),
    callerNumber: number || scenario.callerNumber,
    recipient: payload.recipient_number || '+60 18 765 4321 (Mum)',
    timestamp: payload.timestamp || new Date().toISOString(),
    identity,
    purpose,
    category,
    riskScore: finalScore,
    riskLevel,
    action,
    status: 'completed',
    duration,
    message,
    escalationStatus,
    transcript,
    summary: generateSummary({ identity, purpose, riskLevel, action }),
    reviewed: false,
  }

  call.summary = scenario.summary || call.summary
  addCall(call)

  // Fire and forget Telegram notification
  sendTelegramNotification(call).catch(() => {})

  return call
}
