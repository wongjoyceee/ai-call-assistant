import { forwardTranscript } from '@/lib/hermes-client'
import { transcribeAudio } from '@/lib/stt'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const callId = (formData.get('call_id') as string) || 'unknown'
    const audio = formData.get('audio') as File | null

    if (!audio) {
      return Response.json({ error: 'Missing audio file' }, { status: 400 })
    }

    const transcript = await transcribeAudio(audio, audio.name || 'audio.wav')
    const forwarded = await forwardTranscript(callId, transcript)

    return Response.json({ call_id: callId, transcript, forwarded })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Transcription failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
