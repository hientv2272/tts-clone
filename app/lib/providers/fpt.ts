import type {
  SynthesizeOptions,
  SynthesizeResult,
  TTSProvider,
  Voice,
} from "./types";
import { fptVoices } from "@/app/data/voices";

const apiKey = process.env.FPT_API_KEY;

/**
 * FPT.AI TTS API.
 * Docs: https://docs.fpt.ai/docs/api/tts/overview/
 *
 * Two-step flow:
 *   1. POST text + voice → returns `async` URL (.mp3) that is generated within ~5s
 *   2. Poll the async URL until it returns audio
 */
export const fptProvider: TTSProvider = {
  info: {
    id: "fpt",
    name: "FPT.AI TTS",
    description:
      "Giọng đọc tiếng Việt tự nhiên với 8 giọng (Bắc/Trung/Nam). Yêu cầu API key.",
    enabled: !!apiKey,
    canDownload: true,
  },
  listVoices(): Voice[] {
    return fptVoices;
  },
  async synthesize(opts: SynthesizeOptions): Promise<SynthesizeResult> {
    if (!apiKey) {
      throw new Error(
        "FPT_API_KEY chưa được cấu hình. Thêm key trong biến môi trường để dùng FPT.AI TTS."
      );
    }
    const voice = fptVoices.find((v) => v.id === opts.voiceId);
    if (!voice) throw new Error(`Unknown fpt voice: ${opts.voiceId}`);

    // FPT speed range: -3 to 3 (0 = normal). Map 0.5..2.0 → -2..2
    const speed = Math.round((opts.speed - 1) * 2);

    const initRes = await fetch("https://api.fpt.ai/hmi/tts/v5", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "speed": String(Math.max(-3, Math.min(3, speed))),
        "voice": voice.nativeId,
        "format": "mp3",
        "Content-Type": "text/plain",
      } as Record<string, string>,
      body: opts.text,
    });

    if (!initRes.ok) {
      const txt = await initRes.text().catch(() => "");
      throw new Error(`FPT.AI TTS failed (${initRes.status}): ${txt}`);
    }

    const init = (await initRes.json()) as {
      async: string;
      error?: number;
      message?: string;
    };
    if (init.error || !init.async) {
      throw new Error(`FPT.AI TTS error: ${init.message || JSON.stringify(init)}`);
    }

    // Poll the async URL
    const asyncUrl = init.async;
    const start = Date.now();
    const timeoutMs = 30_000;

    while (Date.now() - start < timeoutMs) {
      await new Promise((r) => setTimeout(r, 1500));
      const audio = await fetch(asyncUrl);
      if (audio.ok && audio.headers.get("content-type")?.includes("audio")) {
        return {
          audio: Buffer.from(await audio.arrayBuffer()),
          contentType: "audio/mpeg",
        };
      }
    }
    throw new Error("FPT.AI TTS: timeout chờ file audio.");
  },
};
