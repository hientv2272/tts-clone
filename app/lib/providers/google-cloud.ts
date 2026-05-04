import type {
  SynthesizeOptions,
  SynthesizeResult,
  TTSProvider,
  Voice,
} from "./types";
import { googleCloudVoices } from "@/app/data/voices";

const apiKey = process.env.GOOGLE_TTS_API_KEY;

export const googleCloudProvider: TTSProvider = {
  info: {
    id: "google-cloud",
    name: "Google Cloud TTS",
    description:
      "Google Cloud Text-to-Speech với giọng WaveNet/Neural2, chất lượng cao. Yêu cầu API key.",
    enabled: !!apiKey,
    canDownload: true,
  },
  listVoices(): Voice[] {
    return googleCloudVoices;
  },
  async synthesize(opts: SynthesizeOptions): Promise<SynthesizeResult> {
    if (!apiKey) {
      throw new Error(
        "GOOGLE_TTS_API_KEY chưa được cấu hình. Thêm key trong biến môi trường để dùng Google Cloud TTS."
      );
    }
    const voice = googleCloudVoices.find((v) => v.id === opts.voiceId);
    if (!voice) throw new Error(`Unknown google-cloud voice: ${opts.voiceId}`);

    const body = {
      input: { text: opts.text },
      voice: {
        languageCode: voice.language,
        name: voice.nativeId,
      },
      audioConfig: {
        audioEncoding: opts.format === "wav" ? "LINEAR16" : "MP3",
        speakingRate: Math.max(0.25, Math.min(4, opts.speed)),
        pitch: Math.max(-20, Math.min(20, opts.pitch)),
        volumeGainDb: Math.max(-96, Math.min(16, (opts.volume - 1) * 6)),
      },
    };

    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Google Cloud TTS failed (${res.status}): ${txt}`);
    }
    const data = (await res.json()) as { audioContent: string };
    return {
      audio: Buffer.from(data.audioContent, "base64"),
      contentType: opts.format === "wav" ? "audio/wav" : "audio/mpeg",
    };
  },
};
