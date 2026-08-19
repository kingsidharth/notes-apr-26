import { useCreateNote } from "@/lib/notes";
import { useNavigate } from "@tanstack/react-router";

export function IndexScreen() {
  const create = useCreateNote();
  const navigate = useNavigate();

  const onCreate = async () => {
    const note = await create.mutateAsync();
    navigate({ to: "/notes/$noteId", params: { noteId: note.id } });
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="max-w-md">
        <h1 className="text-3xl font-bold text-white">Markdown Notes</h1>
        <p className="mt-3 text-slate-400">
          Select a note from the sidebar, or create a new one to start
          writing in Markdown.
        </p>
      </div>
      <button
        onClick={onCreate}
        disabled={create.isPending}
        className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {create.isPending ? "Creating…" : "+ New note"}
      </button>
    </div>
  );
}
