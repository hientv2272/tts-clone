const steps = [
  {
    n: 1,
    title: "Dán văn bản",
    desc: "Dán nội dung vào ô nhập văn bản mà bạn muốn chuyển thành giọng đọc.",
  },
  {
    n: 2,
    title: "Nhận diện ngôn ngữ",
    desc: "Nhấn “Nhận diện ngôn ngữ” để hệ thống tự đề xuất giọng đọc phù hợp nhất.",
  },
  {
    n: 3,
    title: "Kiểm tra giọng đọc",
    desc: "Giữ giọng được đề xuất hoặc đổi sang giọng khác, rồi nhấn “Nghe thử”.",
  },
  {
    n: 4,
    title: "Tạo & tải audio",
    desc: "Nhấn “Tạo audio”, chờ vài giây, rồi nghe và tải file MP3 về máy.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      <div className="text-center mb-10">
        <div className="text-xs uppercase tracking-wider text-primary font-semibold">
          Hướng dẫn nhanh
        </div>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold">
          Tạo giọng đọc AI chỉ trong 4 bước
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => (
          <div
            key={s.n}
            className="rounded-2xl border border-card-border bg-card p-5 hover:shadow-md transition"
          >
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent text-white font-semibold mb-3">
              {s.n}
            </div>
            <div className="font-semibold mb-1">{s.title}</div>
            <p className="text-sm text-muted-fg">{s.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border border-card-border bg-muted/30 p-4 text-sm text-muted-fg flex items-start gap-2">
        <span>💡</span>
        <span>
          <strong className="text-foreground">Mẹo:</strong> Thử rút gọn câu hoặc
          thêm dấu câu nếu giọng đọc chưa tự nhiên.
        </span>
      </div>
    </section>
  );
}
