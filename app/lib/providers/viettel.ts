import type {
  SynthesizeOptions,
  SynthesizeResult,
  TTSProvider,
  Voice,
} from "./types";
import { viettelVoices } from "@/app/data/voices";

const token = process.env.VIETTEL_TTS_TOKEN;

/**
 * Viettel AI TTS API.
 * Docs: https://viettelgroup.ai/document/tts
 */
export const viettelProvider: TTSProvider = {
  info: {
    id: "viettel",
    name: "Viettel AI TTS",
    description:
      "Giọng đọc tiếng Việt với nhiều vùng miền. Yêu cầu API token.",
    enabled: !!token,
    canDownload: true,
  },
  listVoices(): Voice[] {
    return viettelVoices;
  },
  async synthesize(opts: SynthesizeOptions): Promise<SynthesizeResult> {
    if (!token) {
      throw new Error(
        "VIETTEL_TTS_TOKEN chưa được cấu hình. Thêm token trong biến môi trường để dùng Viettel AI TTS."
      );
    }
    const voice = viettelVoices.find((v) => v.id === opts.voiceId);
    if (!voice) throw new Error(`Unknown viettel voice: ${opts.voiceId}`);

    const res = await fetch(
      "https://viettelai.vn/tts/speech_synthesis",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          token,
        },
        body: JSON.stringify({
          text: opts.text,
          voice: voice.nativeId,
          speed: Math.max(0.5, Math.min(2, opts.speed)),
          tts_return_option: 2,
          token,
          without_filter: false,
        }),
      }
    );

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Viettel AI TTS failed (${res.status}): ${txt}`);
    }

    return {
      audio: Buffer.from(await res.arrayBuffer()),
      contentType: "audio/mpeg",
    };
  },
};
