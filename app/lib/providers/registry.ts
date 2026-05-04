import type {
  ProviderId,
  ProviderInfo,
  TTSProvider,
  Voice,
} from "./types";
import { googleTranslateProvider } from "./google-translate";
import { googleCloudProvider } from "./google-cloud";
import { fptProvider } from "./fpt";
import { viettelProvider } from "./viettel";
import { vbeeProvider } from "./vbee";
import { zaloProvider } from "./zalo";

const serverProviders: TTSProvider[] = [
  googleTranslateProvider,
  googleCloudProvider,
  fptProvider,
  viettelProvider,
  vbeeProvider,
  zaloProvider,
];

export function getProvider(id: ProviderId): TTSProvider | undefined {
  return serverProviders.find((p) => p.info.id === id);
}

export function getEnabledServerProviders(): TTSProvider[] {
  return serverProviders.filter((p) => p.info.enabled);
}

export function listAllProviderInfo(): ProviderInfo[] {
  return [
    {
      id: "web-speech",
      name: "Web Speech (Trình duyệt)",
      description:
        "Sử dụng giọng đọc cài sẵn trong trình duyệt/OS. Miễn phí, không cần internet.",
      clientOnly: true,
      enabled: true,
      canDownload: false,
    },
    ...serverProviders.map((p) => p.info),
  ];
}

export function listAllServerVoices(): Voice[] {
  return serverProviders.flatMap((p) =>
    p.info.enabled ? p.listVoices() : []
  );
}
