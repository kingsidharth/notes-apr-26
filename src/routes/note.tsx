import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useDeleteNote, useNote, useUpdateNote } from "@/lib/notes";
import { renderMarkdown } from "@/lib/markdown";

function useDebouncedSave(id: string) {
  const update = useUpdateNote();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = (content: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      update.mutate({ id, content });
    }, 400);
  };

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return { save, isSaving: update.isPending };
}

export function NoteScreen() {
  const { noteId } = useParams({ from: "/notes/$noteId" });
  const navigate = useNavigate();
  const { data: note, isLoading } = useNote(noteId);
  const del = useDeleteNote();
  const { save, isSaving } = useDebouncedSave(noteId);

  const [draft, setDraft] = useState("");
  const [view, setView] = useState<"split" | "edit" | "preview">("split");

  // Sync local draft when a different note loads.
  useEffect(() => {
    if (note) setDraft(note.content);
  }, [note?.id]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-500">
        <p>This note doesn’t exist (it may have been deleted).</p>
        <button
          onClick={() => navigate({ to: "/" })}
          className="text-accent underline underline-offset-2"
        >
          Back to notes
        </button>
      </div>
    );
  }

  const onDelete = async () => {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    await del.mutateAsync(note.id);
    navigate({ to: "/" });
  };

  const onChange = (value: string) => {
    setDraft(value);
    save(value);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <header className="flex items-center justify-between gap-3 border-b border-edge px-5 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-medium text-white">
            {note.title || "Untitled note"}
          </h2>
          <p className="text-xs text-slate-500">
            {isSaving ? "Saving…" : "Saved"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-edge p-0.5">
            {(["edit", "split", "preview"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-md px-3 py-1 text-xs capitalize transition ${
                  view === v
                    ? "bg-accent text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            onClick={onDelete}
            className="rounded-lg border border-edge px-3 py-1.5 text-xs text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10"
          >
            Delete
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        {view !== "preview" && (
          <textarea
            value={draft}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            placeholder="Write Markdown here…"
            className={`h-full resize-none bg-canvas p-5 font-mono text-sm leading-relaxed text-slate-200 outline-none placeholder:text-slate-600 ${
              view === "split" ? "w-1/2 border-r border-edge" : "w-full"
            }`}
          />
        )}
        {view !== "edit" && (
          <div
            className={`h-full overflow-y-auto p-6 ${
              view === "split" ? "w-1/2" : "mx-auto w-full max-w-3xl"
            }`}
          >
            <div
              className="prose-note"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(draft) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
