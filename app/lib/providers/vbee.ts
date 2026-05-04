import type {
  SynthesizeOptions,
  SynthesizeResult,
  TTSProvider,
  Voice,
} from "./types";
import { vbeeVoices } from "@/app/data/voices";

const appId = process.env.VBEE_APP_ID;
const accessToken = process.env.VBEE_ACCESS_TOKEN;

/**
 * VBee TTS API.
 * Docs: https://developers.vbee.vn/
 */
export const vbeeProvider: TTSProvider = {
  info: {
    id: "vbee",
    name: "VBee TTS",
    description:
      "Hệ thống giọng đọc tiếng Việt từ VBee.ai. Yêu cầu APP ID + Access Token.",
    enabled: !!(appId && accessToken),
    canDownload: true,
  },
  listVoices(): Voice[] {
    return vbeeVoices;
  },
  async synthesize(opts: SynthesizeOptions): Promise<SynthesizeResult> {
    if (!appId || !accessToken) {
      throw new Error(
        "VBEE_APP_ID hoặc VBEE_ACCESS_TOKEN chưa được cấu hình."
      );
    }
    const voice = vbeeVoices.find((v) => v.id === opts.voiceId);
    if (!voice) throw new Error(`Unknown vbee voice: ${opts.voiceId}`);

    const initRes = await fetch("https://vbee.vn/api/v1/tts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        app_id: appId,
        voice_code: voice.nativeId,
        input_text: opts.text,
        audio_type: "mp3",
        speed_rate: String(Math.max(0.5, Math.min(2, opts.speed))),
      }),
    });

    if (!initRes.ok) {
      const txt = await initRes.text().catch(() => "");
      throw new Error(`VBee TTS failed (${initRes.status}): ${txt}`);
    }
    const init = (await initRes.json()) as {
      result?: { request_id: string; audio_link: string };
      message?: string;
    };
    if (!init.result?.audio_link) {
      throw new Error(`VBee TTS error: ${init.message || "no audio_link"}`);
    }

    const audioLink = init.result.audio_link;
    // Poll for audio file (VBee renders asynchronously)
    const start = Date.now();
    const timeoutMs = 45_000;
    while (Date.now() - start < timeoutMs) {
      await new Promise((r) => setTimeout(r, 2000));
      const audio = await fetch(audioLink);
      if (audio.ok && audio.headers.get("content-type")?.includes("audio")) {
        return {
          audio: Buffer.from(await audio.arrayBuffer()),
          contentType: "audio/mpeg",
        };
      }
    }
    throw new Error("VBee TTS: timeout chờ file audio.");
  },
};
