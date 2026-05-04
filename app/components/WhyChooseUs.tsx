import { HeadphonesIcon, SparklesIcon, ZapIcon, VoiceIcon } from "./Icons";

const items = [
  {
    icon: VoiceIcon,
    title: "1.800+ Giọng nói",
    desc: "Lựa chọn đa dạng giọng đọc tự nhiên trên 70+ ngôn ngữ và vùng miền.",
  },
  {
    icon: HeadphonesIcon,
    title: "Hoàn toàn miễn phí",
    desc: "Không tốn phí. Phù hợp dự án cá nhân, video YouTube, e-learning…",
  },
  {
    icon: SparklesIcon,
    title: "Multi-Voice & SRT",
    desc: "Hội thoại đa giọng và lồng tiếng từ file phụ đề SRT (Beta).",
  },
  {
    icon: ZapIcon,
    title: "Tốc độ nhanh",
    desc: "Sinh audio chỉ vài giây. Không watermark. Tải MP3 trực tiếp.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-10">
        <div className="text-xs uppercase tracking-wider text-primary font-semibold">
          Vì sao nên dùng?
        </div>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold">
          Tại sao chọn TTS For Free?
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-muted-fg">
          Tạo giọng đọc AI tự nhiên, hỗ trợ nhiều ngôn ngữ, không watermark và
          thao tác cực kỳ đơn giản.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-card-border bg-card p-5"
          >
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary mb-3">
              <Icon width={20} height={20} />
            </div>
            <div className="font-semibold mb-1">{title}</div>
            <p className="text-sm text-muted-fg">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
