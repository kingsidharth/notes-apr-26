"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useHydrated, useNotes } from "@/lib/notes";

function formatDate(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function preview(content: string) {
  const text = content.replace(/[#>*_`-]/g, "").replace(/\s+/g, " ").trim();
  return text.length > 140 ? text.slice(0, 140) + "…" : text;
}

export default function HomePage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { notes, createNote, deleteNote } = useNotes();

  function handleCreate() {
    const note = createNote();
    router.push(`/notes/${note.id}`);
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Notes</h1>
          <p className="text-sm text-muted-foreground">
            Markdown notes, saved to your browser.
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus />
          New note
        </Button>
      </header>

      {!hydrated ? null : notes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <FileText className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">No notes yet</p>
              <p className="text-sm text-muted-foreground">
                Create your first note to get started.
              </p>
            </div>
            <Button onClick={handleCreate} variant="outline">
              <Plus />
              New note
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li key={note.id}>
              <Card className="group transition-colors hover:bg-accent/40">
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <Link
                    href={`/notes/${note.id}`}
                    className="flex min-w-0 flex-1 flex-col"
                  >
                    <span className="truncate font-medium">
                      {note.title || "Untitled"}
                    </span>
                    <span className="truncate text-sm text-muted-foreground">
                      {preview(note.content) || "Empty note"}
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      {formatDate(note.updatedAt)}
                    </span>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete note"
                    className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                    onClick={() => {
                      if (confirm("Delete this note?")) deleteNote(note.id);
                    }}
                  >
                    <Trash2 />
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
