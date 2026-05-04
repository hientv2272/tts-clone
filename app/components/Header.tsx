"use client";

import { GitHubIcon, HeadphonesIcon, SparklesIcon } from "./Icons";

export function Header() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-background/80 border-b border-card-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a
          href="#"
          className="flex items-center gap-2 font-semibold text-foreground"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white">
            <HeadphonesIcon width={18} height={18} />
          </span>
          <span className="text-base sm:text-lg">
            TTS <span className="gradient-text">For Free</span>
          </span>
        </a>
        <nav className="hidden md:flex items-center gap-1 text-sm text-muted-fg">
          <a href="#studio" className="px-3 py-2 rounded-lg hover:text-foreground hover:bg-muted">
            Studio
          </a>
          <a href="#multi-voice" className="px-3 py-2 rounded-lg hover:text-foreground hover:bg-muted">
            Multi-Voice
          </a>
          <a href="#srt" className="px-3 py-2 rounded-lg hover:text-foreground hover:bg-muted">
            SRT
          </a>
          <a href="#history" className="px-3 py-2 rounded-lg hover:text-foreground hover:bg-muted">
            Lịch sử
          </a>
          <a href="#faq" className="px-3 py-2 rounded-lg hover:text-foreground hover:bg-muted">
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/hientv2272/tts-clone"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg text-muted-fg hover:text-foreground hover:bg-muted"
            aria-label="GitHub"
          >
            <GitHubIcon width={18} height={18} />
          </a>
          <a
            href="#studio"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white px-3 sm:px-4 py-2 text-sm font-medium hover:opacity-90 transition"
          >
            <SparklesIcon width={16} height={16} />
            Tạo ngay
          </a>
        </div>
      </div>
    </header>
  );
}
