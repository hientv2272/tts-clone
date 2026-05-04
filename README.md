# TTS For Free Clone

Clone open-source của [ttsforfree.com/vi/](https://ttsforfree.com/vi/) — chuyển văn bản thành giọng nói AI miễn phí, hỗ trợ multi-provider.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8) ![License](https://img.shields.io/badge/license-MIT-green)

## Tính năng

- **TTS Studio**: dán văn bản → chọn ngôn ngữ/giọng → preview hoặc tải MP3.
- **Multi-Voice TTS**: tạo hội thoại đa giọng, ghép thành một file MP3 duy nhất.
- **SRT Dubbing (Beta)**: upload file phụ đề `.srt`, sinh audio từng dòng và ghép.
- **Lịch sử TTS**: lưu local-storage 7 ngày, phát/tải/xoá lại.
- **Nhận diện ngôn ngữ tự động** (heuristic không cần API).
- **Cấu hình giọng**: tốc độ, cao độ (pitch), âm lượng.
- **Dark mode** tự động theo OS.

## Multi-Provider

| Provider | Cần API key? | Free | Tải MP3 |
|---|---|---|---|
| Web Speech (browser) | Không | ✓ | ✗ (chỉ phát) |
| Google Translate (unofficial) | Không | ✓ | ✓ |
| Google Cloud TTS | `GOOGLE_TTS_API_KEY` | Có quota miễn phí | ✓ |
| FPT.AI | `FPT_API_KEY` | Trả phí | ✓ |
| Viettel AI | `VIETTEL_TTS_TOKEN` | Trả phí | ✓ |
| VBee | `VBEE_APP_ID` + `VBEE_ACCESS_TOKEN` | Trả phí | ✓ |
| Zalo AI | `ZALO_API_KEY` | Trả phí | ✓ |

> Mỗi provider được implement trong `app/lib/providers/`. Provider chưa có key sẽ được tự động đánh dấu **disabled** ở UI nhưng code vẫn build/chạy bình thường.

## Yêu cầu

- Node.js ≥ 18.18
- npm ≥ 9 (hoặc pnpm/yarn)

## Chạy local

```bash
git clone https://github.com/hientv2272/tts-clone.git
cd tts-clone
cp .env.example .env.local
# Điền các API key bạn có. Có thể bỏ trống các key chưa có.
npm install
npm run dev
```

Mở http://localhost:3000.

## Deploy

### Vercel

```bash
npm i -g vercel
vercel
```

Sau đó vào dashboard Vercel → **Settings → Environment Variables** và thêm các biến trong `.env.example`.

### Bất kỳ host hỗ trợ Node.js

```bash
npm run build
npm run start
```

## Cấu trúc

```
app/
├── api/
│   ├── tts/route.ts            # TTS endpoint chính
│   ├── multi-voice/route.ts    # Multi-Voice (concat MP3)
│   ├── srt/route.ts            # SRT dubbing
│   └── detect-language/route.ts
├── components/                 # UI components (TSX)
├── lib/
│   ├── providers/              # 1 file / provider
│   ├── history.ts              # Lịch sử (localStorage)
│   ├── web-speech.ts           # Wrapper Web Speech API
│   └── cn.ts
├── data/voices.ts              # Catalog giọng đọc
├── layout.tsx
├── page.tsx
├── robots.ts
└── sitemap.ts
```

## Thêm provider mới

1. Tạo `app/lib/providers/<name>.ts` thực thi `TTSProvider` interface.
2. Thêm voice catalog vào `app/data/voices.ts`.
3. Đăng ký vào `app/lib/providers/registry.ts`.

## Tham khảo

- Cảm hứng: <https://ttsforfree.com/vi/>
- API docs: [Google Cloud TTS](https://cloud.google.com/text-to-speech/docs), [FPT.AI](https://docs.fpt.ai/docs/api/tts/overview/), [Viettel AI](https://viettelgroup.ai/document/tts), [VBee](https://developers.vbee.vn/), [Zalo AI](https://zalo.ai/products/tts).

## License

MIT
