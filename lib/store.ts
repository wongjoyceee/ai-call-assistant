import fs from 'fs'
import { Store, Contact, Settings, CallRecord } from './types'
import { seedCalls } from './demo'

const STORE_PATH = '/tmp/ai-call-assistant-store.json'

const defaultContacts: Contact[] = [
  { id: '1', name: 'Joyce', relationship: 'Daughter', number: '+60 12 345 6789', trust: 'trusted' },
  { id: '2', name: 'Nicholas', relationship: 'Son', number: '+60 16 765 4321', trust: 'trusted' },
  { id: '3', name: 'Ryan', relationship: 'Grandson', number: '+60 17 111 2222', trust: 'trusted' },
  { id: '4', name: 'Dr. Lee', relationship: 'Doctor', number: '+60 3 1234 5678', organisation: 'City Medical Centre', trust: 'trusted' },
]

const defaultSettings: Settings = {
  protectionLevel: 'Normal',
  unknownCalls: {
    aiScreens: true,
    notifySuspicious: true,
    blockHighRisk: true,
    autoBlockUnknown: false,
  },
}

let store: Store | null = null

function loadStore(): Store {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8')
      const parsed = JSON.parse(raw) as Store
      if (!parsed.calls || parsed.calls.length === 0) {
        parsed.calls = seedCalls()
      }
      return parsed
    }
  } catch {
    // ignore read errors
  }
  return {
    calls: seedCalls(),
    contacts: [...defaultContacts],
    settings: { ...defaultSettings },
  }
}

export function getStore(): Store {
  if (!store) {
    store = loadStore()
  }
  return store
}

export function saveStore() {
  if (store) {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(store))
    } catch {
      // ignore write errors in read-only environments
    }
  }
}

export function addCall(call: CallRecord) {
  const s = getStore()
  s.calls.unshift(call)
  saveStore()
}

export function updateCall(id: string, patch: Partial<CallRecord>) {
  const s = getStore()
  const idx = s.calls.findIndex((c) => c.id === id)
  if (idx >= 0) {
    s.calls[idx] = { ...s.calls[idx], ...patch }
    saveStore()
    return s.calls[idx]
  }
  return undefined
}

export function getContactByNumber(number: string): Contact | undefined {
  const clean = number.replace(/\D/g, '')
  return getStore().contacts.find((c) => c.number.replace(/\D/g, '') === clean)
}
