import { BOOK_BY_ID } from "@/lib/books";
import { TRANSLATIONS } from "@/types";

const DEFAULT = "/bible/PSA/119";
const DEFAULT_LABEL = "Reading";

/**
 * Parse last_position cookie value into a valid URL.
 * Falls back to default if cookie is missing or invalid.
 */
export function lastPositionUrl(cookieValue: string | undefined): string {
  if (!cookieValue) return DEFAULT;
  const [bookId, chapter, translation, verse] = cookieValue.split(":");
  const book = BOOK_BY_ID[bookId];
  const chapterNum = parseInt(chapter, 10);
  if (
    book &&
    !isNaN(chapterNum) &&
    chapterNum >= 1 &&
    chapterNum <= book.chapters &&
    (TRANSLATIONS as string[]).includes(translation)
  ) {
    const v = parseVerse(verse);
    return `/bible/${bookId}/${chapterNum}?t=${translation}${v ? `#v${v}` : ""}`;
  }
  return DEFAULT;
}

/** Optional 4th cookie field: the verse selected when the reader left the chapter. */
function parseVerse(raw: string | undefined): number | null {
  if (!raw || !/^\d{1,3}$/.test(raw)) return null;
  const n = parseInt(raw, 10);
  return n >= 1 ? n : null;
}

export function lastPositionLabel(cookieValue: string | undefined): string {
  if (!cookieValue) return DEFAULT_LABEL;
  const [bookId, chapter, , verse] = cookieValue.split(":");
  const book = BOOK_BY_ID[bookId];
  const chapterNum = parseInt(chapter, 10);
  if (book && !isNaN(chapterNum) && chapterNum >= 1 && chapterNum <= book.chapters) {
    const v = parseVerse(verse);
    return `${book.name} ${chapterNum}${v ? `:${v}` : ""}`;
  }
  return DEFAULT_LABEL;
}

/**
 * Read last_position from document.cookie (client-side only).
 */
export function getLastPositionUrl(): string {
  if (typeof document === "undefined") return DEFAULT;
  const match = document.cookie.match(/last_position=([^;]+)/);
  return lastPositionUrl(match ? decodeURIComponent(match[1]) : undefined);
}
