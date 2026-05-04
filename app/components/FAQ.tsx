"use client";

import { useState } from "react";
import { ChevronDownIcon } from "./Icons";
import { cn } from "@/app/lib/cn";

const faqs = [
  {
    q: "Text-to-Speech hoạt động như thế nào?",
    a: "Text-to-Speech (TTS) chuyển văn bản thành âm thanh bằng trí tuệ nhân tạo. Hệ thống phân tích cấu trúc câu, dấu câu và quy tắc ngôn ngữ để tạo giọng đọc mượt và tự nhiên. Công nghệ này được dùng cho lồng tiếng, hỗ trợ tiếp cận, e-learning và nhiều mục đích khác.",
  },
  {
    q: "Công cụ này có miễn phí không?",
    a: "Có, TTS For Free Clone cho phép bạn tạo giọng đọc chất lượng cao miễn phí cho mục đích cá nhân. Một số giọng nâng cao hoặc nội dung thương mại có thể yêu cầu tuân thủ giấy phép của nhà cung cấp (Google Cloud, FPT.AI, Viettel AI, VBee, Zalo AI…).",
  },
  {
    q: "Hỗ trợ những ngôn ngữ và giọng nào?",
    a: "Hỗ trợ 70+ ngôn ngữ và 1.800+ giọng AI khi cấu hình đầy đủ provider. Tiếng Việt có giọng Bắc/Trung/Nam, nam/nữ. Web Speech (trình duyệt) tự động dùng giọng của hệ điều hành.",
  },
  {
    q: "Dùng cho video YouTube được không?",
    a: "Có. File MP3 không có watermark, bạn có thể dùng cho YouTube, TikTok, podcast, e-learning… Vui lòng đọc kỹ điều khoản của từng provider TTS bạn sử dụng.",
  },
  {
    q: "Multi-Voice TTS là gì?",
    a: "Multi-Voice TTS cho phép bạn tạo hội thoại đa giọng — nhập kịch bản dạng “Speaker 1: ... / Speaker 2: ...” và mỗi nhân vật được đọc bằng một giọng khác nhau, ghép thành một file audio duy nhất.",
  },
  {
    q: "Lồng tiếng từ SRT hoạt động ra sao?",
    a: "Bạn upload file phụ đề SRT, hệ thống đọc từng câu theo thời điểm gốc, ghép thành một file audio để bạn lồng vào video.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section
      id="faq"
      className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      <div className="text-center mb-10">
        <div className="text-xs uppercase tracking-wider text-primary font-semibold">
          FAQ
        </div>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold">
          Câu hỏi thường gặp
        </h2>
      </div>
      <div className="space-y-2">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className="rounded-xl border border-card-border bg-card overflow-hidden"
            >
              <button
                type="button"
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium hover:bg-muted/30"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
              >
                <span>{f.q}</span>
                <ChevronDownIcon
                  width={16}
                  height={16}
                  className={cn(
                    "text-muted-fg transition-transform shrink-0",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 text-sm text-muted-fg leading-relaxed border-t border-card-border bg-muted/10">
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
