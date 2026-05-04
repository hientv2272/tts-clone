import { SparklesIcon, ZapIcon } from "./Icons";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 gradient-bg [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card/50 px-3 py-1 text-xs sm:text-sm text-muted-fg mb-5">
          <ZapIcon width={14} height={14} className="text-primary" />
          KHUYẾN MÃI · Tặng thêm 20% credits cho gói Pro đến 31/03/2026
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-balance">
          <span className="gradient-text">Chuyển văn bản thành giọng nói</span>
          <br />
          <span>AI miễn phí — không watermark</span>
        </h1>
        <p className="mt-4 sm:mt-6 max-w-2xl mx-auto text-muted-fg sm:text-lg text-balance">
          1.800+ giọng đọc tự nhiên, hỗ trợ 70+ ngôn ngữ. Chỉ cần dán văn bản,
          chọn giọng, nhấn <strong className="text-foreground">Generate</strong> rồi
          tải file MP3.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#studio"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
          >
            <SparklesIcon width={16} height={16} />
            Bắt đầu miễn phí
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-muted transition"
          >
            Cách dùng
          </a>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-fg">
          <span>✓ 100% miễn phí</span>
          <span>✓ Không cần đăng ký</span>
          <span>✓ Tải xuống MP3</span>
          <span>✓ Đa nền tảng</span>
        </div>
      </div>
    </section>
  );
}
