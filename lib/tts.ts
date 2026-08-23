export async function getDefaultVoiceId(): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set')

  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': apiKey },
  })
  if (!res.ok) throw new Error('Could not list ElevenLabs voices')

  const data = (await res.json()) as { voices?: { voice_id: string }[] }
  const voice = data.voices?.[0]
  if (!voice) throw new Error('No ElevenLabs voices available')
  return voice.voice_id
}

export async function synthesizeSpeech(text: string, voiceId?: string): Promise<ArrayBuffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set')

  const id = voiceId || (await getDefaultVoiceId())
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_turbo_v2_5',
      output_format: 'mp3_44100_128',
    }),
  })

  if (!res.ok) {
    const err = await res.text().catch(() => '')
    throw new Error(`ElevenLabs TTS failed: ${res.status} ${err}`)
  }

  return res.arrayBuffer()
}
