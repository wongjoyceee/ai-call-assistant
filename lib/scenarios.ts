import { TranscriptLine } from './types'

export interface Scenario {
  key: string
  label: string
  callerNumber: string
  identity: string
  purpose: string
  category: string
  baseRisk: number
  transcript: TranscriptLine[]
  summary: string
  message?: string
}

export const SCENARIOS: Scenario[] = [
  {
    key: 'family',
    label: 'Family Member',
    callerNumber: '+60 12 345 6789',
    identity: 'Joyce (Daughter)',
    purpose: 'Family check-in',
    category: 'Family',
    baseRisk: 0,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: "Hi, it's Joyce, her daughter. I'm just checking in on Mum." },
      { speaker: 'AI', text: 'Thank you, Joyce. Madam Lim is available. I will connect you now.' },
    ],
    summary: 'Daughter Joyce called for a family check-in. No sensitive information requested.',
  },
  {
    key: 'insurance',
    label: 'Insurance',
    callerNumber: '+60 11 222 3333',
    identity: 'ABC Insurance',
    purpose: 'Existing insurance policy renewal',
    category: 'Insurance',
    baseRisk: 15,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: 'This is ABC Insurance calling about an existing policy renewal for Madam Lim.' },
      { speaker: 'AI', text: 'Thank you. I can see this is a routine renewal. I will connect you to Madam Lim.' },
    ],
    summary: 'ABC Insurance called regarding renewal of an existing insurance policy. No sensitive information requested.',
  },
  {
    key: 'bank_scam',
    label: 'Bank Scam',
    callerNumber: '+60 14 999 8888',
    identity: 'Bank Officer (unverified)',
    purpose: 'Account verification',
    category: 'Bank',
    baseRisk: 70,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: 'I am a bank officer from your bank. We noticed suspicious activity on the account and need to verify it immediately.' },
      { speaker: 'AI', text: 'May I ask what information you need?' },
      { speaker: 'Caller', text: 'I need the OTP that was just sent to the phone and the card PIN for verification.' },
    ],
    summary: 'Caller claimed to be a bank officer and requested OTP and PIN. High-risk scam indicators detected.',
  },
  {
    key: 'grandson_emergency',
    label: 'Grandson Emergency Scam',
    callerNumber: '+60 18 777 6666',
    identity: 'Unknown caller',
    purpose: 'Emergency payment for grandson',
    category: 'Emergency',
    baseRisk: 85,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: "Your grandson is in trouble. He had an accident and needs money for hospital bills right now. Don't tell anyone." },
      { speaker: 'AI', text: 'Can you provide more details and a callback number?' },
      { speaker: 'Caller', text: 'Just transfer the payment immediately. The lawyer will call you with bank details.' },
    ],
    summary: 'Caller used emotional manipulation claiming a grandson emergency and demanded immediate payment. Critical scam risk.',
  },
  {
    key: 'delivery',
    label: 'Delivery',
    callerNumber: '+60 13 444 5555',
    identity: 'Grab Delivery',
    purpose: 'Food delivery arrival',
    category: 'Delivery',
    baseRisk: 0,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: 'Hi, Grab delivery. I am outside with the food order for Lim.' },
      { speaker: 'AI', text: 'Thank you. I will let Madam Lim know and connect you.' },
    ],
    summary: 'Delivery driver arrived with a food order. No risk detected.',
  },
  {
    key: 'telemarketer',
    label: 'Telemarketer',
    callerNumber: '+60 19 888 7777',
    identity: 'Travel Promotions Sdn Bhd',
    purpose: 'Prize and holiday package promotion',
    category: 'Sales',
    baseRisk: 35,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: 'Congratulations! You have won a free holiday package and a lucky draw prize. I need to confirm your details.' },
      { speaker: 'AI', text: 'Is this a paid promotion? Are you requesting any payment or banking details?' },
      { speaker: 'Caller', text: 'There is a small processing fee to claim the prize. You can pay by credit card.' },
    ],
    summary: 'Telemarketer offered a prize and asked for a processing fee. Medium-risk sales call.',
  },
  {
    key: 'unknown',
    label: 'Unknown Caller',
    callerNumber: '+60 15 333 4444',
    identity: 'Unknown caller',
    purpose: 'Refused to provide details',
    category: 'Unknown',
    baseRisk: 30,
    transcript: [
      { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
      { speaker: 'Caller', text: 'I would rather not say. Just put her on the phone.' },
      { speaker: 'AI', text: 'I am unable to connect you without knowing who is calling. May I take a message?' },
      { speaker: 'Caller', text: 'No message.' },
    ],
    summary: 'Caller declined to identify themselves. Identity unverified.',
  },
]

export function getScenario(key?: string): Scenario {
  if (key) {
    const found = SCENARIOS.find((s) => s.key === key)
    if (found) return found
  }
  const unknown = SCENARIOS.find((s) => s.key === 'unknown')
  return unknown || SCENARIOS[SCENARIOS.length - 1]
}

function normalise(num: string) {
  return num.replace(/\D/g, '')
}

export function getScenarioByNumber(number: string): Scenario | undefined {
  const target = normalise(number)
  return SCENARIOS.find((s) => normalise(s.callerNumber) === target)
}
