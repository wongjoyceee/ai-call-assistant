export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type Action = 'CONNECT' | 'REJECT' | 'TAKE_MESSAGE' | 'ESCALATE'
export type ProtectionLevel = 'Normal' | 'Strict' | 'Maximum'
export type CallStatus = 'completed' | 'pending'

export interface TranscriptLine {
  speaker: 'AI' | 'Caller'
  text: string
}

export interface CallRecord {
  id: string
  callerNumber: string
  recipient: string
  timestamp: string
  identity: string
  purpose: string
  category: string
  riskScore: number
  riskLevel: RiskLevel
  action: Action
  status: CallStatus
  duration: number
  message?: string
  escalationStatus?: string
  transcript: TranscriptLine[]
  summary: string
  reviewed: boolean
}

export interface Contact {
  id: string
  name: string
  relationship: string
  number: string
  organisation?: string
  trust: 'trusted' | 'untrusted' | 'blocked'
  createdBy?: string
  lastVerified?: string
}

export interface UnknownCallsSettings {
  aiScreens: boolean
  notifySuspicious: boolean
  blockHighRisk: boolean
  autoBlockUnknown: boolean
}

export interface Settings {
  protectionLevel: ProtectionLevel
  unknownCalls: UnknownCallsSettings
}

export interface Store {
  calls: CallRecord[]
  contacts: Contact[]
  settings: Settings
}
