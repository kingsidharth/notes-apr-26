import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { storage } from "./storage";
import type { Note } from "./types";

const keys = {
  all: ["notes"] as const,
  detail: (id: string) => ["notes", id] as const,
};

export function useNotes() {
  return useQuery({
    queryKey: keys.all,
    queryFn: () => storage.list(),
  });
}

export function useNote(id: string | undefined) {
  return useQuery({
    queryKey: keys.detail(id ?? "__none__"),
    queryFn: () => storage.get(id as string),
    enabled: !!id,
  });
}

export function useCreateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => storage.create(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; content: string }) =>
      storage.update(vars.id, { content: vars.content }),
    onSuccess: (note: Note) => {
      qc.setQueryData(keys.detail(note.id), note);
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storage.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
}
