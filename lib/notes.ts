export type Note = {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
};

const KEY = "simple-markdown-notes";

export function getNotes(): Note[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Note[];

    return parsed.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(notes));
}

export function createEmptyNote(): Note {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: "Untitled note",
    content: "",
    updatedAt: now
  };
}
