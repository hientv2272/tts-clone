import { StarIcon } from "./Icons";

const testimonials = [
  {
    quote: "không cần cải thiện gì, app hay",
    author: "Vietnamese user",
  },
  {
    quote: "TỐT RẤT TỐT",
    author: "Vietnamese user",
  },
  {
    quote:
      "На самом деле всё очень даже хорошо, но я бы посоветовал поработать над интонацией.",
    author: "Russian user",
    translation: "Mọi thứ rất ổn, nhưng nên cải thiện thêm ngữ điệu.",
  },
  {
    quote: "amazing",
    author: "Eng. Kimutai",
    translation: "Tuyệt vời.",
  },
  {
    quote: "Really great thank you !!",
    author: "Người dùng ẩn danh",
    translation: "Rất tuyệt, cảm ơn nhiều!!",
  },
  {
    quote: "Mình thấy nội dung đọc rất tốt",
    author: "Vietnamese user",
  },
  {
    quote: "Esta todo bien",
    author: "Spanish user",
    translation: "Mọi thứ đều rất ổn.",
  },
  {
    quote:
      "Grand merci à vous, qui nous aidez quotidiennement à convertir nos textes.",
    author: "Bony Mulamba — French user",
    translation:
      "Xin cảm ơn các bạn, công cụ giúp chúng tôi mỗi ngày chuyển văn bản thành âm thanh.",
  },
  {
    quote: "এটা অনেক ভালো। ফ্রিতে ভয়েস বানানোর জন্য।",
    author: "Bengali user",
    translation: "Rất tốt để tạo giọng nói miễn phí.",
  },
];

export function Testimonials() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-10">
        <div className="text-xs uppercase tracking-wider text-primary font-semibold">
          Phản hồi thật từ người dùng
        </div>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold">
          Người dùng nói gì về TTS For Free
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-muted-fg">
          Những chia sẻ thực tế từ người đang sử dụng công cụ TTS mỗi ngày.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testimonials.map((t, i) => (
          <figure
            key={i}
            className="rounded-2xl border border-card-border bg-card p-5"
          >
            <div className="flex gap-0.5 text-warning mb-2" aria-hidden>
              {Array.from({ length: 5 }).map((_, k) => (
                <StarIcon key={k} width={14} height={14} />
              ))}
            </div>
            <blockquote className="text-sm leading-relaxed">
              “{t.quote}”
            </blockquote>
            {t.translation && (
              <div className="mt-2 text-xs text-muted-fg italic">
                ({t.translation})
              </div>
            )}
            <figcaption className="mt-3 text-xs text-muted-fg">
              — {t.author}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
