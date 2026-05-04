export type ProviderId =
  | "web-speech"
  | "google-translate"
  | "google-cloud"
  | "fpt"
  | "viettel"
  | "vbee"
  | "zalo";

export type Gender = "male" | "female" | "neutral";

export interface Voice {
  /** Stable id, format: `${providerId}:${nativeId}` */
  id: string;
  provider: ProviderId;
  /** Provider-native voice identifier (used in API call) */
  nativeId: string;
  /** Display name (e.g. "Linh", "Wavenet-A", ...) */
  name: string;
  /** BCP-47 language code, e.g. "vi-VN", "en-US" */
  language: string;
  /** Human-readable language label */
  languageLabel: string;
  gender: Gender;
  /** Whether this voice is "premium" / requires upgraded API */
  premium?: boolean;
  /** Sample preview URL, if available */
  preview?: string;
  /** Optional region/accent label, e.g. "Miền Bắc", "Miền Nam" */
  accent?: string;
}

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  description: string;
  /** Whether this provider can run client-side (browser only) */
  clientOnly?: boolean;
  /** Whether this provider is configured (API key present, etc.) */
  enabled: boolean;
  /** Whether this provider can return a downloadable audio buffer */
  canDownload: boolean;
}

export interface SynthesizeOptions {
  text: string;
  voiceId: string;
  /** 0.5 - 2.0 */
  speed: number;
  /** -10 to 10 (semitones for cloud, scaled for browser) */
  pitch: number;
  /** 0 - 1 */
  volume: number;
  /** Optional output format hint, e.g. "mp3", "wav" */
  format?: "mp3" | "wav" | "ogg";
}

export interface SynthesizeResult {
  audio: Buffer;
  contentType: string;
  /** Server-cached duration estimate in seconds, if known */
  durationMs?: number;
}

export interface TTSProvider {
  info: ProviderInfo;
  /** Returns full voice catalog for this provider (sync — voices are static) */
  listVoices(): Voice[];
  /** Generate audio buffer (server-side only). Throws if not enabled. */
  synthesize(options: SynthesizeOptions): Promise<SynthesizeResult>;
}
