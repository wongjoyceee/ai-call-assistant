import { CallRecord, TranscriptLine } from './types'

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE !== 'false'
}

export function mockHermesResponse(call: CallRecord): { fraud_detected: boolean; confidence: number; reason: string } {
  const fraud = call.riskLevel === 'HIGH' || call.riskLevel === 'CRITICAL'
  return {
    fraud_detected: fraud,
    confidence: fraud ? 0.94 : 0.12,
    reason: fraud
      ? 'Scam patterns detected in transcript (urgency, OTP request, impersonation).'
      : 'No suspicious patterns detected.',
  }
}

export function generateCallerTranscript(call?: CallRecord | null): string {
  if (call?.transcript?.length) {
    const callerLines = call.transcript.filter((t) => t.speaker === 'Caller').map((t) => t.text)
    if (callerLines.length) return callerLines.join(' ')
    return call.transcript.map((t) => t.text).join(' ')
  }
  return 'Hello, this is a test call. We need to verify your account details immediately.'
}

// Generate a short WAV (sine wave) so the simulate voice endpoint always returns audio
export function generateFallbackAudio(text: string): ArrayBuffer {
  const sampleRate = 16000
  const duration = Math.min(3, Math.max(1, text.length / 40))
  const totalSamples = Math.floor(sampleRate * duration)
  const bytesPerSample = 2
  const dataSize = totalSamples * bytesPerSample
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  let offset = 0
  const writeString = (s: string) => {
    for (const ch of s) {
      view.setUint8(offset++, ch.charCodeAt(0))
    }
  }

  // WAV header
  writeString('RIFF')
  view.setUint32(offset, 36 + dataSize, true); offset += 4
  writeString('WAVE')
  writeString('fmt ')
  view.setUint32(offset, 16, true); offset += 4
  view.setUint16(offset, 1, true); offset += 2
  view.setUint16(offset, 1, true); offset += 2
  view.setUint32(offset, sampleRate, true); offset += 4
  view.setUint32(offset, sampleRate * bytesPerSample, true); offset += 4
  view.setUint16(offset, bytesPerSample, true); offset += 2
  view.setUint16(offset, 16, true); offset += 2
  writeString('data')
  view.setUint32(offset, dataSize, true); offset += 4

  const frequency = 440
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate
    const sample = Math.sin(2 * Math.PI * frequency * t) * 0.3
    view.setInt16(offset, Math.floor(sample * 32767), true)
    offset += 2
  }

  return buffer
}

export function seedCalls(): CallRecord[] {
  const now = Date.now()
  const base: Omit<CallRecord, 'id' | 'callerNumber' | 'identity' | 'purpose' | 'category' | 'riskScore' | 'riskLevel' | 'action' | 'summary' | 'transcript'> = {
    recipient: '+60 18 765 4321 (Mum)',
    timestamp: new Date(now - 3600000).toISOString(),
    status: 'completed',
    duration: 24,
    reviewed: false,
  }

  const transcript: TranscriptLine[] = [
    { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
    { speaker: 'Caller', text: 'Hi, this is Ryan, her grandson. I am calling to check on Grandma.' },
    { speaker: 'AI', text: 'Thank you, Ryan. I will connect you now.' },
  ]

  return [
    {
      ...base,
      id: `seed_1`,
      callerNumber: '+60 17 111 2222',
      identity: 'Ryan (Grandson)',
      purpose: 'Family check-in',
      category: 'Family',
      riskScore: 0,
      riskLevel: 'LOW',
      action: 'CONNECT',
      summary: 'Trusted family member called for a check-in. Connected automatically.',
      transcript,
    },
    {
      ...base,
      id: `seed_2`,
      callerNumber: '+60 14 999 8888',
      identity: 'Bank Officer (unverified)',
      purpose: 'Account verification',
      category: 'Bank',
      riskScore: 100,
      riskLevel: 'CRITICAL',
      action: 'REJECT',
      summary: 'Caller requested OTP and PIN. Critical scam indicators detected. Call rejected.',
      transcript: [
        { speaker: 'AI', text: "Hello, I'm an AI assistant helping Madam Lim. May I know your name and the reason for your call?" },
        { speaker: 'Caller', text: 'I am a bank officer. We noticed suspicious activity and need to verify immediately.' },
        { speaker: 'AI', text: 'May I ask what information you need?' },
        { speaker: 'Caller', text: 'I need the OTP and card PIN for verification.' },
      ],
      escalationStatus: 'Family alerted, call rejected',
    },
    {
      ...base,
      id: `seed_3`,
      callerNumber: '+60 13 444 5555',
      identity: 'Grab Delivery',
      purpose: 'Food delivery arrival',
      category: 'Delivery',
      riskScore: 0,
      riskLevel: 'LOW',
      action: 'CONNECT',
      summary: 'Delivery driver arrived with food order. No risk.',
      transcript: [
        { speaker: 'AI', text: 'Hello, this is the AI assistant for Madam Lim.' },
        { speaker: 'Caller', text: 'Hi, Grab delivery. I am outside with the food order.' },
        { speaker: 'AI', text: 'Thank you. I will let Madam Lim know.' },
      ],
    },
    {
      ...base,
      id: `seed_4`,
      callerNumber: '+60 19 888 7777',
      identity: 'Travel Promotions Sdn Bhd',
      purpose: 'Prize and holiday package promotion',
      category: 'Sales',
      riskScore: 45,
      riskLevel: 'MEDIUM',
      action: 'TAKE_MESSAGE',
      summary: 'Telemarketer offered a prize and asked for a processing fee. Message taken.',
      transcript: [
        { speaker: 'AI', text: 'Hello, who is calling and what is this regarding?' },
        { speaker: 'Caller', text: 'Congratulations! You won a free holiday. We need a small processing fee.' },
        { speaker: 'AI', text: 'I can take a message for Madam Lim.' },
      ],
      message: 'Please call back about the holiday prize promotion.',
    },
    {
      ...base,
      id: `seed_5`,
      callerNumber: '+60 18 777 6666',
      identity: 'Unknown caller',
      purpose: 'Emergency payment for grandson',
      category: 'Emergency',
      riskScore: 95,
      riskLevel: 'CRITICAL',
      action: 'ESCALATE',
      summary: 'Caller used grandson emergency scam and demanded payment. Family escalated.',
      transcript: [
        { speaker: 'AI', text: 'Hello, may I know who is calling?' },
        { speaker: 'Caller', text: "Your grandson is in trouble. Don't tell anyone. Transfer money now." },
        { speaker: 'AI', text: 'Can you provide details and a callback number?' },
        { speaker: 'Caller', text: 'Just transfer immediately.' },
      ],
      escalationStatus: 'Family notified, awaiting response',
    },
  ]
}
