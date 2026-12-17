"use client";

import { useState } from "react";
import { Book, Translation, Chapter, Bookmark, Note, Highlight } from "@/types";
import ReaderLayout from "./ReaderLayout";
import ChapterView from "./ChapterView";
import CompareView from "./CompareView";
import { MapPlace } from "@/lib/chapter-places";

interface Props {
  book: Book;
  chapter: number;
  translation: Translation;
  user: { id: string; email?: string } | null;
  preferredTranslation?: Translation | null;
  chapterData: Chapter | null;
  initialBookmark: Bookmark | null;
  initialNotes: Note[];
  initialHighlights: Highlight[];
  openNote?: boolean;
  backHref?: string;
  backLabel?: string;
  mapPlaces?: MapPlace[];
  compareTranslation?: Translation | null;
  compareData?: Chapter | null;
}

export default function ReaderLayoutWrapper({
  book, chapter, translation, user, preferredTranslation = null, chapterData, initialBookmark, initialNotes, initialHighlights, openNote, backHref, backLabel, mapPlaces = [], compareTranslation = null, compareData = null,
}: Props) {
  const [verses, setVerses] = useState<{ number: number; text: string }[]>([]);
  const [highlightVerse, setHighlightVerse] = useState<number | null>(null);
  const [noteOpen, setNoteOpen] = useState(openNote ?? false);
  // Selected verse, tagged with its chapter: carried into the new ChapterView when only the translation changes
  const chapterKey = `${book.id}:${chapter}`;
  const [selected, setSelected] = useState<{ chapterKey: string; verse: number } | null>(null);

  const backHrefWithNote = backHref
    ? `${backHref}${noteOpen ? `${backHref.includes("?") ? "&" : "?"}note=1` : ""}`
    : undefined;

  const inCompareMode = compareTranslation !== null;

  return (
    <ReaderLayout
      book={book}
      chapter={chapter}
      translation={translation}
      user={user}
      preferredTranslation={preferredTranslation}
      verses={verses}
      onHighlightVerse={setHighlightVerse}
      backHref={backHrefWithNote}
      backLabel={backLabel}
    >
      {inCompareMode ? (
        <CompareView
          book={book}
          chapter={chapter}
          primaryTranslation={translation}
          compareTranslation={compareTranslation}
          primaryData={chapterData}
          compareData={compareData}
        />
      ) : (
        <ChapterView
          key={`${book.id}:${chapter}:${translation}`}
          book={book}
          chapter={chapter}
          translation={translation}
          chapterData={chapterData}
          user={user}
          initialBookmark={initialBookmark}
          initialNotes={initialNotes}
          initialHighlights={initialHighlights}
          openNote={openNote}
          onNoteOpenChange={setNoteOpen}
          onVersesReady={setVerses}
          externalHighlight={highlightVerse}
          mapPlaces={mapPlaces}
          initialSelectedVerse={selected?.chapterKey === chapterKey ? selected.verse : null}
          onSelectedVerseChange={(verse) => setSelected(verse == null ? null : { chapterKey, verse })}
        />
      )}
    </ReaderLayout>
  );
}
