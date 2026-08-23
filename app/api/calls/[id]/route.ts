import { getStore } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const call = getStore().calls.find((c) => c.id === id)
  if (!call) {
    return Response.json({ error: 'Call not found' }, { status: 404 })
  }
  return Response.json({ call })
}
