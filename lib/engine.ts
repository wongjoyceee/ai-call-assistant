import { Action, CallRecord, Contact, ProtectionLevel, RiskLevel, TranscriptLine } from './types'

const CATEGORIES: Record<string, string[]> = {
  Family: ['mum', 'mother', 'dad', 'father', 'family', 'son', 'daughter', 'grandson', 'granddaughter', 'joyce', 'nicholas', 'ryan'],
  Delivery: ['delivery', 'courier', 'parcel', 'package', 'foodpanda', 'grab', 'shopee', 'lazada'],
  Appointment: ['appointment', 'clinic', 'doctor', 'medical', 'check-up', 'checkup', 'dr'],
  Insurance: ['insurance', 'policy', 'renewal', 'premium', 'coverage'],
  Bank: ['bank', 'account', 'loan', 'credit card', 'card', 'maybank', 'cimb', 'public bank'],
  Government: ['government', 'officer', 'department', 'tax', 'inland revenue', 'majlis', 'jpn', 'kwsp', 'epf'],
  Sales: ['sale', 'promotion', 'offer', 'marketing', 'promo', 'discount'],
  Investment: ['investment', 'return', 'unit trust', 'crypto', 'bitcoin', 'forex', 'guaranteed return'],
  Emergency: ['emergency', 'accident', 'ambulance', 'police', 'hospital', 'fire'],
  Friend: ['friend', 'classmate', 'neighbour'],
}

const RISK_RULES: { name: string; terms: string[]; weight: number }[] = [
  { name: 'Financial', terms: ['otp', 'tac', 'pin', 'password', 'bank account', 'credit card', 'transfer', 'payment', 'wire', 'routing'], weight: 20 },
  { name: 'Urgency', terms: ['immediately', 'right now', 'today', 'now', 'don\'t tell anyone', 'dont tell anyone', 'urgent', 'hurry', 'act fast', 'quickly'], weight: 15 },
  { name: 'Impersonation', terms: ['bank officer', 'police', 'government officer', 'family member', 'lawyer', 'court', 'officer', 'authority'], weight: 15 },
  { name: 'Prize', terms: ['won money', 'investment opportunity', 'guaranteed return', 'prize', 'lottery', 'won', 'free gift', 'lucky draw', 'million'], weight: 20 },
  { name: 'Emotional', terms: ['grandson is in trouble', 'grandson', 'accident', 'hospital', 'arrested', 'emergency payment', 'bail', 'kidnap'], weight: 20 },
]

const THRESHOLDS: Record<ProtectionLevel, [number, number, number]> = {
  Normal: [25, 50, 75],
  Strict: [15, 35, 60],
  Maximum: [5, 25, 45],
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function containsPhrase(text: string, phrase: string) {
  const re = new RegExp(`(?:^|[^a-z0-9_])${escapeRegex(phrase)}(?:[^a-z0-9_]|$)`, 'i')
  return re.test(text)
}

export function detectCategory(text: string): string {
  const lower = text.toLowerCase()
  for (const [cat, terms] of Object.entries(CATEGORIES)) {
    if (terms.some((t) => containsPhrase(lower, t))) return cat
  }
  return 'Unknown'
}

export function assessRisk(transcript: TranscriptLine[], purpose: string, identity: string, baseRisk = 0): { score: number; level: RiskLevel } {
  let score = baseRisk
  const allText = [...transcript.map((t) => t.text), purpose, identity].join(' ').toLowerCase()
  for (const rule of RISK_RULES) {
    for (const term of rule.terms) {
      if (containsPhrase(allText, term.toLowerCase())) {
        score += rule.weight
        break
      }
    }
  }
  if (containsPhrase(allText, 'unknown')) score += 10
  if (containsPhrase(allText, 'verification')) score += 10
  score = Math.min(100, Math.max(0, score))
  const level: RiskLevel = score <= 25 ? 'LOW' : score <= 50 ? 'MEDIUM' : score <= 75 ? 'HIGH' : 'CRITICAL'
  return { score, level }
}

export function determineAction(
  riskScore: number,
  protectionLevel: ProtectionLevel,
  contact?: Contact
): Action {
  if (contact?.trust === 'blocked') return 'REJECT'
  const [connect, message, escalate] = THRESHOLDS[protectionLevel]
  if (riskScore <= connect) return 'CONNECT'
  if (riskScore <= message) return 'TAKE_MESSAGE'
  if (riskScore <= escalate) return 'ESCALATE'
  return 'REJECT'
}

export function generateSummary(call: Pick<CallRecord, 'identity' | 'purpose' | 'riskLevel' | 'action'>): string {
  return `${call.identity} called regarding ${call.purpose.toLowerCase()}. Risk assessed as ${call.riskLevel}. AI action: ${call.action.replace('_', ' ').toLowerCase()}.`
}
