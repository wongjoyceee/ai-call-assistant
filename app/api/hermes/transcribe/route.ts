import { forwardTranscript } from '@/lib/hermes-client'
import { transcribeAudio, generateMockTranscript } from '@/lib/stt'
import { getStore } from '@/lib/store'
import { generateCallerTranscript, isDemoMode } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const callId = (formData.get('call_id') as string) || 'unknown'
    const audio = formData.get('audio') as File | null

    let transcript = ''
    const apiKey = process.env.ELEVENLABS_API_KEY

    if (!apiKey || !audio || audio.size === 0) {
      if (isDemoMode()) {
        const call = getStore().calls.find((c) => c.id === callId)
        transcript = call ? generateCallerTranscript(call) : generateMockTranscript(callId)
      } else {
        return Response.json({ error: 'Missing audio file or ELEVENLABS_API_KEY' }, { status: 400 })
      }
    } else {
      transcript = await transcribeAudio(audio, audio.name || 'audio.wav')
    }

    const forwarded = await forwardTranscript(callId, transcript)

    return Response.json({ call_id: callId, transcript, forwarded })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Transcription failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
