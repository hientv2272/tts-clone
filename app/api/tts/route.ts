import { NextResponse } from "next/server";
import { getProvider, listAllProviderInfo, listAllServerVoices } from "@/app/lib/providers/registry";
import type { ProviderId } from "@/app/lib/providers/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    providers: listAllProviderInfo(),
    voices: listAllServerVoices(),
  });
}

export async function POST(req: Request) {
  let body: {
    text?: string;
    voiceId?: string;
    speed?: number;
    pitch?: number;
    volume?: number;
    format?: "mp3" | "wav";
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  const voiceId = body.voiceId ?? "";
  if (!text) {
    return NextResponse.json({ error: "Thiếu nội dung văn bản." }, { status: 400 });
  }
  if (text.length > 5000) {
    return NextResponse.json(
      { error: "Văn bản vượt quá 5000 ký tự." },
      { status: 413 }
    );
  }
  const [providerId] = voiceId.split(":") as [ProviderId];
  if (!providerId) {
    return NextResponse.json({ error: "Thiếu voiceId." }, { status: 400 });
  }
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
        error: `Provider ${provider.info.name} chưa được cấu hình API key trên server.`,
      },
      { status: 503 }
    );
  }

  try {
    const result = await provider.synthesize({
      text,
      voiceId,
      speed: body.speed ?? 1,
      pitch: body.pitch ?? 0,
      volume: body.volume ?? 1,
      format: body.format ?? "mp3",
    });
    return new NextResponse(new Uint8Array(result.audio), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "no-store",
        "Content-Length": String(result.audio.length),
        "X-Provider": provider.info.id,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error(`[TTS provider=${providerId}] failed:`, message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
