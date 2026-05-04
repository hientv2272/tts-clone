"use client";

import { useEffect, useState } from "react";
import type { ProviderInfo, Voice } from "@/app/lib/providers/types";
import { TTSStudio } from "./TTSStudio";
import { MultiVoice } from "./MultiVoice";
import { SrtDub } from "./SrtDub";
import { loadWebSpeechVoices } from "@/app/lib/web-speech";

interface Props {
  serverVoices: Voice[];
  providers: ProviderInfo[];
}

/**
 * Combines server-loaded voices with browser-discovered Web Speech voices
 * and provides them to the studio + multi-voice + SRT sections.
 */
export function StudioWrapper({ serverVoices, providers }: Props) {
  const [voices, setVoices] = useState<Voice[]>(serverVoices);

  useEffect(() => {
    loadWebSpeechVoices().then((webVoices) => {
      if (webVoices.length === 0) return;
      setVoices((prev) => {
        const seen = new Set(prev.map((v) => v.id));
        return [...webVoices.filter((v) => !seen.has(v.id)), ...prev];
      });
    });
  }, []);

  return (
    <>
      <TTSStudio serverVoices={serverVoices} providers={providers} />
      <MultiVoice voices={voices} />
      <SrtDub voices={voices} />
    </>
  );
}
