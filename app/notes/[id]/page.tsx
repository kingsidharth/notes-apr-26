"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getNotes, saveNotes, type Note } from "@/lib/notes";

export default function NotePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const loaded = getNotes();
    setNotes(loaded);

    const note = loaded.find((n) => n.id === id);
    if (!note) {
      router.replace("/");
      return;
    }

    setTitle(note.title);
    setContent(note.content);
  }, [id, router]);

  const note = useMemo(() => notes.find((n) => n.id === id), [notes, id]);

  const persist = (nextTitle: string, nextContent: string) => {
    if (!note) return;

    const updated = notes
      .map((n) =>
        n.id === id
          ? {
              ...n,
              title: nextTitle || "Untitled note",
              content: nextContent,
              updatedAt: new Date().toISOString()
            }
          : n
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    setNotes(updated);
    saveNotes(updated);
  };

  const removeNote = () => {
    const updated = notes.filter((n) => n.id !== id);
    saveNotes(updated);
    router.push("/");
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>

        <Button variant="outline" onClick={removeNote}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit note</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={title}
            onChange={(event) => {
              const nextTitle = event.target.value;
              setTitle(nextTitle);
              persist(nextTitle, content);
            }}
            placeholder="Note title"
          />

          <Textarea
            value={content}
            onChange={(event) => {
              const nextContent = event.target.value;
              setContent(nextContent);
              persist(title, nextContent);
            }}
            placeholder="Write markdown here..."
            className="min-h-[420px]"
          />
        </CardContent>
      </Card>
    </main>
  );
}
