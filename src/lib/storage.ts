import type { Note } from "./types";

// ---------------------------------------------------------------------------
// MVP storage: a tiny localStorage-backed store. Async signatures are used so
// the call sites (TanStack Query) read like a real API and swapping in a
// backend later is a drop-in change.
// ---------------------------------------------------------------------------

const KEY = "markdown-notes.v1";

function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

function read(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Note[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(notes: Note[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(notes));
}

function deriveTitle(content: string): string {
  const firstLine = content
    .split("\n")
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .find((l) => l.length > 0);
  return firstLine ? firstLine.slice(0, 80) : "Untitled note";
}

export const storage = {
  async list(): Promise<Note[]> {
    return read().sort((a, b) => b.updatedAt - a.updatedAt);
  },

  async get(id: string): Promise<Note | undefined> {
    return read().find((n) => n.id === id);
  },

  async create(): Promise<Note> {
    const now = Date.now();
    const note: Note = {
      id: uid(),
      title: "Untitled note",
      content: "# Untitled note\n\nStart writing…",
      createdAt: now,
      updatedAt: now,
    };
    write([note, ...read()]);
    return note;
  },

  async update(
    id: string,
    patch: Partial<Pick<Note, "content" | "title">>
  ): Promise<Note> {
    const notes = read();
    const idx = notes.findIndex((n) => n.id === id);
    if (idx === -1) throw new Error(`Note ${id} not found`);
    const next: Note = {
      ...notes[idx],
      ...patch,
      updatedAt: Date.now(),
    };
    if (patch.content !== undefined) {
      next.title = deriveTitle(patch.content);
    }
    notes[idx] = next;
    write(notes);
    return next;
  },

  async remove(id: string): Promise<void> {
    write(read().filter((n) => n.id !== id));
  },
};
