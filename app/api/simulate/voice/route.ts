import { getScenario } from '@/lib/scenarios'
import { synthesizeSpeech } from '@/lib/tts'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const scenario = getScenario(body.scenario)
    const speaker = (body.speaker as string | undefined)?.toLowerCase() || 'caller'

    let text = ''
    if (speaker === 'all') {
      text = scenario.transcript.map((t) => `${t.speaker}: ${t.text}`).join('\n\n')
    } else {
      text = scenario.transcript
        .filter((t) => t.speaker.toLowerCase() === speaker)
        .map((t) => t.text)
        .join(' ')
    }

    if (!text) {
      return Response.json({ error: 'No text for selected speaker' }, { status: 400 })
    }

    const voiceId = body.voice_id as string | undefined
    const { audio, contentType } = await synthesizeSpeech(text, voiceId)
    const blob = new Blob([audio], { type: contentType })

    return new Response(blob, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': 'inline; filename="simulation"',
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
