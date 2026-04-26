"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Note = {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
};

const STORAGE_KEY = "notes-apr-26:notes";
const EVENT = "notes-apr-26:change";

let cache: Note[] = [];

function readAll(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Note[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(notes: Note[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  cache = notes;
  window.dispatchEvent(new Event(EVENT));
}

function refreshCache() {
  cache = readAll();
}

function subscribe(callback: () => void) {
  function onChange() {
    refreshCache();
    callback();
  }
  function onStorage(e: StorageEvent) {
    if (e.key === STORAGE_KEY) onChange();
  }
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Note[] {
  return cache;
}

function getServerSnapshot(): Note[] {
  return [];
}

if (typeof window !== "undefined") {
  refreshCache();
}

export function useNotes() {
  const notes = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const createNote = useCallback((): Note => {
    const note: Note = {
      id: crypto.randomUUID(),
      title: "Untitled",
      content: "",
      updatedAt: Date.now(),
    };
    writeAll([note, ...readAll()]);
    return note;
  }, []);

  const updateNote = useCallback(
    (id: string, patch: Partial<Pick<Note, "title" | "content">>) => {
      const next = readAll().map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n
      );
      writeAll(next);
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    writeAll(readAll().filter((n) => n.id !== id));
  }, []);

  return { notes, createNote, updateNote, deleteNote };
}

export function useNote(id: string): Note | null | undefined {
  const notes = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (typeof window === "undefined") return undefined;
  return notes.find((n) => n.id === id) ?? null;
}

const noopSubscribe = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}
