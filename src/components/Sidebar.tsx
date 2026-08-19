import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useCreateNote, useNotes } from "@/lib/notes";

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function Sidebar() {
  const { data: notes = [], isLoading } = useNotes();
  const create = useCreateNote();
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { noteId?: string };
  const activeId = params.noteId;

  const onCreate = async () => {
    const note = await create.mutateAsync();
    navigate({ to: "/notes/$noteId", params: { noteId: note.id } });
  };

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-edge bg-panel">
      <div className="flex items-center justify-between px-4 py-4">
        <Link to="/" className="text-sm font-semibold text-white">
          📝 Notes
        </Link>
        <button
          onClick={onCreate}
          disabled={create.isPending}
          title="New note"
          className="rounded-md bg-accent px-2.5 py-1 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
        >
          +
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {isLoading ? (
          <p className="px-2 py-4 text-sm text-slate-500">Loading…</p>
        ) : notes.length === 0 ? (
          <p className="px-2 py-4 text-sm text-slate-500">
            No notes yet. Create your first one.
          </p>
        ) : (
          <ul className="space-y-1">
            {notes.map((note) => (
              <li key={note.id}>
                <Link
                  to="/notes/$noteId"
                  params={{ noteId: note.id }}
                  className={`block rounded-lg px-3 py-2 transition ${
                    activeId === note.id
                      ? "bg-accent/15 ring-1 ring-accent/40"
                      : "hover:bg-white/5"
                  }`}
                >
                  <div className="truncate text-sm font-medium text-slate-100">
                    {note.title || "Untitled note"}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {timeAgo(note.updatedAt)}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-edge px-4 py-3 text-xs text-slate-600">
        Stored locally in your browser
      </div>
    </aside>
  );
}
