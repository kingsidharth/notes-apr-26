"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { marked } from "marked";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNote, useNotes, type Note } from "@/lib/notes";

marked.setOptions({ gfm: true, breaks: true });

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const note = useNote(params.id);

  if (note === null) notFound();
  if (!note) return null;

  return <Editor key={note.id} note={note} />;
}

type SaveState = "saving" | "saved";

function Editor({ note }: { note: Note }) {
  const router = useRouter();
  const { updateNote, deleteNote } = useNotes();

  const [draft, setDraft] = useState({
    title: note.title,
    content: note.content,
  });
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const html = useMemo(
    () => marked.parse(draft.content) as string,
    [draft.content]
  );

  function scheduleSave(next: { title: string; content: string }) {
    setDraft(next);
    setSaveState("saving");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      updateNote(note.id, next);
      setSaveState("saved");
    }, 300);
  }

  function handleDelete() {
    if (!confirm("Delete this note?")) return;
    deleteNote(note.id);
    router.push("/");
  }

  return (
    <main className="mx-auto flex h-dvh max-w-6xl flex-col px-6 py-6">
      <header className="mb-4 flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">
            <ArrowLeft />
            All notes
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {saveState === "saving" ? "Saving…" : "Saved"}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete note"
            onClick={handleDelete}
            className="hover:text-destructive"
          >
            <Trash2 />
          </Button>
        </div>
      </header>

      <Input
        value={draft.title}
        onChange={(e) =>
          scheduleSave({ title: e.target.value, content: draft.content })
        }
        placeholder="Untitled"
        className="mb-4 h-auto border-0 bg-transparent px-0 text-2xl font-semibold tracking-tight shadow-none focus-visible:ring-0"
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 md:grid-cols-2">
        <Textarea
          value={draft.content}
          onChange={(e) =>
            scheduleSave({ title: draft.title, content: e.target.value })
          }
          placeholder="Write some markdown…"
          className="h-full resize-none font-mono text-sm leading-relaxed"
        />
        <div
          className="prose prose-sm h-full max-w-none overflow-auto rounded-md border bg-card p-4 text-card-foreground prose-headings:mt-0"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </main>
  );
}
