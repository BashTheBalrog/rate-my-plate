import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const VOICES: Record<string, { voice: string; rate: number; pitch: string }> = {
  tiktok: { voice: "en-US-AndrewNeural", rate: 1.15, pitch: "+0Hz" },
  gremlin: { voice: "en-US-AnaNeural", rate: 1.35, pitch: "+45Hz" },
  villain: { voice: "en-GB-RyanNeural", rate: 0.85, pitch: "-35Hz" },
  aussie: { voice: "en-AU-WilliamNeural", rate: 1.2, pitch: "+10Hz" },
};

export async function POST(req: Request) {
  try {
    const { text, mode } = await req.json();
    const preset = VOICES[mode] || VOICES.tiktok;

    const tts = new MsEdgeTTS();
    await tts.setMetadata(preset.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text, {
      rate: preset.rate,
      pitch: preset.pitch,
    });

    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.from(chunk));
    }

    return new Response(Buffer.concat(chunks), {
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "TTS failed";
    return Response.json({ error: message }, { status: 500 });
  }
}