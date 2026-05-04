import type {
  SynthesizeOptions,
  SynthesizeResult,
  TTSProvider,
  Voice,
} from "./types";
import { googleTranslateVoices } from "@/app/data/voices";

const TRANSLATE_BASE = "https://translate.google.com";

/**
 * Splits text into chunks under 200 chars while keeping word boundaries.
 * Google Translate's TTS endpoint limits text to ~200 chars per request.
 */
function chunkText(text: string, max = 195): string[] {
  const out: string[] = [];
  const sentences = text.split(/(?<=[.!?。！？\n])\s+/);
  let buf = "";
  for (const s of sentences) {
    if ((buf + " " + s).trim().length <= max) {
      buf = (buf + " " + s).trim();
    } else {
      if (buf) out.push(buf);
      if (s.length <= max) {
        buf = s;
      } else {
        // Hard split long sentence by words
        const words = s.split(/\s+/);
        let inner = "";
        for (const w of words) {
          if ((inner + " " + w).trim().length <= max) {
            inner = (inner + " " + w).trim();
          } else {
            if (inner) out.push(inner);
            inner = w;
          }
        }
        buf = inner;
      }
    }
  }
  if (buf) out.push(buf);
  return out;
}

export const googleTranslateProvider: TTSProvider = {
  info: {
    id: "google-translate",
    name: "Google Translate (Free)",
    description:
      "Endpoint TTS công khai của Google Translate. Miễn phí, không cần API key, chất lượng cơ bản.",
    enabled: true,
    canDownload: true,
  },
  listVoices(): Voice[] {
    return googleTranslateVoices;
  },
  async synthesize(opts: SynthesizeOptions): Promise<SynthesizeResult> {
    const voice = googleTranslateVoices.find((v) => v.id === opts.voiceId);
    if (!voice) throw new Error(`Unknown google-translate voice: ${opts.voiceId}`);

    // nativeId may be e.g. "en@co.uk" — split into lang + tld
    const [lang, tld] = voice.nativeId.split("@");
    const host = tld ? `https://translate.google.${tld}` : TRANSLATE_BASE;

    const chunks = chunkText(opts.text);
    const parts: Buffer[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      const params = new URLSearchParams({
        ie: "UTF-8",
        q: ch,
        tl: lang,
        total: String(chunks.length),
        idx: String(i),
        textlen: String(ch.length),
        client: "tw-ob",
        prev: "input",
        ttsspeed: String(Math.max(0.1, Math.min(1, opts.speed / 1.0))),
      });

      const url = `${host}/translate_tts?${params.toString()}`;
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Referer: `${host}/`,
        },
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(
          `Google Translate TTS failed (${res.status}): ${await res.text().catch(() => "")}`
        );
      }
      parts.push(Buffer.from(await res.arrayBuffer()));
    }

    return {
      audio: Buffer.concat(parts),
      contentType: "audio/mpeg",
    };
  },
};
