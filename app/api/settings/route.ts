import { getStore, saveStore } from '@/lib/store'
import { Settings, ProtectionLevel } from '@/lib/types'

export const dynamic = 'force-dynamic'

function isValidSettings(s: Partial<Settings>): s is Settings {
  const validLevels: ProtectionLevel[] = ['Normal', 'Strict', 'Maximum']
  return (
    !!s &&
    typeof s.protectionLevel === 'string' &&
    validLevels.includes(s.protectionLevel) &&
    !!s.unknownCalls &&
    typeof s.unknownCalls.aiScreens === 'boolean' &&
    typeof s.unknownCalls.notifySuspicious === 'boolean' &&
    typeof s.unknownCalls.blockHighRisk === 'boolean' &&
    typeof s.unknownCalls.autoBlockUnknown === 'boolean'
  )
}

export async function GET() {
  return Response.json({ settings: getStore().settings })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const candidate = body.settings as Partial<Settings> | undefined
  if (!candidate || !isValidSettings(candidate)) {
    return Response.json({ error: 'Invalid settings payload' }, { status: 400 })
  }
  const store = getStore()
  store.settings = candidate
  saveStore()
  return Response.json({ settings: store.settings })
}
