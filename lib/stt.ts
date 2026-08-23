export async function transcribeAudio(audio: Blob, filename = 'audio.wav'): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not set')
  }

  const form = new FormData()
  form.append('model_id', 'scribe_v1')
  form.append('diarize', 'true')
  form.append('file', audio, filename)

  const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
    },
    body: form,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`ElevenLabs STT failed: ${res.status} ${text}`)
  }

  const data = await res.json() as { text?: string }
  return data.text || ''
}
