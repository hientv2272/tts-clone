import { NextResponse } from "next/server";
import { getProvider } from "@/app/lib/providers/registry";
import type { ProviderId } from "@/app/lib/providers/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Line {
  speaker: string;
  voiceId: string;
  text: string;
}

export async function POST(req: Request) {
  let body: { lines?: Line[]; speed?: number; pitch?: number; volume?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const lines = (body.lines || []).filter((l) => l && l.text && l.voiceId);
  if (lines.length === 0) {
    return NextResponse.json(
      { error: "Cần ít nhất 1 dòng hội thoại." },
      { status: 400 }
    );
  }
  if (lines.length > 30) {
    return NextResponse.json(
      { error: "Tối đa 30 dòng hội thoại / lượt." },
      { status: 413 }
    );
  }

  const buffers: Buffer[] = [];
  for (const line of lines) {
    const [providerId] = line.voiceId.split(":") as [ProviderId];
    const provider = getProvider(providerId);
    if (!provider) {
      return NextResponse.json(
        { error: `Provider không tồn tại: ${providerId}` },
        { status: 400 }
      );
    }
    if (!provider.info.enabled) {
      return NextResponse.json(
        {
          error: `Provider ${provider.info.name} chưa được cấu hình API key.`,
        },
        { status: 503 }
      );
    }
    try {
      const r = await provider.synthesize({
        text: line.text,
        voiceId: line.voiceId,
        speed: body.speed ?? 1,
        pitch: body.pitch ?? 0,
        volume: body.volume ?? 1,
        format: "mp3",
      });
      buffers.push(r.audio);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return NextResponse.json(
        { error: `Lỗi sinh audio cho “${line.speaker}”: ${msg}` },
        { status: 502 }
      );
    }
  }

  // Naive concat — works for most MP3 decoders since each frame is self-contained
  const audio = Buffer.concat(buffers);
  return new NextResponse(new Uint8Array(audio), {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
      "Content-Length": String(audio.length),
    },
  });
}
