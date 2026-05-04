import { GitHubIcon, HeadphonesIcon } from "./Icons";

export function Footer() {
  return (
    <footer className="mt-12 border-t border-card-border bg-muted/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div className="col-span-2">
            <a className="flex items-center gap-2 font-semibold mb-3" href="#">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white">
                <HeadphonesIcon width={18} height={18} />
              </span>
              TTS <span className="gradient-text">For Free Clone</span>
            </a>
            <p className="text-muted-fg max-w-md">
              Open-source clone của ttsforfree.com — tích hợp Web Speech API,
              Google Translate, Google Cloud, FPT.AI, Viettel AI, VBee và Zalo
              AI.
            </p>
          </div>
          <div>
            <div className="font-semibold mb-3">Tính năng</div>
            <ul className="space-y-2 text-muted-fg">
              <li>
                <a href="#studio" className="hover:text-foreground">
                  TTS Studio
                </a>
              </li>
              <li>
                <a href="#multi-voice" className="hover:text-foreground">
                  Multi-Voice
                </a>
              </li>
              <li>
                <a href="#srt" className="hover:text-foreground">
                  Lồng tiếng SRT
                </a>
              </li>
              <li>
                <a href="#history" className="hover:text-foreground">
                  Lịch sử
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-3">Tài nguyên</div>
            <ul className="space-y-2 text-muted-fg">
              <li>
                <a href="#faq" className="hover:text-foreground">
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/hientv2272/tts-clone"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground inline-flex items-center gap-1.5"
                >
                  <GitHubIcon width={14} height={14} /> GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-card-border flex flex-wrap items-center justify-between gap-3 text-xs text-muted-fg">
          <span>© {new Date().getFullYear()} TTS For Free Clone — MIT License.</span>
          <span>
            Cảm hứng từ{" "}
            <a
              href="https://ttsforfree.com/vi/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              ttsforfree.com
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
