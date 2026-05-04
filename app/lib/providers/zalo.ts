import type {
  SynthesizeOptions,
  SynthesizeResult,
  TTSProvider,
  Voice,
} from "./types";
import { zaloVoices } from "@/app/data/voices";

const apiKey = process.env.ZALO_API_KEY;

/**
 * Zalo AI TTS API.
 * Docs: https://zalo.ai/products/tts
 */
export const zaloProvider: TTSProvider = {
  info: {
    id: "zalo",
    name: "Zalo AI TTS",
    description:
      "Giọng đọc tiếng Việt từ Zalo AI. Yêu cầu API key.",
    enabled: !!apiKey,
    canDownload: true,
  },
  listVoices(): Voice[] {
    return zaloVoices;
  },
  async synthesize(opts: SynthesizeOptions): Promise<SynthesizeResult> {
    if (!apiKey) {
      throw new Error(
        "ZALO_API_KEY chưa được cấu hình. Thêm key trong biến môi trường để dùng Zalo AI TTS."
      );
    }
    const voice = zaloVoices.find((v) => v.id === opts.voiceId);
    if (!voice) throw new Error(`Unknown zalo voice: ${opts.voiceId}`);

    const speed = Math.max(0.8, Math.min(1.2, opts.speed));

    const params = new URLSearchParams({
      input: opts.text,
      speaker_id: voice.nativeId,
      speed: String(speed),
    });

    const initRes = await fetch("https://api.zalo.ai/v1/tts/synthesize", {
      method: "POST",
      headers: {
        apikey: apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    if (!initRes.ok) {
      const txt = await initRes.text().catch(() => "");
      throw new Error(`Zalo AI TTS failed (${initRes.status}): ${txt}`);
    }
    const init = (await initRes.json()) as {
      error_code?: number;
      error_message?: string;
      data?: { url: string };
    };
    if (init.error_code !== 0 || !init.data?.url) {
      throw new Error(
        `Zalo AI TTS error: ${init.error_message || JSON.stringify(init)}`
      );
    }

    const audioUrl = init.data.url;
    // Poll for the file (rendered async)
    const start = Date.now();
    const timeoutMs = 30_000;
    while (Date.now() - start < timeoutMs) {
      await new Promise((r) => setTimeout(r, 1500));
      const audio = await fetch(audioUrl);
      if (audio.ok && audio.headers.get("content-type")?.includes("audio")) {
        return {
          audio: Buffer.from(await audio.arrayBuffer()),
          contentType: "audio/mpeg",
        };
      }
    }
    throw new Error("Zalo AI TTS: timeout chờ file audio.");
  },
};
