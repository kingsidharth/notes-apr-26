"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createEmptyNote, getNotes, saveNotes, type Note } from "@/lib/notes";

export default function HomePage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const router = useRouter();

  useEffect(() => {
    setNotes(getNotes());
  }, []);

  const createNote = () => {
    const newNote = createEmptyNote();
    const updated = [newNote, ...notes];
    saveNotes(updated);
    setNotes(updated);
    router.push(`/notes/${newNote.id}`);
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl p-6 md:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My Notes</h1>
          <p className="text-sm text-muted-foreground">Simple markdown notes in your browser.</p>
        </div>
        <Button onClick={createNote}>
          <Plus className="mr-2 h-4 w-4" />
          New note
        </Button>
      </div>

      <div className="space-y-4">
        {notes.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No notes yet</CardTitle>
              <CardDescription>Click “New note” to create your first one.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          notes.map((note) => (
            <Link key={note.id} href={`/notes/${note.id}`}>
              <Card className="transition hover:border-primary/40 hover:shadow-md">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{note.title || "Untitled note"}</p>
                    <p className="text-xs text-muted-foreground">
                      Updated {new Date(note.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
