import { queryOptions } from "@tanstack/react-query";
import { fetchNotes, fetchNote } from "../api/notes";

export const notesListQueryOptions = () =>
  queryOptions({
    queryKey: ["notes"],
    queryFn: () => fetchNotes(),
  });

export const noteByIdQueryOptions = (id: number) =>
  queryOptions({
    queryKey: ["notes", id],
    queryFn: () => fetchNote({ data: id }),
  });
