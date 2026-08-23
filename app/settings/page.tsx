'use client'

import { useEffect, useState } from 'react'
import { Contact, Settings } from '@/lib/types'

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [form, setForm] = useState({ name: '', relationship: '', number: '', organisation: '' })

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => setSettings(data.settings))
    fetch('/api/contacts')
      .then((r) => r.json())
      .then((data) => setContacts(data.contacts))
  }, [])

  const saveSettings = async () => {
    if (!settings) return
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings }),
    })
    const data = await res.json()
    if (data.settings) setSettings(data.settings)
  }

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact: form }),
    })
    const data = await res.json()
    if (data.contact) {
      setContacts([...contacts, data.contact])
      setForm({ name: '', relationship: '', number: '', organisation: '' })
    }
  }

  const removeContact = async (id: string) => {
    await fetch('/api/contacts', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setContacts(contacts.filter((c) => c.id !== id))
  }

  if (!settings) return <p className="text-zinc-500">Loading...</p>

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Family Settings</h1>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">Protection Level</h2>
        <div className="flex gap-2">
          {(['Normal', 'Strict', 'Maximum'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setSettings({ ...settings, protectionLevel: level })}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                settings.protectionLevel === level
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300'
                  : 'border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <h2 className="mb-4 mt-8 text-lg font-semibold">Unknown Calls</h2>
        <div className="space-y-3">
          <Toggle
            label="AI screens unknown numbers"
            checked={settings.unknownCalls.aiScreens}
            onChange={(v) => setSettings({ ...settings, unknownCalls: { ...settings.unknownCalls, aiScreens: v } })}
          />
          <Toggle
            label="Notify family for suspicious calls"
            checked={settings.unknownCalls.notifySuspicious}
            onChange={(v) => setSettings({ ...settings, unknownCalls: { ...settings.unknownCalls, notifySuspicious: v } })}
          />
          <Toggle
            label="Block high-risk calls"
            checked={settings.unknownCalls.blockHighRisk}
            onChange={(v) => setSettings({ ...settings, unknownCalls: { ...settings.unknownCalls, blockHighRisk: v } })}
          />
          <Toggle
            label="Automatically block all unknown calls"
            checked={settings.unknownCalls.autoBlockUnknown}
            onChange={(v) => setSettings({ ...settings, unknownCalls: { ...settings.unknownCalls, autoBlockUnknown: v } })}
          />
        </div>

        <button onClick={saveSettings} className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          Save settings
        </button>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">Family Contacts</h2>
        <form onSubmit={addContact} className="mb-6 grid gap-3 sm:grid-cols-5">
          <input
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            placeholder="Relationship"
            value={form.relationship}
            onChange={(e) => setForm({ ...form, relationship: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            placeholder="Phone number"
            value={form.number}
            onChange={(e) => setForm({ ...form, number: e.target.value })}
            required
          />
          <input
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            placeholder="Organisation (optional)"
            value={form.organisation}
            onChange={(e) => setForm({ ...form, organisation: e.target.value })}
          />
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Add
          </button>
        </form>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {contacts.map((contact) => (
            <div key={contact.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">{contact.name} <span className="text-sm text-zinc-500">({contact.relationship})</span></p>
                <p className="text-sm text-zinc-500">{contact.number} {contact.organisation ? `· ${contact.organisation}` : ''}</p>
              </div>
              <button onClick={() => removeContact(contact.id)} className="text-sm text-red-600 hover:underline">Remove</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-zinc-300 text-indigo-600"
      />
      <span className="text-sm">{label}</span>
    </label>
  )
}
