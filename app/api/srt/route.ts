import { NextResponse } from "next/server";
import { getProvider } from "@/app/lib/providers/registry";
import type { ProviderId } from "@/app/lib/providers/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface SrtCue {
  index: number;
  start: number; // seconds
  end: number;
  text: string;
}

function parseSrtTimestamp(s: string): number {
  // Format: HH:MM:SS,mmm
  const m = s.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})$/);
  if (!m) return 0;
  return (
    parseInt(m[1]) * 3600 +
    parseInt(m[2]) * 60 +
    parseInt(m[3]) +
    parseInt(m[4]) / 1000
  );
}

function parseSrt(content: string): SrtCue[] {
  // Normalize CRLF
  const blocks = content.replace(/\r\n/g, "\n").trim().split(/\n\n+/);
  const cues: SrtCue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    if (lines.length < 2) continue;
    let cursor = 0;
    // optional index line
    const maybeIndex = parseInt(lines[cursor], 10);
    if (!Number.isNaN(maybeIndex) && /^\d+$/.test(lines[cursor].trim())) {
      cursor++;
    }
    const ts = lines[cursor];
    cursor++;
    const tm = ts.match(/(\S+)\s*-->\s*(\S+)/);
    if (!tm) continue;
    const start = parseSrtTimestamp(tm[1]);
    const end = parseSrtTimestamp(tm[2]);
    const text = lines
      .slice(cursor)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (!text) continue;
    cues.push({ index: cues.length + 1, start, end, text });
  }
  return cues;
}

export async function POST(req: Request) {
  let body: { srt?: string; voiceId?: string; speed?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const srt = body.srt ?? "";
  const voiceId = body.voiceId ?? "";
  const speed = body.speed ?? 1;
  if (!srt.trim() || !voiceId) {
    return NextResponse.json(
      { error: "Thiếu nội dung SRT hoặc voiceId." },
      { status: 400 }
    );
  }
  const [providerId] = voiceId.split(":") as [ProviderId];
  const provider = getProvider(providerId);
  if (!provider || !provider.info.enabled) {
    return NextResponse.json(
      { error: "Provider không sẵn sàng." },
      { status: 503 }
    );
  }
  const cues = parseSrt(srt);
  if (cues.length === 0) {
    return NextResponse.json(
      { error: "Không phân tích được file SRT (định dạng không hợp lệ)." },
      { status: 400 }
    );
  }
  if (cues.length > 60) {
    return NextResponse.json(
      { error: "Tối đa 60 dòng SRT / lượt." },
      { status: 413 }
    );
  }

  const buffers: Buffer[] = [];
  const cueResults: Array<{ index: number; start: number; end: number; text: string }> = [];
  for (const c of cues) {
    try {
      const r = await provider.synthesize({
        text: c.text,
        voiceId,
        speed,
        pitch: 0,
        volume: 1,
        format: "mp3",
      });
      buffers.push(r.audio);
      cueResults.push({ index: c.index, start: c.start, end: c.end, text: c.text });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return NextResponse.json(
        { error: `Lỗi sinh audio cho cue #${c.index}: ${msg}` },
        { status: 502 }
      );
    }
  }
  const audio = Buffer.concat(buffers);
  // Return JSON with audio as base64 + cue metadata
  return NextResponse.json({
    audioBase64: audio.toString("base64"),
    contentType: "audio/mpeg",
    cues: cueResults,
  });
}
