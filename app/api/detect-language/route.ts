import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Lightweight, dependency-free language detection.
 * Detects the most common languages by char-set heuristics.
 *
 * Returns BCP-47 code (e.g. "vi", "en", "ja").
 */
function detectLanguage(text: string): string {
  const t = text.slice(0, 4000);
  if (!t.trim()) return "en";

  const cjk = (t.match(/[\u4e00-\u9fff]/g) || []).length;
  const hiragana = (t.match(/[\u3040-\u309f]/g) || []).length;
  const katakana = (t.match(/[\u30a0-\u30ff]/g) || []).length;
  const hangul = (t.match(/[\uac00-\ud7af]/g) || []).length;
  const thai = (t.match(/[\u0e00-\u0e7f]/g) || []).length;
  const arabic = (t.match(/[\u0600-\u06ff]/g) || []).length;
  const cyrillic = (t.match(/[\u0400-\u04ff]/g) || []).length;
  const devanagari = (t.match(/[\u0900-\u097f]/g) || []).length;

  if (hiragana + katakana > 5) return "ja";
  if (hangul > 5) return "ko";
  if (cjk > 5) return "zh-CN";
  if (thai > 5) return "th";
  if (arabic > 5) return "ar";
  if (cyrillic > 5) return "ru";
  if (devanagari > 5) return "hi";

  // Vietnamese diacritics
  const viDiacritics = /[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/;
  if (viDiacritics.test(t)) return "vi";

  // French / Spanish / Portuguese / German simple checks
  if (/[ñ]/.test(t)) return "es";
  if (/[ç]/i.test(t) && /[éèà]/i.test(t)) return "fr";
  if (/[ãõ]/i.test(t)) return "pt";
  if (/[ßäöüÄÖÜ]/.test(t)) return "de";

  // Turkish
  if (/[ğşİıçöü]/.test(t) && /\b(ve|bir|için|ile)\b/i.test(t)) return "tr";

  // Word-frequency heuristic for English/Spanish/French/Portuguese
  const lower = t.toLowerCase();
  const counts: Record<string, number> = {
    en: 0,
    es: 0,
    fr: 0,
    pt: 0,
    de: 0,
    nl: 0,
    it: 0,
    id: 0,
  };
  const words: Record<string, string[]> = {
    en: ["the", "and", "for", "with", "this", "that"],
    es: ["el", "los", "que", "con", "para", "una"],
    fr: ["le", "les", "que", "avec", "pour", "une"],
    pt: ["que", "uma", "para", "como", "sobre", "também"],
    de: ["der", "die", "und", "mit", "ist", "nicht"],
    nl: ["het", "een", "niet", "voor", "deze", "maar"],
    it: ["che", "una", "per", "non", "sono", "anche"],
    id: ["yang", "untuk", "dengan", "tidak", "adalah", "juga"],
  };
  for (const [lang, keys] of Object.entries(words)) {
    for (const w of keys) {
      const matches = lower.match(new RegExp(`\\b${w}\\b`, "g"));
      counts[lang] += matches ? matches.length : 0;
    }
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] > 0) return best[0];

  return "en";
}

export async function POST(req: Request) {
  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ language: "en" });
  }
  return NextResponse.json({ language: detectLanguage(text) });
}
