import { getStore, saveStore } from '@/lib/store'
import { Contact } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  return Response.json({ contacts: getStore().contacts })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const contact = body.contact as Partial<Contact> | undefined
  if (!contact || !contact.name || !contact.number || !contact.relationship) {
    return Response.json({ error: 'Contact requires name, number and relationship' }, { status: 400 })
  }
  const store = getStore()
  const newContact: Contact = {
    id: `ct_${Date.now()}`,
    name: contact.name,
    relationship: contact.relationship,
    number: contact.number,
    organisation: contact.organisation,
    trust: contact.trust === 'blocked' ? 'blocked' : contact.trust === 'untrusted' ? 'untrusted' : 'trusted',
    createdBy: 'Family',
    lastVerified: new Date().toISOString(),
  }
  store.contacts.push(newContact)
  saveStore()
  return Response.json({ contact: newContact })
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => ({}))
  const id = body.id as string | undefined
  if (!id) return Response.json({ error: 'Missing id' }, { status: 400 })
  const store = getStore()
  store.contacts = store.contacts.filter((c) => c.id !== id)
  saveStore()
  return Response.json({ contacts: store.contacts })
}
